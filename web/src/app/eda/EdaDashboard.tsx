"use client";

import { HorizontalBarChart } from "@/components/charts/BarChart";
import { BoxPlot } from "@/components/charts/BoxPlot";
import { ChartCard, PALETTE, prettyName } from "@/components/charts/primitives";
import { Heatmap } from "@/components/charts/Heatmap";
import { Histogram } from "@/components/charts/Histogram";
import { ScatterPlot } from "@/components/charts/ScatterPlot";
import type { EdaData } from "@/lib/eda";

const BAND_COLORS = [
  "rgba(248,113,113,0.20)",
  "rgba(251,191,36,0.16)",
  "rgba(96,165,250,0.16)",
  "rgba(52,211,153,0.16)",
  "rgba(167,139,250,0.16)",
];

export function EdaDashboard({ data }: { data: EdaData }) {
  const { summary, target } = data;

  const metrics = [
    ["Rows", summary.nRows.toLocaleString()],
    ["Columns", String(summary.nCols)],
    ["Numeric", String(summary.nNumeric)],
    ["Missing", summary.nMissing.toLocaleString()],
    ["Mean score", summary.targetMean.toFixed(2)],
    ["Std dev", summary.targetStd.toFixed(2)],
  ];

  return (
    <>
      <div style={{ marginBottom: 6 }}>
        <span className="pill">Exploratory Data Analysis</span>
      </div>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>📊 Dataset Dashboard</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        Every chart below is computed from the same training CSV the model learned from —{" "}
        {summary.nRows.toLocaleString()} students, {summary.nCols} columns. Target variable:{" "}
        <b style={{ color: "var(--text-1)" }}>{prettyName(target)}</b>.
      </p>

      <hr className="rule" />

      <p className="eyebrow">Dataset overview</p>
      <div className="grid grid-6">
        {metrics.map(([label, value]) => (
          <div key={label} className="metric">
            <div className="metric-label">{label}</div>
            <div className="metric-value" style={{ fontSize: 22 }}>
              {value}
            </div>
          </div>
        ))}
      </div>

      <hr className="rule" />

      <details className="expander">
        <summary>🔍 Raw data preview (first 50 rows)</summary>
        <div className="expander-body">
          <div className="table-scroll" style={{ maxHeight: 420, overflowY: "auto" }}>
            <table>
              <thead>
                <tr>
                  {data.preview.columns.map((c) => (
                    <th key={c}>{prettyName(c)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.preview.rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j}>{cell ?? "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </details>

      <details className="expander">
        <summary>📋 Descriptive statistics</summary>
        <div className="expander-body">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Feature</th>
                  {data.describe.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.describe.rows.map((row) => (
                  <tr key={row.name}>
                    <td style={{ color: "var(--text)" }}>{prettyName(row.name)}</td>
                    {row.values.map((v, i) => (
                      <td key={i}>{v.toLocaleString(undefined, { maximumFractionDigits: 3 })}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </details>

      <hr className="rule" />

      <p className="eyebrow">Target variable — exam score</p>
      <div className="grid grid-charts-wide">
        <ChartCard title="Score Distribution" caption="Bars: student counts per score bin. Teal curve: kernel density estimate.">
          <div className="chart-scroll">
            <Histogram
              data={data.targetDistribution.hist}
              kde={data.targetDistribution.kde}
              xLabel="Score"
              width={560}
              height={250}
            />
          </div>
        </ChartCard>
        <ChartCard title="Score Box-Plot" caption="Box spans Q1–Q3; whiskers reach 1.5×IQR.">
          <BoxPlot boxes={[{ ...data.targetDistribution.box, label: "Score" }]} height={250} width={260} />
        </ChartCard>
      </div>

      <p className="eyebrow" style={{ margin: "18px 0 10px" }}>
        Score band breakdown
      </p>
      <div className="grid grid-5">
        {data.bands.map((band, i) => (
          <div
            key={band.label}
            className="stat"
            style={{
              background: BAND_COLORS[i],
              border: "1px solid rgba(255,255,255,0.10)",
              borderRadius: 10,
              padding: "12px 8px",
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text)" }}>
              {band.count.toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-2)", margin: "2px 0" }}>{band.pct}%</div>
            <div style={{ fontSize: 9, color: "var(--text-4)", lineHeight: 1.4 }}>{band.label}</div>
          </div>
        ))}
      </div>

      <hr className="rule" />

      <p className="eyebrow">Numeric feature distributions</p>
      <div className="grid grid-charts">
        {data.numericDistributions.map((item) => (
          <ChartCard key={item.name} title={prettyName(item.name)}>
            <Histogram data={item.hist} width={300} height={170} compact />
          </ChartCard>
        ))}
      </div>

      <hr className="rule" />

      <p className="eyebrow">Correlation structure</p>
      <div className="grid grid-charts-wide">
        <ChartCard title="Correlation Matrix">
          <div className="chart-scroll">
            <Heatmap columns={data.correlation.columns} matrix={data.correlation.matrix} />
          </div>
        </ChartCard>

        <ChartCard
          title={`Top ${data.featureTargetCorrelation.length} Features Correlated with Score`}
          caption="Teal bars (|r| ≥ 0.30) = strong correlation · Dashed lines mark the 0.30 and 0.15 thresholds."
        >
          <div className="chart-scroll">
            <HorizontalBarChart
              data={data.featureTargetCorrelation.map((d) => ({
                name: d.name,
                value: d.value,
                color: d.value >= 0.3 ? PALETTE.teal : d.value >= 0.15 ? PALETTE.blue : PALETTE.muted,
              }))}
              xLabel="|Pearson r| with Score"
              thresholds={[
                { value: 0.3, color: PALETTE.teal },
                { value: 0.15, color: PALETTE.amber },
              ]}
            />
          </div>
        </ChartCard>
      </div>

      <hr className="rule" />

      <p className="eyebrow">Feature vs score relationships</p>
      <div className="grid grid-charts">
        {data.scatter.map((panel) => (
          <ChartCard key={panel.name} title={prettyName(panel.name)}>
            <ScatterPlot panel={panel} />
          </ChartCard>
        ))}
      </div>
      <p className="caption">
        Teal trend line = linear fit over all {summary.nRows.toLocaleString()} rows. Upward slope =
        positive predictor; downward = negative. Point clouds show a fixed 1,500-row sample.
      </p>

      <hr className="rule" />

      <p className="eyebrow">Score by categorical feature</p>
      <div className="grid grid-charts">
        {data.categorical.map((item) => (
          <ChartCard key={item.name} title={prettyName(item.name)}>
            <BoxPlot boxes={item.groups} height={230} width={320} compact />
          </ChartCard>
        ))}
      </div>

      <hr className="rule" />

      <p className="eyebrow">Model feature importance</p>
      <ChartCard
        title={`Top ${data.featureImportance.length} Model Feature Importances (XGBoost)`}
        caption="Gain-based importance reported by the trained booster. Engineered features are included."
      >
        <div className="chart-scroll">
          <HorizontalBarChart
            data={data.featureImportance}
            xLabel="Importance Score"
            valueFormat={(v) => v.toFixed(4)}
            width={620}
          />
        </div>
      </ChartCard>

      <hr className="rule" />

      <p className="eyebrow">Missing values</p>
      {data.missing.length > 0 ? (
        <ChartCard title="Missing Values by Column">
          <HorizontalBarChart
            data={data.missing.map((m) => ({ name: m.name, value: m.pct, color: PALETTE.rose }))}
            xLabel="Missing (%)"
            valueFormat={(v) => `${v.toFixed(1)}%`}
          />
        </ChartCard>
      ) : (
        <div className="callout success">✅ No missing values found in the dataset.</div>
      )}

      <hr className="rule" />

      <p className="caption">
        All statistics are precomputed from the training CSV at build time, so the dashboard loads
        without shipping the dataset or running any server-side code.
      </p>
    </>
  );
}
