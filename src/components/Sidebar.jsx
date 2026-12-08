import { useState } from 'react';
import {
  Boxes,
  Cloud,
  FileText,
  LayoutDashboard,
  LifeBuoy,
  Radar,
  Search,
  Settings,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'inventory', label: 'Inventory', icon: Boxes, target: 'section-registry' },
  { id: 'clouds', label: 'Cloud accounts', icon: Cloud, target: 'section-cspm' },
  {
    id: 'threats',
    label: 'Threat intelligence',
    icon: ShieldAlert,
    target: 'section-cwpp',
  },
  { id: 'exposure', label: 'Exposure', icon: Radar, target: 'section-registry' },
  { id: 'reports', label: 'Reports', icon: FileText, target: 'section-ticket' },
];

export default function Sidebar({ onAction }) {
  const [activeId, setActiveId] = useState('overview');

  const handleNavigate = (item) => {
    setActiveId(item.id);

    if (item.id === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (item.id === 'search') {
      document.getElementById('widget-search')?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const target = item.target ? document.getElementById(item.target) : null;
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    onAction?.(item.label);
  };

  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="brand" title="Sentinel Cloud">
        <span className="brand-mark">
          <ShieldCheck size={21} strokeWidth={2.2} />
        </span>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeId;

          return (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link${active ? ' is-active' : ''}`}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              data-tooltip={item.label}
              onClick={() => handleNavigate(item)}
            >
              <Icon size={19} strokeWidth={1.9} />
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          className="sidebar-link"
          aria-label="Help centre"
          data-tooltip="Help centre"
          onClick={() => onAction?.('Help centre')}
        >
          <LifeBuoy size={19} strokeWidth={1.9} />
        </button>
        <button
          type="button"
          className="sidebar-link"
          aria-label="Settings"
          data-tooltip="Settings"
          onClick={() => onAction?.('Settings')}
        >
          <Settings size={19} strokeWidth={1.9} />
        </button>
        <button
          type="button"
          className="sidebar-avatar"
          aria-label="Signed in as Manoj, security admin"
          title="Manoj · Security admin"
          onClick={() => onAction?.('Account')}
        >
          M
        </button>
      </div>
    </aside>
  );
}
