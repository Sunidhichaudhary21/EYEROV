export const FleetDonutCard = ({ stats, activeStatus, onSelectStatus }) => {
  const { total = 0, available = 0, inUse = 0, maintenance = 0 } = stats;

  const size = 148;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const pct = (count) => (total > 0 ? ((count / total) * 100).toFixed(1) : '0.0');

  const rawSegments = [
    {
      status: 'Available',
      label: 'Available',
      count: available,
      color: '#10B981',
      dotClass: 'bg-emerald-500',
    },
    {
      status: 'In Use',
      label: 'In Use',
      count: inUse,
      color: '#1A58C9',
      dotClass: 'bg-[#1A58C9]',
    },
    {
      status: 'Maintenance',
      label: 'Maintenance',
      count: maintenance,
      color: '#F59E0B',
      dotClass: 'bg-amber-500',
    },
  ];

  // Build SVG dasharray offsets sequentially
  let accumulatedOffset = 0;
  const arcs = rawSegments.map((seg) => {
    const fraction = total > 0 ? seg.count / total : 0;
    const dashLength = fraction * circumference;
    const offset = -accumulatedOffset;
    accumulatedOffset += dashLength;
    return { ...seg, dashLength, offset };
  });

  const handleToggle = (status) => {
    if (!onSelectStatus) return;
    onSelectStatus(activeStatus === status ? 'All' : status);
  };

  return (
    <div className="flex flex-col rounded-2xl border border-blue-100/80 bg-white/95 p-5 shadow-card backdrop-blur-sm">
      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        Fleet Status Distribution
      </h2>

      <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-6 sm:flex-row">
        {/* SVG Donut */}
        <div className="relative h-[148px] w-[148px] shrink-0">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90"
            role="img"
            aria-label={`Available ${available}, In Use ${inUse}, Maintenance ${maintenance}`}
          >
            {/* Track circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth={strokeWidth}
            />

            {total > 0 &&
              arcs.map((arc) =>
                arc.count > 0 ? (
                  <circle
                    key={arc.status}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${arc.dashLength} ${circumference}`}
                    strokeDashoffset={arc.offset}
                    onClick={() => handleToggle(arc.status)}
                    className="cursor-pointer transition-all duration-500 ease-out hover:opacity-85"
                  />
                ) : null
              )}
          </svg>

          {/* Center label */}
          <button
            type="button"
            onClick={() => onSelectStatus?.('All')}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-full text-center transition hover:scale-[1.03]"
            title="Show all equipment"
          >
            <span className="text-2xl font-bold leading-none text-slate-900 tabular-nums">
              {total}
            </span>
            <span className="mt-1 text-[11px] font-medium text-slate-400">
              Total
            </span>
          </button>
        </div>

        {/* Interactive Legend */}
        <div className="w-full min-w-[140px] space-y-2.5 sm:w-auto sm:flex-1">
          {rawSegments.map((seg) => {
            const isActive = activeStatus === seg.status;
            return (
              <button
                key={seg.status}
                type="button"
                onClick={() => handleToggle(seg.status)}
                className={`flex w-full items-center justify-between gap-4 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                  isActive
                    ? 'bg-slate-100 ring-1 ring-slate-200'
                    : 'hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span className={`h-2.5 w-2.5 rounded-full ${seg.dotClass}`} />
                  {seg.label}
                </span>
                <span className="whitespace-nowrap tabular-nums">
                  <span className="font-bold text-slate-900">{seg.count}</span>{' '}
                  <span className="text-slate-400">({pct(seg.count)}%)</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
