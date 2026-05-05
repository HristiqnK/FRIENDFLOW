export default function TaskItem({ task, canManage, currentUserId, onToggleStatus, onDelete }) {
  const nextStatus = task.status === "pending" ? "in_progress" : task.status === "in_progress" ? "done" : "pending";
  const isAssignee = currentUserId && task.assignedTo === currentUserId;

  return (
    <div className="rounded-lg border border-border bg-surface-alt p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-medium">{task.title}</p>
          <p className="text-sm text-text-secondary">{task.description || "Няма описание"}</p>
          <p className="mt-1 text-xs text-text-secondary">
            Отговорник: {task.assignee?.name || "Няма"} · Статус: {task.status}
          </p>
        </div>
        <div className="flex gap-2">
          {(canManage || isAssignee) ? (
            <button className="rounded-lg border border-border px-3 py-1 text-sm" onClick={() => onToggleStatus(task.id, nextStatus)} type="button">
              Смени статус
            </button>
          ) : null}
          {canManage ? (
            <button className="rounded-lg border border-red-400 px-3 py-1 text-sm text-red-300" onClick={() => onDelete(task.id)} type="button">
              Изтрий
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
