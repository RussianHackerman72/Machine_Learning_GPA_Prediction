/**
 * A minimal XGBoost regression predictor.
 *
 * The Python app called `model.predict()` through the xgboost wheel. That wheel
 * is far too heavy to ship to a serverless function, but a `reg:squarederror`
 * booster is just a sum over decision trees, so the whole runtime fits here:
 * walk every tree to a leaf, add the leaves together, add the base score.
 *
 * Results are identical to xgboost's own output (verified against the Python
 * model in scripts/verify_parity.py), including its default-direction handling
 * for missing values.
 */

/** Shape of one tree inside the JSON that `Booster.save_model()` writes. */
interface RawTree {
  split_indices: number[];
  split_conditions: number[];
  left_children: number[];
  right_children: number[];
  default_left: number[];
}

interface RawModel {
  learner: {
    learner_model_param: { base_score: string; num_feature: string };
    objective: { name: string };
    feature_names: string[];
    gradient_booster: { model: { trees: RawTree[]; tree_info: number[] } };
  };
}

/** A tree with its thresholds narrowed to the float32 precision XGBoost uses. */
interface Tree extends Omit<RawTree, "split_conditions"> {
  split_conditions: Float32Array;
}

export interface Booster {
  featureNames: string[];
  baseScore: number;
  trees: Tree[];
}

/**
 * Parse the raw `save_model()` JSON into the small subset we actually evaluate.
 * `base_score` arrives as a bracketed string such as "[8.327448E1]".
 */
export function parseBooster(raw: unknown): Booster {
  const model = raw as RawModel;
  const learner = model.learner;

  const objective = learner.objective?.name;
  if (objective !== "reg:squarederror") {
    throw new Error(
      `Unsupported objective "${objective}". This predictor only implements reg:squarederror.`,
    );
  }

  return {
    featureNames: learner.feature_names,
    baseScore: Number(learner.learner_model_param.base_score.replace(/[[\]]/g, "")),
    // Split thresholds were float32 when the model was trained, and the JSON
    // writes them as short decimals ("0.6666667"). Reading those back as float64
    // gives a number that is *near* the original threshold but not equal to it,
    // which flips branches for feature values sitting exactly on a split.
    // Float32Array restores each threshold to the precise value XGBoost compares
    // against. (Leaf values share this array and are float32 too, so they round-
    // trip unchanged.)
    trees: learner.gradient_booster.model.trees.map((tree) => ({
      ...tree,
      split_conditions: Float32Array.from(tree.split_conditions),
    })),
  };
}

/** Walk one tree from the root to a leaf and return that leaf's value. */
function evaluateTree(tree: Tree, features: number[]): number {
  let node = 0;

  // A leaf is encoded as a node whose left child is -1; its value lives in
  // split_conditions rather than in a separate array.
  while (tree.left_children[node] !== -1) {
    const value = features[tree.split_indices[node]];

    if (value === undefined || Number.isNaN(value)) {
      // Missing value: follow the direction the model learned at training time.
      node = tree.default_left[node] === 1 ? tree.left_children[node] : tree.right_children[node];
    } else {
      node =
        value < tree.split_conditions[node] ? tree.left_children[node] : tree.right_children[node];
    }
  }

  return tree.split_conditions[node];
}

/**
 * Predict from a dense feature vector already ordered to match
 * `booster.featureNames`.
 */
export function predict(booster: Booster, features: number[]): number {
  // Accumulate in float32, as XGBoost does. Summing 200 leaves in full float64
  // instead drifts by ~1e-4 from the model's own answer — invisible on screen,
  // but it would make the parity check in scripts/verify_parity.py meaningless.
  let total = Math.fround(booster.baseScore);
  for (const tree of booster.trees) {
    total = Math.fround(total + evaluateTree(tree, features));
  }
  return total;
}
