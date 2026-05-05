export default function Modal({ isOpen, title, children, onClose, actions }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-5 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
        {title ? <h3 className="text-lg font-semibold">{title}</h3> : null}
        <div className="mt-3">{children}</div>
        <div className="mt-5 flex justify-end gap-2">
          {actions}
          <button className="rounded-lg border border-border px-4 py-2" onClick={onClose} type="button">
            Затвори
          </button>
        </div>
      </div>
    </div>
  );
}
