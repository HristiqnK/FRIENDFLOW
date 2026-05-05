import { useEffect, useRef } from "react";
import { cn } from "../../utils/cn";

export default function Dropdown({ items, isOpen, onClose, align = "right", className }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        onClose();
      }
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={ref}
      className={cn(
        "absolute z-50 mt-2 min-w-[200px] rounded-xl border border-border bg-surface p-1.5 shadow-[0_4px_24px_rgba(0,0,0,0.5)]",
        align === "right" ? "right-0" : "left-0",
        className
      )}
    >
      {items.map((item, index) => (
        <button
          key={index}
          type="button"
          onClick={(e) => {
            item.onClick?.(e);
            if (!item.stayOpen) onClose();
          }}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-surface-alt hover:text-text",
            item.danger && "text-red-400 hover:bg-red-400/10 hover:text-red-300",
            item.divider && "border-t border-border mt-1 pt-1"
          )}
        >
          {item.icon && <span className="shrink-0">{item.icon}</span>}
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}
