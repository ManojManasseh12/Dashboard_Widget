import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CircleAlert, Plus, SearchX } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import PageHeader from './components/PageHeader';
import CategorySection from './components/CategorySection';
import AddWidgetDrawer from './components/AddWidgetDrawer';
import Toast from './components/Toast';
import {
  clearDashboard,
  loadDashboard,
  saveDashboard,
} from './utils/storage';
import { getWidgetMap, matchesQuery } from './utils/widgets';

const DATA_URL = `${import.meta.env.BASE_URL}dashboard.json`;

function DashboardSkeleton() {
  return (
    <div className="skeleton-page" aria-hidden="true">
      <div className="skeleton-heading">
        <div className="skeleton skeleton-pill" />
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-line" />
      </div>
      <div className="skeleton-toolbar">
        <div className="skeleton skeleton-search" />
        <div className="skeleton skeleton-meta" />
      </div>
      {[0, 1, 2].map((section) => (
        <div className="skeleton-section" key={section}>
          <div className="skeleton skeleton-section-title" />
          <div className="skeleton-grid">
            {[0, 1, 2].map((card) => (
              <div className="skeleton skeleton-card" key={card} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [dashboard, setDashboard] = useState(null);
  const [status, setStatus] = useState('loading');
  const [query, setQuery] = useState('');
  const [dateRange, setDateRange] = useState('Last 2 days');
  const [drawerCategoryId, setDrawerCategoryId] = useState(null);
  const [toast, setToast] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  const initialDashboardRef = useRef(null);
  const toastTimerRef = useRef(null);
  const refreshTimerRef = useRef(null);

  const loadData = useCallback(async () => {
    const stored = loadDashboard();

    if (stored) {
      setDashboard(stored);
      setStatus('ready');
    } else {
      setDashboard(null);
      setStatus('loading');
    }

    try {
      const response = await fetch(DATA_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
      const json = await response.json();

      initialDashboardRef.current = json;

      if (!stored) {
        setDashboard(json);
        setStatus('ready');
      }
    } catch {
      if (!stored) {
        setDashboard(null);
        setStatus('error');
      }
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, reloadToken]);

  useEffect(() => {
    if (dashboard && status === 'ready') {
      saveDashboard(dashboard);
    }
  }, [dashboard, status]);

  useEffect(
    () => () => {
      window.clearTimeout(toastTimerRef.current);
      window.clearTimeout(refreshTimerRef.current);
    },
    [],
  );

  const showToast = useCallback((message, action = null) => {
    window.clearTimeout(toastTimerRef.current);
    setToast({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      message,
      action,
    });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 6500);
  }, []);

  const dismissToast = useCallback(() => {
    window.clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const handleToastAction = useCallback(() => {
    if (!toast?.action) return;
    const action = toast.action;
    dismissToast();
    action.onClick();
  }, [dismissToast, toast]);

  const closeDrawer = useCallback(() => setDrawerCategoryId(null), []);

  const widgetMap = useMemo(
    () => getWidgetMap(dashboard?.widgets ?? []),
    [dashboard],
  );

  const normalizedQuery = query.trim().toLowerCase();

  const prepared = useMemo(() => {
    if (!dashboard) {
      return { categories: [], totalWidgets: 0, visibleWidgets: 0 };
    }

    let totalWidgets = 0;
    let visibleWidgets = 0;

    const categories = dashboard.categories.map((category) => {
      const widgets = category.widgetIds
        .map((id) => widgetMap.get(id))
        .filter(Boolean);
      const matched = widgets.filter((widget) => matchesQuery(widget, normalizedQuery));

      totalWidgets += widgets.length;
      visibleWidgets += matched.length;

      return { ...category, widgets, visibleWidgets: matched };
    });

    return {
      categories: normalizedQuery
        ? categories.filter((category) => category.visibleWidgets.length > 0)
        : categories,
      totalWidgets,
      visibleWidgets,
    };
  }, [dashboard, normalizedQuery, widgetMap]);

  const handleRemoveWidget = (categoryId, widgetId) => {
    const category = dashboard?.categories.find((item) => item.id === categoryId);
    const index = category?.widgetIds.indexOf(widgetId) ?? -1;
    if (!category || index === -1) return;

    const removedWidget = widgetMap.get(widgetId);

    setDashboard((current) => ({
      ...current,
      categories: current.categories.map((item) =>
        item.id === categoryId
          ? { ...item, widgetIds: item.widgetIds.filter((id) => id !== widgetId) }
          : item,
      ),
    }));

    showToast(`“${removedWidget?.name ?? 'Widget'}” removed`, {
      label: 'Undo',
      onClick: () => {
        setDashboard((current) => ({
          ...current,
          categories: current.categories.map((item) => {
            if (item.id !== categoryId || item.widgetIds.includes(widgetId)) return item;

            const nextIds = [...item.widgetIds];
            nextIds.splice(Math.min(index, nextIds.length), 0, widgetId);
            return { ...item, widgetIds: nextIds };
          }),
        }));
      },
    });
  };

  const handleApplyWidgets = useCallback(
    ({ widgets, categories, addedCount, removedCount }) => {
      setDashboard((current) => ({ ...current, widgets, categories }));
      setDrawerCategoryId(null);

      if (!addedCount && !removedCount) return;

      const parts = [];
      if (addedCount) {
        parts.push(`${addedCount} widget${addedCount === 1 ? '' : 's'} added`);
      }
      if (removedCount) {
        parts.push(`${removedCount} removed`);
      }

      showToast(`Dashboard updated · ${parts.join(' · ')}`);
    },
    [showToast],
  );

  const runDashboardUpdate = useCallback(
    (message) => {
      window.clearTimeout(refreshTimerRef.current);
      setRefreshing(true);
      refreshTimerRef.current = window.setTimeout(() => {
        setRefreshing(false);
        showToast(message);
      }, 1400);
    },
    [showToast],
  );

  const handleRefresh = () => {
    runDashboardUpdate('Dashboard refreshed — all data is up to date.');
  };

  const handleDateRangeChange = (range) => {
    setDateRange(range);
    runDashboardUpdate(`Reporting window set to ${range.toLowerCase()}.`);
  };

  const handleReset = () => {
    if (!initialDashboardRef.current || !dashboard) return;

    const previousDashboard = dashboard;
    const freshDashboard = structuredClone(initialDashboardRef.current);

    setDashboard(freshDashboard);
    clearDashboard();
    setQuery('');
    showToast('Dashboard reset to its default layout', {
      label: 'Undo',
      onClick: () => setDashboard(previousDashboard),
    });
  };

  const openDrawer = (categoryId = null) => {
    if (!dashboard) return;
    setDrawerCategoryId(
      categoryId ?? dashboard.categories[0]?.id ?? '__empty__',
    );
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Sidebar
        onAction={(label) =>
          showToast(
            label === 'Account'
              ? 'Use the profile menu in the top-right corner.'
              : `“${label}” is not available in this demo.`,
          )
        }
      />

      <div className="app-frame">
        <Topbar
          title={dashboard?.title ?? 'CNAPP Dashboard'}
          onAction={(label) =>
            showToast(`“${label}” is not available in this demo.`)
          }
        />

        <main id="main-content" className="page">
          {status === 'loading' && <DashboardSkeleton />}

          {status === 'error' && (
            <div className="empty-state">
              <span className="empty-state-icon is-error" aria-hidden="true">
                <CircleAlert size={22} strokeWidth={1.9} />
              </span>
              <h2>We couldn’t load the dashboard</h2>
              <p>
                The dashboard JSON could not be fetched. Check your connection and
                try again.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setReloadToken((token) => token + 1)}
              >
                Try again
              </button>
            </div>
          )}

          {status === 'ready' && dashboard && (
            <>
              <PageHeader
                title={dashboard.title}
                subtitle={dashboard.subtitle}
                query={query}
                onQueryChange={setQuery}
                dateRange={dateRange}
                onDateRangeChange={handleDateRangeChange}
                totalWidgets={prepared.totalWidgets}
                visibleWidgets={prepared.visibleWidgets}
                categoryCount={dashboard.categories.length}
                onAddWidget={() => openDrawer()}
                onRefresh={handleRefresh}
                refreshing={refreshing}
                onReset={handleReset}
              />

              <div className="sections" aria-busy={refreshing}>
                {prepared.categories.map((category) => (
                  <CategorySection
                    key={category.id}
                    category={category}
                    query={query}
                    searchActive={Boolean(normalizedQuery)}
                    loading={refreshing}
                    onAddWidget={openDrawer}
                    onRemoveWidget={handleRemoveWidget}
                  />
                ))}
              </div>

              {normalizedQuery && prepared.categories.length === 0 && (
                <div className="empty-state">
                  <span className="empty-state-icon" aria-hidden="true">
                    <SearchX size={22} strokeWidth={1.9} />
                  </span>
                  <h2>No widgets found</h2>
                  <p>
                    No widgets match “{query.trim()}”. Try a different keyword or
                    clear the search.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQuery('')}
                  >
                    Clear search
                  </button>
                </div>
              )}

              {!normalizedQuery && prepared.totalWidgets === 0 && (
                <div className="empty-state">
                  <span className="empty-state-icon" aria-hidden="true">
                    <Plus size={22} strokeWidth={2} />
                  </span>
                  <h2>Your dashboard is empty</h2>
                  <p>Add your first widget to start building this dashboard.</p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => openDrawer()}
                  >
                    Add Widget
                  </button>
                </div>
              )}

              <footer className="page-footer">
                <span>JSON-driven dashboard · edits are saved in this browser</span>
                <span className="page-footer-sep" aria-hidden="true">
                  ·
                </span>
                <span>Data source: dashboard.json</span>
              </footer>
            </>
          )}
        </main>
      </div>

      {drawerCategoryId !== null && dashboard && (
        <AddWidgetDrawer
          dashboard={dashboard}
          initialCategoryId={drawerCategoryId}
          onClose={closeDrawer}
          onApply={handleApplyWidgets}
        />
      )}

      <Toast
        toast={toast}
        onAction={handleToastAction}
        onClose={dismissToast}
      />
    </div>
  );
}
