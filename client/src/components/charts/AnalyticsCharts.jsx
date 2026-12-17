import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

const COLORS = [
  '#0d9488', // teal-600
  '#3b82f6', // blue-500
  '#8b5cf6', // violet-500
  '#f59e0b', // amber-500
  '#10b981', // emerald-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
];

const CATEGORY_LABELS = {
  laptops: 'Laptops & PCs',
  smartphones: 'Smartphones',
  batteries: 'Batteries',
  screens_displays: 'Screens & Displays',
  cables_chargers: 'Cables & Chargers',
  large_appliances: 'Large Appliances',
  peripherals: 'Peripherals',
};

const formatCategoryName = (raw) => {
  if (!raw) return 'Other';
  if (CATEGORY_LABELS[raw]) return CATEGORY_LABELS[raw];
  return raw
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

const CustomPieTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-2xl px-3.5 py-2.5 shadow-xl text-xs">
      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        <span>{item.name}</span>
      </div>
      <div className="mt-1.5 space-y-0.5 text-slate-600 dark:text-slate-300 font-medium">
        <p className="flex justify-between gap-4">
          <span>Quantity:</span>
          <span className="font-bold text-slate-900 dark:text-white">{item.value} units ({item.percent}%)</span>
        </p>
        <p className="flex justify-between gap-4">
          <span>Est. Weight:</span>
          <span className="font-mono font-semibold text-teal-600 dark:text-teal-400">~{item.weight} kg</span>
        </p>
      </div>
    </div>
  );
};

export const CategoryPieChart = ({ data = [] }) => {
  const [activeIndex, setActiveIndex] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-400 dark:text-slate-500">
        No category distribution data available
      </div>
    );
  }

  const totalItems = data.reduce((sum, d) => sum + (d.totalItems || d.count || 0), 0);
  const totalWeight = Math.round(
    data.reduce((sum, d) => sum + (d.estimatedWeightKg || d.weightKg || 0), 0) * 10
  ) / 10;

  const chartData = data.map((d, index) => {
    const val = d.totalItems || d.count || 0;
    const pct = totalItems > 0 ? Math.round((val / totalItems) * 100) : 0;
    return {
      name: formatCategoryName(d.category),
      value: val,
      weight: Math.round((d.estimatedWeightKg || d.weightKg || 0) * 10) / 10,
      percent: pct,
      color: COLORS[index % COLORS.length],
    };
  });

  const activeItem = activeIndex !== null ? chartData[activeIndex] : null;

  return (
    <div className="space-y-4">
      {/* Donut Chart with Centered KPI */}
      <div className="relative w-full h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={86}
              paddingAngle={4}
              cornerRadius={6}
              stroke="none"
              dataKey="value"
              onMouseEnter={(_, idx) => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  opacity={activeIndex === null || activeIndex === index ? 1 : 0.45}
                  style={{ transition: 'opacity 0.2s ease', cursor: 'pointer' }}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomPieTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Donut Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
          <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">
            {activeItem ? activeItem.value : totalItems}
          </span>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1 max-w-[100px] truncate">
            {activeItem ? activeItem.name : 'Total Items'}
          </span>
          <span className="text-[10px] font-mono text-teal-600 dark:text-teal-400 mt-0.5">
            ~{activeItem ? activeItem.weight : totalWeight} kg
          </span>
        </div>
      </div>

      {/* Clean Progress-Bar Legend Breakdown */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
        {chartData.map((item, idx) => (
          <div
            key={item.name}
            onMouseEnter={() => setActiveIndex(idx)}
            onMouseLeave={() => setActiveIndex(null)}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              activeIndex === idx
                ? 'bg-slate-50 dark:bg-slate-800/80'
                : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center justify-between text-xs mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0 ring-2 ring-white dark:ring-slate-900 shadow-xs"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {item.name}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0 text-[11px]">
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {item.value} items &bull; ~{item.weight} kg
                </span>
                <span
                  className="px-2 py-0.5 rounded-full font-bold text-[10px] text-white"
                  style={{ backgroundColor: item.color }}
                >
                  {item.percent}%
                </span>
              </div>
            </div>

            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.max(4, item.percent)}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StatusDistributionBarChart = ({ statusBreakdown = {} }) => {
  const { isDark } = useTheme();
  const chartData = [
    { name: 'Pending', count: statusBreakdown.pending || 0, fill: '#f59e0b' },
    { name: 'Accepted', count: statusBreakdown.accepted || 0, fill: '#0d9488' },
    { name: 'Scheduled', count: statusBreakdown.scheduled || 0, fill: '#3b82f6' },
    { name: 'Collected', count: statusBreakdown.collected || 0, fill: '#10b981' },
    { name: 'Processed', count: statusBreakdown.processed || 0, fill: '#8b5cf6' },
  ];

  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e293b' : '#f1f5f9';

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: tickColor }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: tickColor }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
            contentStyle={{
              backgroundColor: isDark ? '#0f172a' : '#ffffff',
              borderColor: isDark ? '#334155' : '#e2e8f0',
              borderRadius: '0.75rem',
              fontSize: '12px',
              color: isDark ? '#f1f5f9' : '#0f172a',
            }}
          />
          <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={44}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const MonthlyTrendAreaChart = ({ trends = [] }) => {
  const { isDark } = useTheme();
  if (!trends || trends.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-400 dark:text-slate-500">
        No monthly trends available yet
      </div>
    );
  }

  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e293b' : '#f1f5f9';

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
          <XAxis dataKey="period" tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#0f172a' : '#ffffff',
              borderColor: isDark ? '#334155' : '#e2e8f0',
              borderRadius: '0.75rem',
              fontSize: '12px',
              color: isDark ? '#f1f5f9' : '#0f172a',
            }}
          />
          <Area
            type="monotone"
            dataKey="requests"
            stroke="#0d9488"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorRequests)"
            name="Requests"
          />
          <Area
            type="monotone"
            dataKey="weightKg"
            stroke="#3b82f6"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorWeight)"
            name="Collected Weight (kg)"
          />
          <Legend />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
