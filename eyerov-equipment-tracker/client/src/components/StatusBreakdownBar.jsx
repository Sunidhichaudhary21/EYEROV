export const StatusBreakdownBar = ({ stats, activeStatus, onSelectStatus }) => {
  const { total = 0, available = 0, inUse = 0, maintenance = 0 } = stats;

  const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

  const segments = [
    {
      status: 'Available',
      label: 'Available',
      count: available,
      percent: pct(available),
      barClass: 'bg-emerald-500 hover:bg-emerald-600',
      dotClass: 'bg-emerald-500',
      activeRing: 'ring-2 ring-emerald-500/30 bg-emerald-50 text-emerald-700',
    },
    {
      status: 'In Use',
      label: 'In Use',
      count: inUse,
      percent: pct(inUse),
      barClass: 'bg-blue-500 hover:bg-blue-600',
      dotClass: 'bg-blue-500',
      activeRing: 'ring-2 ring-blue-500/30 bg-blue-50 text-blue-700',
    },
    {
      status: 'Maintenance',
      label: 'Maintenance',
      count: maintenance,
      percent: pct(maintenance),
      barClass: 'bg-amber-500 hover:bg-amber-600',
      dotClass: 'bg-amber-500',
      activeRing: 'ring-2 ring-amber-500/30 bg-amber-50 text-amber-700',
    },
  ];

  const handleToggle = (status) => {
    if (!onSelectStatus) return;
    onSelectStatus(activeStatus === status ? 'All' : status);
  };

  return (
    <div className="mb-6 rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-card">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Fleet Status Distribution
          </h2>
          <span className="text-xs text-slate-400">
            ({total} {total === 1 ? 'unit' : 'units'} total)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {segments.map((seg) => {
            const isSelected = activeStatus === seg.status;
            return (
              <button
                key={seg.status}
                type="button"
                onClick={() => handleToggle(seg.status)}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  isSelected
                    ? seg.activeRing
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
                title={`Filter by ${seg.label}`}
              >
                <span className={`h-2 w-2 rounded-full ${seg.dotClass}`} />
                <span>{seg.label}</span>
                <span className="font-semibold tabular-nums text-slate-900">
                  {seg.percent}%
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Segmented bar */}
      <div
        className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label={`Available ${pct(available)}%, In Use ${pct(inUse)}%, Maintenance ${pct(maintenance)}%`}
      >
        {total === 0 ? (
          <div className="h-full w-full bg-slate-200/70" />
        ) : (
          segments.map((seg) =>
            seg.count > 0 ? (
              <button
                key={seg.status}
                type="button"
                onClick={() => handleToggle(seg.status)}
                style={{ width: `${(seg.count / total) * 100}%` }}
                title={`${seg.label}: ${seg.count} (${seg.percent}%)`}
                aria-label={`${seg.label}: ${seg.count} units (${seg.percent}%)`}
                className={`h-full transition-all duration-500 ease-out first:rounded-l-full last:rounded-r-full ${seg.barClass}`}
              />
            ) : null
          )
        )}
      </div>
    </div>
  );
};
