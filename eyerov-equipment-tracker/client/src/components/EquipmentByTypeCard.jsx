import { useMemo } from 'react';
import { Layers } from 'lucide-react';

export const EquipmentByTypeCard = ({
  equipment = [],
  activeType = 'All',
  onSelectType,
}) => {
  const { rows, maxCount } = useMemo(() => {
    const counts = new Map();
    equipment.forEach((item) => {
      const key = item.type?.trim() || 'Other';
      counts.set(key, (counts.get(key) || 0) + 1);
    });

    const sorted = Array.from(counts.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type));

    let finalRows = sorted;
    if (sorted.length > 6) {
      const topFive = sorted.slice(0, 5);
      const otherCount = sorted.slice(5).reduce((sum, r) => sum + r.count, 0);
      finalRows = [...topFive, { type: 'Other', count: otherCount, isAggregate: true }];
    }

    const peak = Math.max(...finalRows.map((r) => r.count), 1);
    return { rows: finalRows, maxCount: peak };
  }, [equipment]);

  const handleToggle = (row) => {
    if (!onSelectType || row.isAggregate) return;
    onSelectType(activeType === row.type ? 'All' : row.type);
  };

  return (
    <div className="flex flex-col rounded-2xl border border-blue-100/80 bg-white/95 p-5 shadow-card backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Equipment by Type
        </h2>
        <span className="rounded-lg border border-blue-100 bg-[#F5F8FE] px-2 py-0.5 text-[11px] font-medium text-[#1146A6]">
          {equipment.length} total
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <Layers className="h-7 w-7 text-slate-300" />
          <p className="mt-2 text-xs text-slate-400">
            Add equipment to see type distribution.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex-1 space-y-3">
          {rows.map((row) => {
            const widthPct = Math.max((row.count / maxCount) * 100, 6);
            const isSelected = activeType === row.type;

            return (
              <button
                key={row.type}
                type="button"
                disabled={row.isAggregate}
                onClick={() => handleToggle(row)}
                className={`group flex w-full items-center gap-3 rounded-lg text-left transition ${
                  row.isAggregate ? 'cursor-default' : 'cursor-pointer'
                } ${isSelected ? 'bg-brand-50/70 px-1.5 py-0.5 -mx-1.5' : ''}`}
                title={
                  row.isAggregate
                    ? `${row.count} units across remaining types`
                    : `Filter by ${row.type}`
                }
              >
                <span
                  className={`w-24 shrink-0 truncate text-xs font-medium ${
                    isSelected
                      ? 'text-brand-700'
                      : 'text-slate-700 group-hover:text-slate-900'
                  }`}
                >
                  {row.type}
                </span>

                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EEF4FE]">
                  <div
                    style={{ width: `${widthPct}%` }}
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      isSelected
                        ? 'bg-[#0E3B8D]'
                        : 'bg-gradient-to-r from-[#1146A6] to-[#1A58C9] group-hover:from-[#0E3B8D] group-hover:to-[#154BB0]'
                    }`}
                  />
                </div>

                <span className="w-6 shrink-0 text-right text-xs font-bold tabular-nums text-slate-800">
                  {row.count}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
