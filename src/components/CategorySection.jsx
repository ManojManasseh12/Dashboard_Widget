import { Plus } from 'lucide-react';
import WidgetCard from './WidgetCard';

export default function CategorySection({
  category,
  query,
  searchActive,
  loading,
  onAddWidget,
  onRemoveWidget,
}) {
  const widgets = searchActive ? category.visibleWidgets : category.widgets;

  return (
    <section
      id={`section-${category.id}`}
      className="category-section"
      aria-labelledby={`category-${category.id}`}
    >
      <div className="category-head">
        <div className="category-name">
          <span
            className="category-accent"
            style={{ backgroundColor: category.accent }}
            aria-hidden="true"
          />
          <h2 id={`category-${category.id}`}>{category.name}</h2>
          <span className="count-chip">
            {searchActive ? `${widgets.length}/${category.widgets.length}` : category.widgets.length}
          </span>
        </div>
        <span className="category-sub">
          {widgets.length === 1 ? '1 widget' : `${widgets.length} widgets`}
        </span>
      </div>

      <div className="widget-grid" aria-busy={loading || undefined}>
        {widgets.map((widget) => (
          <WidgetCard
            key={widget.id}
            widget={widget}
            categoryId={category.id}
            query={query}
            loading={loading}
            onRemove={onRemoveWidget}
          />
        ))}

        {!searchActive && (
          <button
            type="button"
            className="add-tile"
            onClick={() => onAddWidget(category.id)}
            disabled={loading}
          >
            <span className="add-tile-icon" aria-hidden="true">
              <Plus size={15} strokeWidth={2.3} />
            </span>
            <span>Add Widget</span>
          </button>
        )}
      </div>
    </section>
  );
}
