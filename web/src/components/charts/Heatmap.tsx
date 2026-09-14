"use client";

import { PALETTE, Svg, prettyName, useTooltip } from "./primitives";

/**
 * Lower-triangle correlation matrix, matching the masked seaborn heatmap the
 * Python dashboard rendered. Colour runs blue (negative) → neutral → red
 * (positive), the diverging_palette(220, 20) the original used.
 */
export function Heatmap({
  columns,
  matrix,
  cell = 46,
  labelWidth = 132,
}: {
  columns: string[];
  matrix: number[][];
  cell?: number;
  labelWidth?: number;
}) {
  const n = columns.length;
  const top = 8;
  const width = labelWidth + n * cell + 70;
  const height = top + n * cell + 96;

  const { show, hide, node } = useTooltip();

  return (
    <>
      <Svg width={width} height={height} minWidth={width} label="Correlation matrix">
        {matrix.map((row, i) =>
          row.map((value, j) => {
            // Mask the upper triangle and the diagonal, as the original did.
            if (j >= i) return null;
            const x = labelWidth + j * cell;
            const y = top + i * cell;
            return (
              <g
                key={`${i}-${j}`}
                onMouseMove={(e) =>
                  show(
                    e,
                    `${prettyName(columns[i])} × ${prettyName(columns[j])}\nr = ${value.toFixed(3)}`,
                  )
                }
                onMouseLeave={hide}
              >
                <rect
                  x={x}
                  y={y}
                  width={cell - 1}
                  height={cell - 1}
                  fill={divergingColor(value)}
                  stroke={PALETTE.bg}
                  strokeWidth={0.4}
                />
                <text
                  x={x + cell / 2}
                  y={y + cell / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={Math.abs(value) > 0.55 ? "#ffffff" : PALETTE.text}
                  fontSize={9}
                >
                  {value.toFixed(2)}
                </text>
              </g>
            );
          }),
        )}

        {columns.map((col, i) => (
          <text
            key={`row-${col}`}
            x={labelWidth - 8}
            y={top + i * cell + cell / 2}
            textAnchor="end"
            dominantBaseline="middle"
            fill={PALETTE.text}
            fontSize={9}
          >
            {prettyName(col)}
          </text>
        ))}

        {columns.map((col, j) => (
          <text
            key={`col-${col}`}
            transform={`translate(${labelWidth + j * cell + cell / 2},${top + n * cell + 8}) rotate(-40)`}
            textAnchor="end"
            fill={PALETTE.text}
            fontSize={9}
          >
            {prettyName(col)}
          </text>
        ))}

        <ColorBar x={labelWidth + n * cell + 16} y={top} height={n * cell} />
      </Svg>
      {node}
    </>
  );
}

/** seaborn's diverging_palette(220, 20): cool blue → light → warm red. */
function divergingColor(value: number): string {
  const t = Math.max(-1, Math.min(1, value));
  const neutral = [237, 237, 237];
  const cool = [56, 108, 176];
  const warm = [190, 50, 45];
  const target = t >= 0 ? warm : cool;
  const strength = Math.abs(t);
  const [r, g, b] = neutral.map((c, i) => Math.round(c + (target[i] - c) * strength));
  return `rgb(${r},${g},${b})`;
}

function ColorBar({ x, y, height }: { x: number; y: number; height: number }) {
  const steps = 40;
  const stepH = height / steps;
  return (
    <g>
      {Array.from({ length: steps }, (_, i) => {
        const value = 1 - (i / (steps - 1)) * 2;
        return (
          <rect
            key={i}
            x={x}
            y={y + i * stepH}
            width={12}
            height={stepH + 0.5}
            fill={divergingColor(value)}
          />
        );
      })}
      {[1, 0, -1].map((v, i) => (
        <text
          key={v}
          x={x + 16}
          y={y + (i * height) / 2 + (i === 0 ? 6 : i === 2 ? -2 : 0)}
          fill={PALETTE.muted}
          fontSize={8}
          dominantBaseline="middle"
        >
          {v > 0 ? "+1" : v === 0 ? "0" : "−1"}
        </text>
      ))}
    </g>
  );
}
