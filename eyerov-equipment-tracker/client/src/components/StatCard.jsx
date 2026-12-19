const buildSmoothPath = (points, width, height) => {
  if (points.length < 2) return { line: '', area: '' };
  const maxVal = Math.max(...points, 1);
  const stepX = width / (points.length - 1);
  const padTop = 5;
  const padBottom = 2;
  const usableHeight = height - padTop - padBottom;

  const coords = points.map((val, idx) => ({
    x: idx * stepX,
    y: height - padBottom - (val / maxVal) * usableHeight,
  }));

  let line = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const midX = ((prev.x + curr.x) / 2).toFixed(1);
    line += ` C ${midX} ${prev.y.toFixed(1)}, ${midX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }

  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  return { line, area };
};

export const StatCard = ({
  id,
  title,
  value,
  subtitle,
  icon: Icon,
  accentClass = 'bg-brand-50 text-brand-600',
  strokeColor = '#3B82F6',
  sparkData = [2, 3, 2, 4, 3, 5, 4, 6],
  active = false,
  onClick,
}) => {
  const Wrapper = onClick ? 'button' : 'div';
  const width = 260;
  const height = 40;
  const gradientId = `spark-grad-${id || title.replace(/\s+/g, '-').toLowerCase()}`;
  const { line, area } = buildSmoothPath(sparkData, width, height);

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border bg-white text-left shadow-card transition-all duration-200 ${
        active
          ? 'border-brand-500 ring-2 ring-brand-500/15 shadow-card-hover'
          : 'border-slate-200/80 hover:border-slate-300 hover:shadow-card-hover'
      } ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between px-5 pt-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-1.5 text-[32px] font-bold leading-none tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
          {subtitle && (
            <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${accentClass}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {/* Subtle sparkline area */}
      <div className="mt-2 h-10 w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#${gradientId})`} />
          <path
            d={line}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </Wrapper>
  );
};
