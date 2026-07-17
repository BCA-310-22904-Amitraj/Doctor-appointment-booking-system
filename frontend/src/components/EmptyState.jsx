export default function EmptyState({ title = 'Nothing here yet', message, icon: Icon, action }) {
  return (
    <div className="card p-10 text-center">
      {Icon && <Icon className="mx-auto mb-3 text-slate-400" size={36} />}
      <div className="font-semibold">{title}</div>
      {message && <div className="text-sm text-slate-500 mt-1">{message}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
