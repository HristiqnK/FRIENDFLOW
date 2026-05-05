import { getInitials } from "../../utils/getInitials";
import { cn } from "../../utils/cn";

const sizeMap = {
  xs: "w-6 h-6 text-xs",
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-14 h-14 text-base",
  xl: "w-20 h-20 text-lg",
};

export default function Avatar({ src, name, size = "md", className, ring }) {
  const sizeClasses = sizeMap[size] || sizeMap.md;

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full bg-surface-alt text-text-secondary overflow-hidden",
        sizeClasses,
        ring && "ring-2 ring-primary",
        className
      )}
    >
      {src ? (
        <img src={src} alt={name || "avatar"} className="w-full h-full object-cover" />
      ) : (
        <span className="font-medium">{getInitials(name || "?")}</span>
      )}
    </div>
  );
}
