import {
  ArrowDownRight,
  ArrowUpRight,
  ChartNoAxesColumn,
} from 'lucide-react';
import { formatNumber } from '../utils/widgets';

export function DonutChart({ chart, label }) {
  const size = 132;
  const stroke = 17;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const segments = chart.segments.filter((segment) => Number(segment.value) > 0);
  const total = segments.reduce((sum, segment) => sum + Number(segment.value), 0);
  const gap = segments.length > 1 ? 3.5 : 0;

  let offset = 0;
  const arcs = segments.map((segment) => {
    const length = (Number(segment.value) / total) * circumference;
    const arc = {
      ...segment,
      dash: `${Math.max(length - gap, 0.8)} ${circumference}`,
      offset: -offset,
    };
    offset += length;
    return arc;
  });

  const ariaLabel = `${label}: ${chart.segments
    .map((segment) => `${segment.label} ${formatNumber(segment.value)}`)
    .join(', ')}`;

  return (
    <div className="donut-layout">
      <div
        className="donut-chart"
        role="img"
        aria-label={ariaLabel}
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#eef1f8"
            strokeWidth={stroke}
          />
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={stroke}
              strokeDasharray={arc.dash}
              strokeDashoffset={arc.offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          ))}
        </svg>
        <div className="donut-center">
          <strong>{chart.centerValue}</strong>
          <span>{chart.centerLabel}</span>
        </div>
      </div>

      <ul className="legend">
        {chart.segments.map((segment) => (
          <li className="legend-item" key={segment.label}>
            <span
              className="legend-dot"
              style={{ backgroundColor: segment.color }}
              aria-hidden="true"
            />
            <span className="legend-name">{segment.label}</span>
            <span className="legend-value">{formatNumber(segment.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarChart({ chart, label }) {
  const segments = chart.segments.filter((segment) => Number(segment.value) > 0);
  const total = segments.reduce((sum, segment) => sum + Number(segment.value), 0) || 1;

  const ariaLabel = `${label}: ${chart.segments
    .map((segment) => `${segment.label} ${formatNumber(segment.value)}`)
    .join(', ')}`;

  return (
    <div className="bar-widget">
      <div className="bar-stat">
        <strong>{chart.stat}</strong>
        <span>{chart.statLabel}</span>
      </div>

      <div className="stack-bar" role="img" aria-label={ariaLabel}>
        {segments.map((segment) => (
          <span
            key={segment.label}
            className="stack-segment"
            style={{
              width: `${(Number(segment.value) / total) * 100}%`,
              backgroundColor: segment.color,
            }}
            title={`${segment.label}: ${formatNumber(segment.value)}`}
          />
        ))}
      </div>

      <ul className="bar-legend">
        {chart.segments.map((segment) => (
          <li key={segment.label}>
            <span
              className="legend-dot"
              style={{ backgroundColor: segment.color }}
              aria-hidden="true"
            />
            <span>{segment.label}</span>
            <strong>{formatNumber(segment.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EmptyChart() {
  return (
    <div className="empty-chart">
      <span className="empty-chart-icon" aria-hidden="true">
        <ChartNoAxesColumn size={20} strokeWidth={1.8} />
      </span>
      <p>No Graph data available!</p>
    </div>
  );
}

export function ProgressWidget({ chart }) {
  const value = Math.max(0, Math.min(100, Number(chart.value) || 0));

  return (
    <div className="progress-widget">
      <div className="progress-head">
        <strong>{value}%</strong>
        <span>{chart.label}</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={chart.label}
      >
        <span style={{ width: `${value}%` }} />
      </div>
      <p className="progress-note">{chart.note}</p>
    </div>
  );
}

export function StatWidget({ chart }) {
  const delta = String(chart.delta ?? '');
  const isNegativeValue = delta.trim().startsWith('-');
  const DeltaIcon = isNegativeValue ? ArrowDownRight : ArrowUpRight;

  return (
    <div className="stat-widget">
      <div className="stat-value-row">
        <strong className="stat-value">{chart.value}</strong>
        {delta && (
          <span className={`stat-delta ${chart.deltaTone === 'negative' ? 'is-negative' : 'is-positive'}`}>
            <DeltaIcon size={13} strokeWidth={2.2} aria-hidden="true" />
            {delta}
          </span>
        )}
      </div>
      <span className="stat-label">{chart.label}</span>
      <p className="stat-note">{chart.note}</p>
    </div>
  );
}
