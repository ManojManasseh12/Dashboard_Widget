import { X } from 'lucide-react';
import {
  BarChart,
  DonutChart,
  EmptyChart,
  ProgressWidget,
  StatWidget,
} from './Charts';

function Highlight({ text = '', query = '' }) {
  const trimmed = query.trim();
  if (!trimmed) return text;

  const index = text.toLowerCase().indexOf(trimmed.toLowerCase());
  if (index === -1) return text;

  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + trimmed.length)}</mark>
      {text.slice(index + trimmed.length)}
    </>
  );
}

function WidgetLoading() {
  return (
    <div className="widget-loading" aria-hidden="true">
      <span className="skeleton widget-loading-block" />
      <span className="skeleton widget-loading-line" />
      <span className="skeleton widget-loading-line is-short" />
    </div>
  );
}

function WidgetBody({ widget }) {
  switch (widget.variant) {
    case 'donut':
      return <DonutChart chart={widget.chart} label={widget.name} />;
    case 'bars':
      return <BarChart chart={widget.chart} label={widget.name} />;
    case 'empty':
      return <EmptyChart />;
    case 'progress':
      return <ProgressWidget chart={widget.chart} />;
    case 'stat':
      return <StatWidget chart={widget.chart} />;
    default:
      return <p className="widget-text">{widget.text}</p>;
  }
}

export default function WidgetCard({ widget, categoryId, query, loading, onRemove }) {
  return (
    <article
      className={`widget-card${loading ? ' is-loading' : ''}`}
      aria-label={`${widget.name} widget`}
      aria-busy={loading || undefined}
    >
      <header className="widget-head">
        <div className="widget-title-wrap">
          <h3 className="widget-title">
            <Highlight text={widget.name} query={query} />
          </h3>
          {widget.custom && <span className="custom-badge">Custom</span>}
        </div>
        <button
          type="button"
          className="widget-remove"
          aria-label={`Remove ${widget.name}`}
          title="Remove widget"
          onClick={() => onRemove(categoryId, widget.id)}
          disabled={loading}
        >
          <X size={14} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </header>

      <div className="widget-body">
        {loading ? <WidgetLoading /> : <WidgetBody widget={widget} />}
      </div>
    </article>
  );
}
