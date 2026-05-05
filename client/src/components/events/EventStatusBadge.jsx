const labelMap = {
  draft: { text: "Чернова", className: "bg-slate-500/20 text-slate-200" },
  active: { text: "Активна", className: "bg-emerald-500/20 text-emerald-200" },
  completed: { text: "Завършена", className: "bg-blue-500/20 text-blue-200" },
  cancelled: { text: "Отменена", className: "bg-rose-500/20 text-rose-200" },
};

export default function EventStatusBadge({ status }) {
  const badge = labelMap[status] || labelMap.draft;
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}>
      {badge.text}
    </span>
  );
}
