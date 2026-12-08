import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  LayoutGrid,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { createWidgetId } from '../utils/widgets';

export default function AddWidgetDrawer({
  dashboard,
  initialCategoryId,
  onClose,
  onApply,
}) {
  const fallbackCategoryId = dashboard.categories[0]?.id ?? '';
  const [activeId, setActiveId] = useState(
    dashboard.categories.some((category) => category.id === initialCategoryId)
      ? initialCategoryId
      : fallbackCategoryId,
  );
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(
      dashboard.categories.map((category) => [category.id, [...category.widgetIds]]),
    ),
  );
  const [customWidgets, setCustomWidgets] = useState([]);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [listQuery, setListQuery] = useState('');

  const panelRef = useRef(null);
  const closeRef = useRef(null);

  const activeCategory =
    dashboard.categories.find((category) => category.id === activeId) ??
    dashboard.categories[0];

  const availableWidgets = useMemo(() => {
    const query = listQuery.trim().toLowerCase();
    const all = [
      ...customWidgets.filter((widget) => widget.category === activeId),
      ...dashboard.widgets.filter((widget) => widget.category === activeId),
    ];

    if (!query) return all;

    return all.filter((widget) =>
      `${widget.name} ${widget.text}`.toLowerCase().includes(query),
    );
  }, [activeId, customWidgets, dashboard.widgets, listQuery]);

  const selectedIds = draft[activeId] ?? [];

  const changeCounts = useMemo(() => {
    const initialIds = new Set(dashboard.categories.flatMap((category) => category.widgetIds));
    const nextIds = new Set(Object.values(draft).flat());
    let added = 0;
    let removed = 0;

    for (const id of nextIds) {
      if (!initialIds.has(id)) added += 1;
    }
    for (const id of initialIds) {
      if (!nextIds.has(id)) removed += 1;
    }

    return { added, removed };
  }, [dashboard.categories, draft]);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = panelRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [href], select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  const toggleWidget = (widgetId) => {
    setDraft((current) => {
      const ids = current[activeId] ?? [];
      return {
        ...current,
        [activeId]: ids.includes(widgetId)
          ? ids.filter((id) => id !== widgetId)
          : [...ids, widgetId],
      };
    });
  };

  const handleCreateWidget = (event) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedText = text.trim();

    if (!trimmedName) {
      setFormError('Give your widget a name before adding it.');
      return;
    }
    if (!trimmedText) {
      setFormError('Add a short description for the widget body.');
      return;
    }

    const widget = {
      id: createWidgetId(),
      category: activeId,
      name: trimmedName,
      text: trimmedText,
      variant: 'text',
      custom: true,
    };

    setCustomWidgets((current) => [...current, widget]);
    setDraft((current) => ({
      ...current,
      [activeId]: [...(current[activeId] ?? []), widget.id],
    }));
    setName('');
    setText('');
    setFormError('');
    setNotice(trimmedName);
  };

  const handleConfirm = () => {
    const knownIds = new Set([
      ...dashboard.widgets.map((widget) => widget.id),
      ...customWidgets.map((widget) => widget.id),
    ]);
    const selectedCustomWidgets = customWidgets.filter((widget) =>
      (draft[widget.category] ?? []).includes(widget.id),
    );

    const widgets = [...dashboard.widgets, ...selectedCustomWidgets];
    const categories = dashboard.categories.map((category) => ({
      ...category,
      widgetIds: (draft[category.id] ?? []).filter((id) => knownIds.has(id)),
    }));

    onApply({
      widgets,
      categories,
      addedCount: changeCounts.added,
      removedCount: changeCounts.removed,
    });
  };

  const totalSelected = Object.values(draft).reduce((sum, ids) => sum + ids.length, 0);

  return createPortal(
    <div
      className="drawer-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-widget-title"
        aria-describedby="add-widget-description"
        ref={panelRef}
      >
        <header className="drawer-header">
          <div className="drawer-title-row">
            <span className="drawer-icon" aria-hidden="true">
              <LayoutGrid size={19} strokeWidth={2} />
            </span>
            <div>
              <h2 id="add-widget-title">Add Widget</h2>
              <p id="add-widget-description">
                Personalize your dashboard by adding the widgets below.
              </p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="drawer-close"
            aria-label="Close add widget panel"
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.2} />
          </button>
        </header>

        <div className="drawer-body">
          <div className="drawer-tabs" role="tablist" aria-label="Widget categories">
            {dashboard.categories.map((category) => {
              const isActive = category.id === activeId;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`drawer-tab${isActive ? ' is-active' : ''}`}
                  style={{ '--cat-color': category.accent }}
                  onClick={() => {
                    setActiveId(category.id);
                    setListQuery('');
                    setNotice('');
                  }}
                >
                  {category.shortName}
                  <span className="tab-count">{(draft[category.id] ?? []).length}</span>
                </button>
              );
            })}
          </div>

          <form className="custom-form" onSubmit={handleCreateWidget} noValidate>
            <div className="custom-form-head">
              <span className="custom-form-icon" aria-hidden="true">
                <Sparkles size={15} strokeWidth={2} />
              </span>
              <div>
                <h3>Create your own widget</h3>
                <p>It will be added to {activeCategory?.name ?? 'this category'}.</p>
              </div>
            </div>

            <label className="field">
              <span className="field-label">Widget name</span>
              <input
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setFormError('');
                }}
                placeholder="e.g. Cloud spend guardrail"
                maxLength={60}
                aria-invalid={Boolean(formError) && !name.trim()}
              />
              <span className="field-hint">{name.length}/60</span>
            </label>

            <label className="field">
              <span className="field-label">Widget text</span>
              <textarea
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  setFormError('');
                }}
                placeholder="Describe what this widget should show…"
                rows={2}
                maxLength={240}
                aria-invalid={Boolean(formError) && !text.trim()}
              />
              <span className="field-hint">{text.length}/240</span>
            </label>

            {formError && (
              <p className="form-message is-error" role="alert">
                {formError}
              </p>
            )}
            {notice && !formError && (
              <p className="form-message is-success" role="status">
                <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                “{notice}” is ready — confirm to publish it.
              </p>
            )}

            <button type="submit" className="btn btn-secondary btn-sm custom-submit">
              <Plus size={15} strokeWidth={2.4} aria-hidden="true" />
              Add to {activeCategory?.shortName ?? 'category'}
            </button>
          </form>

          <div className="library-head">
            <div>
              <h3>Choose existing widgets</h3>
              <p>Tick a widget to add it, untick to remove it.</p>
            </div>
            <span className="library-count">
              {selectedIds.length} selected
            </span>
          </div>

          <div className="drawer-search">
            <Search size={15} strokeWidth={2} aria-hidden="true" />
            <input
              type="text"
              value={listQuery}
              onChange={(event) => setListQuery(event.target.value)}
              placeholder="Find a widget…"
              aria-label="Find a widget"
            />
            {listQuery && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear widget search"
                onClick={() => setListQuery('')}
              >
                <X size={13} strokeWidth={2.2} />
              </button>
            )}
          </div>

          <div className="library-list">
            {availableWidgets.map((widget) => {
              const isChecked = selectedIds.includes(widget.id);
              return (
                <label
                  key={widget.id}
                  className={`library-item${isChecked ? ' is-checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleWidget(widget.id)}
                  />
                  <span className="library-check" aria-hidden="true">
                    {isChecked && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className="library-copy">
                    <span className="library-name">
                      {widget.name}
                      {widget.custom && <em className="library-custom">Custom</em>}
                    </span>
                    <span className="library-text">{widget.text}</span>
                  </span>
                  <span className={`library-status${isChecked ? ' is-added' : ''}`}>
                    {isChecked ? 'Added' : 'Add'}
                  </span>
                </label>
              );
            })}

            {availableWidgets.length === 0 && (
              <div className="library-empty">
                <p>No widgets match “{listQuery}”.</p>
                <button type="button" onClick={() => setListQuery('')}>
                  Clear search
                </button>
              </div>
            )}
          </div>
        </div>

        <footer className="drawer-footer">
          <span className="changes-summary">
            {changeCounts.added || changeCounts.removed ? (
              <>
                {changeCounts.added > 0 && (
                  <strong className="is-added">+{changeCounts.added} added</strong>
                )}
                {changeCounts.added > 0 && changeCounts.removed > 0 && ' · '}
                {changeCounts.removed > 0 && (
                  <strong className="is-removed">−{changeCounts.removed} removed</strong>
                )}
              </>
            ) : (
              `${totalSelected} widgets selected`
            )}
          </span>
          <div className="drawer-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleConfirm}>
              Confirm
            </button>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
