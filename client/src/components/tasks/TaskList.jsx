import TaskItem from "./TaskItem";

export default function TaskList({ tasks, canManage, currentUserId, onToggleStatus, onDelete }) {
  if (!tasks.length) {
    return <p className="text-text-secondary">Все още няма задачи.</p>;
  }

  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          canManage={canManage}
          currentUserId={currentUserId}
          onToggleStatus={onToggleStatus}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
