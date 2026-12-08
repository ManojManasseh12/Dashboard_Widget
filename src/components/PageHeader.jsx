import { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Undo2,
  X,
} from 'lucide-react';

const DATE_RANGES = ['Last 24 hours', 'Last 2 days', 'Last 7 days', 'Last 30 days'];

export default function PageHeader({
  title,
  subtitle,
  query,
  onQueryChange,
  dateRange,
  onDateRangeChange,
  totalWidgets,
  visibleWidgets,
  categoryCount,
  onAddWidget,
  onRefresh,
  refreshing,
  onReset,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [rangeOpen, setRangeOpen] = useState(false);
  const menuRef = useRef(null);
  const rangeRef = useRef(null);
  const rangeTriggerRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!rangeOpen) return undefined;

    const handlePointerDown = (event) => {
      if (rangeRef.current && !rangeRef.current.contains(event.target)) {
        setRangeOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setRangeOpen(false);
        rangeTriggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [rangeOpen]);

  useEffect(() => {
    const handleShortcut = (event) => {
      const tagName = document.activeElement?.tagName;
      const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tagName);
      const isDialogOpen = Boolean(
        document.querySelector('[role="dialog"][aria-modal="true"]'),
      );

      if (event.key === '/' && !isTyping && !isDialogOpen && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        searchRef.current?.focus();
      }

      if (event.key === 'Escape' && document.activeElement === searchRef.current) {
        onQueryChange('');
        searchRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [onQueryChange]);

  return (
    <>
      <header className="page-header">
        <div className="page-heading">
          <span className="eyebrow">
            <ShieldCheck size={13} strokeWidth={2.2} aria-hidden="true" />
            Cloud security posture
          </span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        <div className="page-actions">
          <div className="menu-wrap date-wrap" ref={rangeRef}>
            <button
              ref={rangeTriggerRef}
              type="button"
              className={`date-chip date-chip-button${rangeOpen ? ' is-open' : ''}`}
              aria-haspopup="menu"
              aria-expanded={rangeOpen}
              aria-label={`Reporting window: ${dateRange}`}
              title="Reporting window"
              onClick={() => setRangeOpen((open) => !open)}
            >
              <CalendarDays size={14} strokeWidth={1.9} aria-hidden="true" />
              <span>{dateRange}</span>
              <ChevronDown
                size={14}
                strokeWidth={2}
                className="date-chevron"
                aria-hidden="true"
              />
            </button>

            {rangeOpen && (
              <div className="dropdown-menu date-menu" role="menu" aria-label="Reporting window">
                <span className="date-menu-label">Reporting window</span>
                {DATE_RANGES.map((range) => (
                  <button
                    key={range}
                    type="button"
                    role="menuitemradio"
                    aria-checked={dateRange === range}
                    className={`dropdown-item date-option${
                      dateRange === range ? ' is-selected' : ''
                    }`}
                    onClick={() => {
                      onDateRangeChange(range);
                      setRangeOpen(false);
                      rangeTriggerRef.current?.focus();
                    }}
                  >
                    <span>{range}</span>
                    {dateRange === range && (
                      <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="icon-btn"
            aria-label="Refresh dashboard"
            title="Refresh dashboard"
            onClick={onRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={17} strokeWidth={1.9} className={refreshing ? 'spin' : undefined} />
          </button>

          <div className="menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="icon-btn"
              aria-label="Dashboard options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <MoreHorizontal size={19} strokeWidth={1.9} />
            </button>
            {menuOpen && (
              <div className="dropdown-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onReset();
                  }}
                >
                  <Undo2 size={15} strokeWidth={1.9} aria-hidden="true" />
                  Reset dashboard
                </button>
              </div>
            )}
          </div>

          <button type="button" className="btn btn-primary" onClick={onAddWidget}>
            <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
            Add Widget
          </button>
        </div>
      </header>

      <div className="page-toolbar">
        <div className={`search-field${query ? ' has-value' : ''}`}>
          <Search size={16} strokeWidth={2} aria-hidden="true" />
          <input
            ref={searchRef}
            id="widget-search"
            type="text"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search widgets across categories…"
            aria-label="Search widgets across categories"
            autoComplete="off"
            spellCheck="false"
          />
          {query ? (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => {
                onQueryChange('');
                searchRef.current?.focus();
              }}
            >
              <X size={14} strokeWidth={2.2} />
            </button>
          ) : (
            <kbd className="search-shortcut" aria-hidden="true">
              /
            </kbd>
          )}
        </div>

        <p className="result-meta" aria-live="polite">
          {refreshing ? (
            <span className="updating-indicator">
              <RefreshCw size={12} strokeWidth={2} className="spin" aria-hidden="true" />
              Updating…
            </span>
          ) : query ? (
            <>
              <strong>{visibleWidgets}</strong> of {totalWidgets} widgets match
            </>
          ) : (
            <>
              <strong>{totalWidgets}</strong> widgets in {categoryCount} categories
            </>
          )}
        </p>
      </div>
    </>
  );
}
