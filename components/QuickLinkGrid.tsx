import Link from "next/link";
import { secondaryNavItems } from "@/lib/navigation";

export function QuickLinkGrid() {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {secondaryNavItems.map((item) => {
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-24 flex-col justify-between rounded-lg border border-slate-200 bg-white p-3 text-sm font-bold text-slate-800 shadow-soft active:bg-slate-50"
          >
            <Icon aria-hidden="true" className="h-5 w-5 text-brand-700" />
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
