import { cn } from "../../utils/cn";

export default function Input({
  label,
  error,
  type = "text",
  className,
  inputClassName,
  ...props
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label ? (
        <label className="text-sm font-medium text-text-secondary">{label}</label>
      ) : null}
      <input
        type={type}
        className={cn(
          "rounded-lg border border-border bg-surface-alt px-3 py-2 text-sm text-text placeholder:text-text-secondary/50 outline-none transition-colors",
          "focus:border-primary focus:ring-1 focus:ring-primary/30",
          error && "border-red-500/50 focus:border-red-500 focus:ring-red-500/30",
          inputClassName
        )}
        {...props}
      />
      {error ? (
        <span className="text-xs text-red-400">{error}</span>
      ) : null}
    </div>
  );
}
