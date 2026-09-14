"use client";

import { PALETTE, Svg, formatTick, niceTicks, scaleLinear, useTooltip } from "./primitives";

export interface BarDatum {
  name: string;
  value: number;
  color?: string;
}

/**
 * Horizontal bars with the value printed at the end of each — the layout the
 * correlation, importance and missing-value charts all shared.
 */
export function HorizontalBarChart({
  data,
  xLabel,
  valueFormat = (v: number) => v.toFixed(3),
  thresholds = [],
  width = 560,
  barHeight = 22,
  color = PALETTE.blue,
}: {
  data: BarDatum[];
  xLabel?: string;
  valueFormat?: (v: number) => string;
  thresholds?: { value: number; color: string }[];
  width?: number;
  barHeight?: number;
  color?: string;
}) {
  const margin = { top: 8, right: 56, bottom: 34, left: 150 };
  const innerW = width - margin.left - margin.right;
  const height = margin.top + margin.bottom + data.length * barHeight;

  const maxValue = Math.max(...data.map((d) => d.value), ...thresholds.map((t) => t.value));
  const x = scaleLinear([0, maxValue * 1.02], [margin.left, margin.left + innerW]);

  const { show, hide, node } = useTooltip();

  return (
    <>
      <Svg width={width} height={height} minWidth={width} label={xLabel ?? "Bar chart"}>
        {niceTicks(0, maxValue * 1.02, 5).map((t) => (
          <line
            key={t}
            x1={x(t)}
            x2={x(t)}
            y1={margin.top}
            y2={margin.top + data.length * barHeight}
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="3 3"
          />
        ))}

        {thresholds.map((t) => (
          <line
            key={t.value}
            x1={x(t.value)}
            x2={x(t.value)}
            y1={margin.top}
            y2={margin.top + data.length * barHeight}
            stroke={t.color}
            strokeDasharray="4 4"
            opacity={0.5}
          />
        ))}

        {data.map((d, i) => {
          const y = margin.top + i * barHeight;
          const barY = y + barHeight * 0.18;
          const h = barHeight * 0.64;
          return (
            <g
              key={d.name}
              onMouseMove={(e) => show(e, `${d.name.replace(/_/g, " ")}\n${valueFormat(d.value)}`)}
              onMouseLeave={hide}
            >
              <rect x={margin.left} y={y} width={innerW} height={barHeight} fill="transparent" />
              <text
                x={margin.left - 8}
                y={y + barHeight / 2}
                textAnchor="end"
                dominantBaseline="middle"
                fill={PALETTE.text}
                fontSize={10}
              >
                {d.name.replace(/_/g, " ")}
              </text>
              <rect
                x={margin.left}
                y={barY}
                width={Math.max(x(d.value) - margin.left, 0)}
                height={h}
                fill={d.color ?? color}
                rx={2}
              />
              <text
                x={x(d.value) + 5}
                y={y + barHeight / 2}
                dominantBaseline="middle"
                fill={PALETTE.text}
                fontSize={9}
              >
                {valueFormat(d.value)}
              </text>
            </g>
          );
        })}

        {niceTicks(0, maxValue * 1.02, 5).map((t) => (
          <text
            key={t}
            x={x(t)}
            y={margin.top + data.length * barHeight + 14}
            textAnchor="middle"
            fill={PALETTE.muted}
            fontSize={9}
          >
            {formatTick(t)}
          </text>
        ))}

        {xLabel && (
          <text
            x={margin.left + innerW / 2}
            y={height - 4}
            textAnchor="middle"
            fill={PALETTE.text}
            fontSize={9}
          >
            {xLabel}
          </text>
        )}
      </Svg>
      {node}
    </>
  );
}
