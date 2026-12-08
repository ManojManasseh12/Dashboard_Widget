# CNAPP Dashboard — Frontend Trainee Assignment

An interactive, JSON-driven cloud security dashboard built with **React 19 + Vite**.

The dashboard is rendered entirely from `public/dashboard.json`. Categories, widget
order, widget type, chart data and copy all come from that file — no widget layout is
hard-coded in the components.

![Dashboard](docs/dashboard.png)

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

```bash
npm run build     # production build
npm run preview   # preview the production build
```

## Assignment requirements

| # | Requirement | Where it is implemented |
| - | ----------- | ----------------------- |
| 1 | JSON contains categories, each with multiple widgets | `public/dashboard.json` defines `categories` (with ordered `widgetIds`) and a `widgets` library. Fetched at startup in `src/App.jsx`. |
| 2 | Add / remove widgets from a section dynamically | The **Add Widget** drawer can add or remove widgets per category. Each card has a cross icon to remove it, with Undo. |
| 3 | Random text for individual widgets | Text widgets use the `text` field. Chart widgets also carry descriptive text used in search and the drawer preview. |
| 4 | `+ Add Widget` lets the user set a widget name and text | Every category has an **Add Widget** tile and the header has a global **Add Widget** button. Both open the drawer, where **Create your own widget** accepts a name + text and adds it to the selected category. |
| 5 | Cross icon removal or uncheck in the category list | Hover/focus a card to use its cross icon (removal is undoable). The drawer's tabbed checklist also removes widgets when unchecked. |
| 6 | Search all widgets | The toolbar search filters widgets across every category by name and text, highlights title matches, shows result counts and an empty state. The drawer also has its own widget search. |

### Extras

- **Reporting window** — a dropdown to switch between Last 24 hours, 2 days, 7 days
  and 30 days.
- **Loading shimmer** — refreshing or changing the reporting window briefly replaces
  every card body with skeleton shimmer plus an “Updating…” status.
- **Notification centre** — the bell opens a panel with sample alerts, unread badges
  and a “Mark all read” action.
- **Profile menu** — the account avatar opens a panel with identity, workspace details
  and account actions.
- **Navigation rail** — sidebar icons scroll to their matching dashboard section,
  focusing the search field for Search, and show a toast for demo-only destinations.
- **Persistence** — dashboard edits are saved to `localStorage`; reload keeps them.
- **Undo** — removing a widget or resetting the dashboard shows an Undo toast.
- **Reset** — the `•••` menu restores the original JSON layout.
- **Responsive** — 3 → 2 → 1 column layouts; the drawer goes full-width on mobile.
- **Accessibility** — keyboard shortcut `/` focuses search, Escape closes the drawer,
  focus is trapped inside the drawer, checkboxes are native inputs, charts have ARIA
  labels, and all icon buttons have labels.
- **Charts without a chart library** — SVG donuts, stacked bars, progress bars and stat
  blocks are small reusable components in `src/components/Charts.jsx`.

## JSON structure

```jsonc
{
  "title": "CNAPP Dashboard",
  "subtitle": "…",
  "categories": [
    {
      "id": "cspm",
      "name": "CSPM Executive Dashboard",
      "shortName": "CSPM",
      "accent": "#4f6bf5",
      "widgetIds": ["cloud-accounts", "cloud-risk"]
    }
  ],
  "widgets": [
    {
      "id": "cloud-accounts",
      "category": "cspm",
      "name": "Cloud Accounts",
      "text": "2 of 4 cloud accounts are connected…",
      "variant": "donut",
      "chart": {
        "centerValue": "2",
        "centerLabel": "Total",
        "segments": [
          { "label": "Connected", "value": 2, "color": "#4f6bf5" }
        ]
      }
    }
  ]
}
```

Supported widget variants: `donut`, `bars`, `progress`, `stat`, `empty`, and `text`
(the fallback). `category` tags which drawer tab a widget belongs to. `widgetIds` in a
category controls which widgets are visible and in what order.

To change the default dashboard, edit `public/dashboard.json`. If the browser already
has edits saved, use **••• → Reset dashboard** to reload the updated file.

## Project structure

```
public/
  dashboard.json        Source of truth for the default dashboard
  favicon.svg
src/
  App.jsx               State, JSON loading, search, add/remove/reset logic
  styles.css            Design tokens, layout, components, responsive styles
  components/
    Sidebar.jsx         Icon navigation rail with section shortcuts
    Topbar.jsx          Breadcrumb, notifications panel and profile menu
    PageHeader.jsx      Title, date-range dropdown, toolbar search, reset menu
    CategorySection.jsx Category header + widget grid + add tile
    WidgetCard.jsx      Widget shell, cross icon, text highlighting
    Charts.jsx          Donut, bars, progress, stat and empty chart renderers
    AddWidgetDrawer.jsx Tabbed drawer, custom widget form, checklist
    Toast.jsx           Undo/dismiss notifications
  utils/
    storage.js          localStorage persistence
    widgets.js          Search, id generation, formatting helpers
```

State is intentionally kept in `App.jsx` (no state library needed at this size).
Edits flow down through props and back up through callbacks; the JSON schema makes it
easy to add categories or preset widgets without touching React code.
