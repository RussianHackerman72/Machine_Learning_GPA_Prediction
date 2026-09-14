"use client";

import {
  PALETTE,
  Svg,
  XAxis,
  YAxis,
  niceTicks,
  prettyName,
  scaleLinear,
  useTooltip,
} from "./primitives";

export interface ScatterPanel {
  name: string;
  points: { x: number; y: number }[];
  fit: { slope: number; intercept: number; xMin: number; xMax: number };
}

/**
 * Feature-versus-score scatter with the linear fit drawn through it. The points
 * are a fixed 1,500-row sample taken at build time; the fit is computed on the
 * full dataset, so the trend line is exact even though the cloud is sampled.
 */
export function ScatterPlot({
  panel,
  yLabel = "Score",
  width = 360,
  height = 230,
}: {
  panel: ScatterPanel;
  yLabel?: string;
  width?: number;
  height?: number;
}) {
  const margin = { top: 10, right: 12, bottom: 36, left: 40 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const xs = panel.points.map((p) => p.x);
  const ys = panel.points.map((p) => p.y);
  const xMin = Math.min(...xs, panel.fit.xMin);
  const xMax = Math.max(...xs, panel.fit.xMax);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);
  const yPad = (yMax - yMin) * 0.05 || 1;

  const x = scaleLinear([xMin, xMax], [margin.left, margin.left + innerW]);
  const y = scaleLinear([yMin - yPad, yMax + yPad], [margin.top + innerH, margin.top]);

  const { show, hide, node } = useTooltip();

  const fitY = (v: number) => panel.fit.slope * v + panel.fit.intercept;

  return (
    <>
      <Svg width={width} height={height} label={`${prettyName(panel.name)} versus ${yLabel}`}>
        <YAxis ticks={niceTicks(yMin - yPad, yMax + yPad, 4)} scale={y} x={margin.left} width={innerW} />

        <clipPath id={`clip-${panel.name}`}>
          <rect x={margin.left} y={margin.top} width={innerW} height={innerH} />
        </clipPath>

        <g clipPath={`url(#clip-${panel.name})`}>
          {panel.points.map((p, i) => (
            <circle
              key={i}
              cx={x(p.x)}
              cy={y(p.y)}
              r={1.7}
              fill={PALETTE.blue}
              opacity={0.28}
              onMouseMove={(e) =>
                show(e, `${prettyName(panel.name)}: ${p.x}\n${yLabel}: ${p.y.toFixed(1)}`)
              }
              onMouseLeave={hide}
            />
          ))}

          <line
            x1={x(panel.fit.xMin)}
            y1={y(fitY(panel.fit.xMin))}
            x2={x(panel.fit.xMax)}
            y2={y(fitY(panel.fit.xMax))}
            stroke={PALETTE.teal}
            strokeWidth={1.6}
          />
        </g>

        <XAxis
          ticks={niceTicks(xMin, xMax, 4)}
          scale={x}
          y={margin.top + innerH}
          label={prettyName(panel.name)}
        />
      </Svg>
      {node}
    </>
  );
}
