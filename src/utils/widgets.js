export function createWidgetId() {
  const random = Math.random().toString(36).slice(2, 8);
  return `custom-${Date.now().toString(36)}-${random}`;
}

export function matchesQuery(widget, normalizedQuery) {
  if (!normalizedQuery) return true;

  const haystack = [widget.name, widget.text, widget.category]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return haystack.includes(normalizedQuery);
}

export function getWidgetMap(widgets) {
  return new Map(widgets.map((widget) => [widget.id, widget]));
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0);
}
