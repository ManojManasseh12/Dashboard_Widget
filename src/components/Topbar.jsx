import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Cloud,
  Clock,
  LifeBuoy,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  User,
} from 'lucide-react';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'critical-image',
    icon: ShieldAlert,
    tone: 'danger',
    title: 'Critical vulnerability detected',
    text: 'payments-api:2.14 has 3 critical CVEs that need review.',
    time: '12 min ago',
    read: false,
  },
  {
    id: 'account-connected',
    icon: Cloud,
    tone: 'success',
    title: 'Cloud account connected',
    text: 'AWS production finished onboarding and is now being scanned.',
    time: '1 hr ago',
    read: false,
  },
  {
    id: 'sla-risk',
    icon: Clock,
    tone: 'warning',
    title: 'SLA breach risk',
    text: 'Ticket SEC-482 is two hours away from breaching its SLA.',
    time: '3 hrs ago',
    read: true,
  },
];

export default function Topbar({ title = 'CNAPP Dashboard', onAction }) {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const popoversRef = useRef(null);

  const unreadCount = notifications.filter((notification) => !notification.read).length;

  useEffect(() => {
    if (!notificationsOpen && !profileOpen) return undefined;

    const closePopovers = () => {
      setNotificationsOpen(false);
      setProfileOpen(false);
    };

    const handlePointerDown = (event) => {
      if (popoversRef.current && !popoversRef.current.contains(event.target)) {
        closePopovers();
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closePopovers();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [notificationsOpen, profileOpen]);

  const markAllRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, read: true })),
    );
  };

  const markRead = (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  };

  const handleProfileAction = (label) => {
    setProfileOpen(false);
    onAction?.(label);
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="topbar-brand" aria-hidden="true">
          <ShieldCheck size={18} strokeWidth={2.2} />
        </span>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <span className="crumb">Home</span>
          <ChevronRight size={13} className="crumb-separator" aria-hidden="true" />
          <span className="crumb crumb-current" aria-current="page">
            {title}
          </span>
        </nav>
      </div>

      <div className="topbar-right" ref={popoversRef}>
        <span className="status-pill">
          <span className="status-dot" aria-hidden="true" />
          Live
        </span>

        <div className="topbar-popover">
          <button
            type="button"
            className={`icon-btn${unreadCount ? ' has-indicator' : ''}`}
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
            aria-haspopup="dialog"
            aria-expanded={notificationsOpen}
            onClick={() => {
              setNotificationsOpen((open) => !open);
              setProfileOpen(false);
            }}
          >
            <Bell size={18} strokeWidth={1.9} />
            {unreadCount > 0 && <span className="notification-dot" aria-hidden="true" />}
          </button>

          {notificationsOpen && (
            <div
              className="topbar-panel notifications-panel"
              role="dialog"
              aria-label="Notifications"
            >
              <div className="panel-head">
                <div>
                  <h3>Notifications</h3>
                  <p>
                    {unreadCount
                      ? `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}`
                      : 'You’re all caught up'}
                  </p>
                </div>
                <button
                  type="button"
                  className="panel-link"
                  onClick={markAllRead}
                  disabled={unreadCount === 0}
                >
                  <CheckCheck size={13} strokeWidth={2.1} aria-hidden="true" />
                  Mark all read
                </button>
              </div>

              <ul className="notification-list">
                {notifications.map((notification) => {
                  const Icon = notification.icon;

                  return (
                    <li key={notification.id}>
                      <button
                        type="button"
                        className={`notification-item${
                          notification.read ? ' is-read' : ''
                        }`}
                        onClick={() => markRead(notification.id)}
                      >
                        <span
                          className={`notification-icon is-${notification.tone}`}
                          aria-hidden="true"
                        >
                          <Icon size={15} strokeWidth={1.9} />
                        </span>
                        <span className="notification-copy">
                          <span className="notification-title">
                            {notification.title}
                            {!notification.read && (
                              <span className="notification-unread" aria-hidden="true" />
                            )}
                          </span>
                          <span className="notification-text">{notification.text}</span>
                          <span className="notification-time">{notification.time}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                className="panel-footer-link"
                onClick={() => {
                  setNotificationsOpen(false);
                  onAction?.('Notifications centre');
                }}
              >
                View all notifications
              </button>
            </div>
          )}
        </div>

        <span className="topbar-divider" aria-hidden="true" />

        <div className="topbar-popover">
          <button
            type="button"
            className="profile-button"
            aria-haspopup="dialog"
            aria-expanded={profileOpen}
            aria-label="Account menu"
            onClick={() => {
              setProfileOpen((open) => !open);
              setNotificationsOpen(false);
            }}
          >
            <span className="avatar" aria-hidden="true">
              M
            </span>
            <span className="profile-copy">
              <strong>Manoj</strong>
              <small>Security admin</small>
            </span>
            <ChevronDown size={15} className="profile-chevron" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div className="topbar-panel profile-panel" role="dialog" aria-label="Account menu">
              <div className="profile-panel-head">
                <span className="avatar avatar-lg" aria-hidden="true">
                  M
                </span>
                <div className="profile-panel-identity">
                  <strong>Manoj</strong>
                  <span>manoj@sentinelcloud.io</span>
                </div>
                <span className="profile-role-chip">Admin</span>
              </div>

              <div className="profile-panel-meta">
                <span>
                  <ShieldCheck size={12} strokeWidth={2} aria-hidden="true" />
                  Security admin
                </span>
                <span>Sentinel Cloud workspace</span>
              </div>

              <div className="panel-menu">
                <button
                  type="button"
                  className="panel-menu-item"
                  onClick={() => handleProfileAction('Profile settings')}
                >
                  <User size={14} strokeWidth={1.9} aria-hidden="true" />
                  Profile settings
                </button>
                <button
                  type="button"
                  className="panel-menu-item"
                  onClick={() => handleProfileAction('Preferences')}
                >
                  <SlidersHorizontal size={14} strokeWidth={1.9} aria-hidden="true" />
                  Preferences
                </button>
                <button
                  type="button"
                  className="panel-menu-item"
                  onClick={() => handleProfileAction('Help & support')}
                >
                  <LifeBuoy size={14} strokeWidth={1.9} aria-hidden="true" />
                  Help &amp; support
                </button>
                <div className="panel-separator" aria-hidden="true" />
                <button
                  type="button"
                  className="panel-menu-item is-danger"
                  onClick={() => handleProfileAction('Sign out')}
                >
                  <LogOut size={14} strokeWidth={1.9} aria-hidden="true" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
