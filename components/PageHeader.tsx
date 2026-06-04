export function PageHeader({
  title,
  description,
  action
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-col items-stretch gap-3 xs:flex-row xs:items-start xs:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-brand-700">같이살림</p>
        <h1 className="mt-1 text-2xl font-bold tracking-normal text-ink">{title}</h1>
        {description ? <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0 self-start">{action}</div> : null}
    </header>
  );
}
