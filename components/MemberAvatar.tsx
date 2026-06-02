import { getInitial } from "@/utils/format";

export function MemberAvatar({
  name,
  color,
  size = "md"
}: {
  name: string;
  color: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass = size === "lg" ? "h-12 w-12 text-base" : size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ${sizeClass}`}
      style={{ backgroundColor: color }}
      aria-label={name}
      title={name}
    >
      {getInitial(name)}
    </span>
  );
}
