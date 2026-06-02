import { BottomNavigation } from "@/components/BottomNavigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-3xl">
      <main className="px-4 pb-[calc(env(safe-area-inset-bottom)+7rem)] pt-5 sm:px-6">{children}</main>
      <BottomNavigation />
    </div>
  );
}
