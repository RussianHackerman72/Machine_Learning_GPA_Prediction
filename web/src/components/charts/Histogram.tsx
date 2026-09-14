"use client";

import {
  DEFAULT_MARGIN,
  PALETTE,
  Svg,
  XAxis,
  YAxis,
  niceTicks,
  scaleLinear,
  useTooltip,
} from "./primitives";

export interface HistogramData {
  counts: number[];
  edges: number[];
  centers: number[];
}

export interface KdePoint {
  x: number;
  y: number;
}

/**
 * Binned distribution, optionally with the KDE curve overlaid on its own
 * (unlabelled) scale — matching the twin-axis plot the Python dashboard drew.
 */
export function Histogram({
  data,
  kde,
  color = PALETTE.blue,
  xLabel,
  yLabel = "Count",
  height = 220,
  width = 520,
  compact = false,
}: {
  data: HistogramData;
  kde?: KdePoint[];
  color?: string;
  xLabel?: string;
  yLabel?: string;
  height?: number;
  width?: number;
  compact?: boolean;
}) {
  const margin = compact
    ? { top: 10, right: 10, bottom: 26, left: 34 }
    : DEFAULT_MARGIN;
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const xMin = data.edges[0];
  const xMax = data.edges[data.edges.length - 1];
  const yMax = Math.max(...data.counts);

  const x = scaleLinear([xMin, xMax], [margin.left, margin.left + innerW]);
  const y = scaleLinear([0, yMax], [margin.top + innerH, margin.top]);

  const { show, hide, node } = useTooltip();

  const kdePath = kde?.length
    ? (() => {
        const kMax = Math.max(...kde.map((p) => p.y));
        const ky = scaleLinear([0, kMax], [margin.top + innerH, margin.top]);
        return kde.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.x)},${ky(p.y)}`).join(" ");
      })()
    : null;

  return (
    <>
      <Svg width={width} height={height} label={`Distribution of ${xLabel ?? "values"}`}>
        <YAxis
          ticks={niceTicks(0, yMax, compact ? 3 : 5)}
          scale={y}
          x={margin.left}
          width={innerW}
          label={compact ? undefined : yLabel}
        />

        {data.counts.map((count, i) => {
          const x0 = x(data.edges[i]);
          const x1 = x(data.edges[i + 1]);
          const barW = Math.max(x1 - x0 - 1, 0.5);
          return (
            <rect
              key={i}
              x={x0}
              y={y(count)}
              width={barW}
              height={Math.max(margin.top + innerH - y(count), 0)}
              fill={color}
              opacity={0.8}
              onMouseMove={(e) =>
                show(
                  e,
                  `${data.edges[i].toFixed(1)} – ${data.edges[i + 1].toFixed(1)}\n${count.toLocaleString()} students`,
                )
              }
              onMouseLeave={hide}
            />
          );
        })}

        {kdePath && <path d={kdePath} fill="none" stroke={PALETTE.teal} strokeWidth={2} />}

        <XAxis
          ticks={niceTicks(xMin, xMax, compact ? 4 : 6)}
          scale={x}
          y={margin.top + innerH}
          label={compact ? undefined : xLabel}
        />
      </Svg>
      {node}
    </>
  );
}
