import { useState } from "react";
import PageWrapper from "../components/layout/PageWrapper";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import useNotifications from "../hooks/useNotifications";

const typeIcons = {
  new_poll: (
    <svg className="h-5 w-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  ),
  new_task: (
    <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  event_invite: (
    <svg className="h-5 w-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  friend_request: (
    <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0 0h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
    </svg>
  ),
  new_section: (
    <svg className="h-5 w-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
  ),
  new_event: (
    <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
};

const typeLabels = {
  new_poll: "Нова анкета",
  new_task: "Нова задача",
  event_invite: "Покана за среща",
  friend_request: "Покана за приятелство",
  new_section: "Нова секция",
  new_event: "Нова среща",
};

export default function NotificationsPage() {
  const { notifications, unreadCount, isLoading, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const [filter, setFilter] = useState("all");

  const filtered = filter === "unread" ? notifications.filter((n) => !n.isRead) : notifications;

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Току-що";
    if (minutes < 60) return `преди ${minutes} мин.`;
    if (hours < 24) return `преди ${hours} ч.`;
    return `преди ${days} д.`;
  };

  return (
    <PageWrapper>
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            Известия
            {unreadCount > 0 && (
              <span className="ml-2 inline-flex items-center justify-center rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </h1>
          {unreadCount > 0 && (
            <Button onClick={markAllAsRead} variant="secondary" size="sm">
              Маркирай всички като прочетени
            </Button>
          )}
        </div>

        <div className="mb-4 flex gap-2">
          <button
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${filter === "all" ? "bg-primary text-white" : "border border-border text-text-secondary"}`}
            onClick={() => setFilter("all")}
          >
            Всички
          </button>
          <button
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${filter === "unread" ? "bg-primary text-white" : "border border-border text-text-secondary"}`}
            onClick={() => setFilter("unread")}
          >
            Непрочетени
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-surface-alt" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-24 rounded bg-surface-alt" />
                    <div className="h-3 w-48 rounded bg-surface-alt" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <p className="text-center text-text-secondary">
              {filter === "unread" ? "Нямаш непрочетени известия." : "Нямаш известия."}
            </p>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${
                  notif.isRead
                    ? "border-border bg-surface"
                    : "border-primary/30 bg-primary/5"
                }`}
              >
                <div className="shrink-0">{typeIcons[notif.type] || typeIcons.new_event}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{notif.title}</p>
                    {!notif.isRead && (
                      <span className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-text-secondary">{notif.message}</p>
                  <p className="mt-1 text-xs text-text-secondary/60">{formatTime(notif.createdAt)}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {notif.link && !notif.isRead && (
                    <a
                      href={notif.link}
                      onClick={(e) => {
                        e.preventDefault();
                        markAsRead(notif.id);
                        window.location.href = notif.link;
                      }}
                      className="rounded-lg px-2 py-1 text-xs text-primary hover:bg-primary/10"
                    >
                      Отвори
                    </a>
                  )}
                  <button
                    onClick={() => deleteNotification(notif.id)}
                    className="rounded-lg px-2 py-1 text-xs text-text-secondary hover:bg-surface-alt hover:text-text"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
