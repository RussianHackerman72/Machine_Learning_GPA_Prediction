"use client";

import {
  PALETTE,
  Svg,
  YAxis,
  gradientPalette,
  niceTicks,
  scaleLinear,
  useTooltip,
} from "./primitives";

export interface BoxStats {
  label?: string;
  min: number;
  max: number;
  q1: number;
  median: number;
  q3: number;
  whiskerLow: number;
  whiskerHigh: number;
  outliers: number[];
  n: number;
}

function summary(box: BoxStats): string {
  return [
    box.label ? `${box.label}` : null,
    `n = ${box.n.toLocaleString()}`,
    `max ${box.whiskerHigh.toFixed(1)}`,
    `Q3 ${box.q3.toFixed(1)}`,
    `median ${box.median.toFixed(1)}`,
    `Q1 ${box.q1.toFixed(1)}`,
    `min ${box.whiskerLow.toFixed(1)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Vertical box plot(s) using matplotlib's convention: box spans Q1–Q3, whiskers
 * reach the furthest point within 1.5·IQR, anything beyond is drawn as a flier.
 */
export function BoxPlot({
  boxes,
  yLabel = "Score",
  height = 220,
  width = 340,
  compact = false,
}: {
  boxes: BoxStats[];
  yLabel?: string;
  height?: number;
  width?: number;
  compact?: boolean;
}) {
  const margin = { top: 12, right: 12, bottom: compact ? 34 : 30, left: 40 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const lo = Math.min(...boxes.map((b) => Math.min(b.whiskerLow, ...b.outliers)));
  const hi = Math.max(...boxes.map((b) => Math.max(b.whiskerHigh, ...b.outliers)));
  const pad = (hi - lo) * 0.06 || 1;

  const y = scaleLinear([lo - pad, hi + pad], [margin.top + innerH, margin.top]);
  const slot = innerW / boxes.length;
  const boxW = Math.min(slot * 0.5, 54);
  const colors = gradientPalette(boxes.length);

  const { show, hide, node } = useTooltip();

  return (
    <>
      <Svg width={width} height={height} label={`Box plot of ${yLabel}`}>
        <YAxis
          ticks={niceTicks(lo - pad, hi + pad, 5)}
          scale={y}
          x={margin.left}
          width={innerW}
          label={compact ? undefined : yLabel}
        />

        {boxes.map((box, i) => {
          const cx = margin.left + slot * (i + 0.5);
          const left = cx - boxW / 2;

          return (
            <g
              key={box.label ?? i}
              onMouseMove={(e) => show(e, summary(box))}
              onMouseLeave={hide}
            >
              {/* generous invisible hit area so the thin box is easy to hover */}
              <rect x={left - 6} y={margin.top} width={boxW + 12} height={innerH} fill="transparent" />

              <line x1={cx} x2={cx} y1={y(box.whiskerHigh)} y2={y(box.q3)} stroke={PALETTE.sky} />
              <line x1={cx} x2={cx} y1={y(box.q1)} y2={y(box.whiskerLow)} stroke={PALETTE.sky} />
              <line
                x1={cx - boxW / 4}
                x2={cx + boxW / 4}
                y1={y(box.whiskerHigh)}
                y2={y(box.whiskerHigh)}
                stroke={PALETTE.sky}
                strokeWidth={1.5}
              />
              <line
                x1={cx - boxW / 4}
                x2={cx + boxW / 4}
                y1={y(box.whiskerLow)}
                y2={y(box.whiskerLow)}
                stroke={PALETTE.sky}
                strokeWidth={1.5}
              />

              <rect
                x={left}
                y={y(box.q3)}
                width={boxW}
                height={Math.max(y(box.q1) - y(box.q3), 1)}
                fill={boxes.length === 1 ? PALETTE.blueDeep : colors[i]}
                fillOpacity={0.8}
                stroke={PALETTE.border}
              />

              <line
                x1={left}
                x2={left + boxW}
                y1={y(box.median)}
                y2={y(box.median)}
                stroke={PALETTE.teal}
                strokeWidth={2}
              />

              {box.outliers.map((o, k) => (
                <circle key={k} cx={cx} cy={y(o)} r={1.8} fill={PALETTE.rose} opacity={0.5} />
              ))}

              <text
                x={cx}
                y={margin.top + innerH + 14}
                textAnchor="middle"
                fill={PALETTE.muted}
                fontSize={9}
              >
                {box.label ?? yLabel}
              </text>
            </g>
          );
        })}
      </Svg>
      {node}
    </>
  );
}
