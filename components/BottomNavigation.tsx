"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { primaryNavItems } from "@/lib/navigation";

export function BottomNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white px-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-2 shadow-[0_-10px_24px_rgba(23,32,51,0.08)]"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-5 gap-1">
        {primaryNavItems.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-12 flex-col items-center justify-center rounded-md px-1 text-[11px] font-semibold ${
                isActive ? "bg-brand-50 text-brand-700" : "text-slate-500 active:bg-slate-100"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon aria-hidden="true" className="mb-1 h-5 w-5" strokeWidth={2.2} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
