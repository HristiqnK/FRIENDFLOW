import { cn } from "../../utils/cn";

export default function Card({ children, className, hover, ...props }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface p-5",
        hover && "transition-colors hover:border-primary/40 hover:bg-surface-alt",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
