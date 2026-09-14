"use client";

/**
 * Shared chart plumbing: scales, axes, a chart frame and a cursor-following
 * tooltip. Everything is plain SVG, so the charts carry no runtime dependency
 * and stay crisp at any size.
 */

import { useCallback, useState, type ReactNode } from "react";

export const PALETTE = {
  bg: "#0a1628",
  card: "#0d2244",
  border: "#1e3a5f",
  blue: "#2196f3",
  blueDeep: "#1565c0",
  teal: "#34d399",
  amber: "#fbbf24",
  rose: "#f87171",
  violet: "#a78bfa",
  sky: "#93c5fd",
  text: "#e2e8f0",
  muted: "#64748b",
};

export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const DEFAULT_MARGIN: Margin = { top: 12, right: 14, bottom: 34, left: 46 };

/** Map a data value onto pixels. */
export function scaleLinear(domain: [number, number], range: [number, number]) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0 || 1;
  return (value: number) => r0 + ((value - d0) / span) * (r1 - r0);
}

/** Round tick values that read well — the equivalent of matplotlib's locator. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) return [min];
  const rawStep = (max - min) / count;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalised = rawStep / magnitude;
  const step = (normalised >= 5 ? 10 : normalised >= 2 ? 5 : normalised >= 1 ? 2 : 1) * magnitude;

  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + step * 1e-9; t += step) {
    ticks.push(Math.abs(t) < step * 1e-9 ? 0 : t);
  }
  return ticks;
}

export function formatTick(value: number): string {
  if (Number.isInteger(value)) return String(value);
  if (Math.abs(value) >= 1000) return value.toFixed(0);
  if (Math.abs(value) >= 10) return value.toFixed(1);
  return value.toFixed(2).replace(/0$/, "");
}

/** Turn Hours_Studied into "Hours Studied". */
export function prettyName(name: string): string {
  return name.replace(/_/g, " ");
}

interface TooltipState {
  x: number;
  y: number;
  content: string;
}

/**
 * Tooltip that follows the cursor. Rendered fixed-position so it is never
 * clipped by a chart's own overflow.
 */
export function useTooltip() {
  const [tip, setTip] = useState<TooltipState | null>(null);

  const show = useCallback((event: { clientX: number; clientY: number }, content: string) => {
    setTip({ x: event.clientX, y: event.clientY, content });
  }, []);

  const hide = useCallback(() => setTip(null), []);

  const node = tip ? (
    <div
      className="tooltip"
      style={{
        left: Math.min(tip.x + 14, (typeof window === "undefined" ? 9999 : window.innerWidth) - 220),
        top: tip.y + 14,
      }}
      role="status"
    >
      {tip.content}
    </div>
  ) : null;

  return { show, hide, node };
}

export function ChartCard({
  title,
  caption,
  children,
}: {
  title?: string;
  caption?: string;
  children: ReactNode;
}) {
  return (
    <div className="chart-card">
      {title && <h3 className="chart-title">{title}</h3>}
      {children}
      {caption && <p className="caption">{caption}</p>}
    </div>
  );
}

/**
 * A responsive SVG frame. Charts draw in a fixed viewBox coordinate space and
 * the browser scales it, so one implementation works at every screen width.
 */
export function Svg({
  width,
  height,
  children,
  label,
  minWidth,
}: {
  width: number;
  height: number;
  children: ReactNode;
  label: string;
  /**
   * Floor on the rendered width. Dense charts (a labelled heatmap, a long bar
   * list) become unreadable when scaled into a narrow column, so they set this
   * and scroll horizontally inside their .chart-scroll wrapper instead.
   */
  minWidth?: number;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label}
      style={{ display: "block", overflow: "visible", minWidth }}
    >
      {children}
    </svg>
  );
}

export function YAxis({
  ticks,
  scale,
  x,
  width,
  label,
  format = formatTick,
}: {
  ticks: number[];
  scale: (v: number) => number;
  x: number;
  width: number;
  label?: string;
  format?: (v: number) => string;
}) {
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={x}
            x2={x + width}
            y1={scale(t)}
            y2={scale(t)}
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="3 3"
          />
          <text
            x={x - 7}
            y={scale(t)}
            textAnchor="end"
            dominantBaseline="middle"
            fill={PALETTE.muted}
            fontSize={9}
          >
            {format(t)}
          </text>
        </g>
      ))}
      {label && (
        <text
          transform={`translate(${x - 34},${scale(ticks[Math.floor(ticks.length / 2)])}) rotate(-90)`}
          textAnchor="middle"
          fill={PALETTE.text}
          fontSize={9}
        >
          {label}
        </text>
      )}
    </g>
  );
}

export function XAxis({
  ticks,
  scale,
  y,
  label,
  format = formatTick,
}: {
  ticks: number[];
  scale: (v: number) => number;
  y: number;
  label?: string;
  format?: (v: number) => string;
}) {
  return (
    <g>
      <line x1={scale(ticks[0])} x2={scale(ticks[ticks.length - 1])} y1={y} y2={y} stroke={PALETTE.border} />
      {ticks.map((t) => (
        <text key={t} x={scale(t)} y={y + 13} textAnchor="middle" fill={PALETTE.muted} fontSize={9}>
          {format(t)}
        </text>
      ))}
      {label && (
        <text
          x={(scale(ticks[0]) + scale(ticks[ticks.length - 1])) / 2}
          y={y + 27}
          textAnchor="middle"
          fill={PALETTE.text}
          fontSize={9}
        >
          {label}
        </text>
      )}
    </g>
  );
}

/** Blue gradient used wherever the old dashboard called `_gradient_palette`. */
export function gradientPalette(n: number): string[] {
  const start = [21, 101, 192];
  const end = [147, 197, 253];
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const [r, g, b] = start.map((s, k) => Math.round(s + (end[k] - s) * t));
    return `rgb(${r},${g},${b})`;
  });
}
