"use client";

import { PALETTE, Svg, YAxis, niceTicks, scaleLinear, useTooltip } from "./primitives";

/**
 * The score-improvement projection: Current → Conservative → Moderate →
 * Ambitious, with the current score marked by a dashed baseline.
 *
 * The y-axis auto-scales around the actual range (same logic the Altair chart
 * used) so a two-point gain for an already-high scorer is still visible instead
 * of looking flat against a fixed 0–100 axis. Exact values stay labelled on the
 * chart, so the zoom never misrepresents the data.
 */
export function ProjectionChart({
  labels,
  scores,
  width = 720,
  height = 320,
}: {
  labels: string[];
  scores: number[];
  width?: number;
  height?: number;
}) {
  const margin = { top: 26, right: 24, bottom: 38, left: 52 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const yMin = Math.min(...scores);
  const yMax = Math.max(...scores);
  const pad = Math.max((yMax - yMin) * 0.4, 2.5);
  let domainMin = Math.max(0, yMin - pad);
  let domainMax = Math.min(100, yMax + pad);
  if (domainMax - domainMin < 5) {
    const mid = (domainMax + domainMin) / 2;
    domainMin = Math.max(0, mid - 5);
    domainMax = Math.min(100, mid + 5);
  }

  const y = scaleLinear([domainMin, domainMax], [margin.top + innerH, margin.top]);
  const slot = innerW / labels.length;
  const x = (i: number) => margin.left + slot * (i + 0.5);

  const { show, hide, node } = useTooltip();

  const path = scores.map((s, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(s)}`).join(" ");

  return (
    <>
      <Svg width={width} height={height} label="Predicted score under each improvement plan">
        <YAxis
          ticks={niceTicks(domainMin, domainMax, 5)}
          scale={y}
          x={margin.left}
          width={innerW}
          label="Predicted Score"
        />

        <line
          x1={margin.left}
          x2={margin.left + innerW}
          y1={y(scores[0])}
          y2={y(scores[0])}
          stroke="rgba(255,255,255,0.32)"
          strokeDasharray="4 4"
        />

        <path d={path} fill="none" stroke={PALETTE.teal} strokeWidth={3} />

        {scores.map((s, i) => (
          <g key={labels[i]} onMouseMove={(e) => show(e, `${labels[i]}\nScore: ${s.toFixed(2)}`)} onMouseLeave={hide}>
            <rect x={x(i) - slot / 2} y={margin.top} width={slot} height={innerH} fill="transparent" />
            <circle cx={x(i)} cy={y(s)} r={6} fill={PALETTE.blue} />
            <text x={x(i)} y={y(s) - 14} textAnchor="middle" fill="#ffffff" fontSize={12} fontWeight={700}>
              {s.toFixed(1)}
            </text>
            <text
              x={x(i)}
              y={margin.top + innerH + 18}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize={11}
            >
              {labels[i]}
            </text>
          </g>
        ))}
      </Svg>
      {node}
    </>
  );
}
