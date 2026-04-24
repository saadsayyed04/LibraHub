"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Book } from "@/types";

interface TopBooksChartProps {
  books: Book[];
}

const barColors = [
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a78bfa",
  "#c4b5fd",
  "#ddd6fe",
  "#ede9fe",
];

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: { title: string; borrows: number } }> }) => {
  if (!active || !payload || !payload[0]) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-surface-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs font-semibold text-surface-900">{d.title}</p>
      <p className="text-xs text-surface-500">
        Borrowed <span className="font-semibold text-primary-600">{d.borrows}</span> times
      </p>
    </div>
  );
};

export function TopBooksChart({ books }: TopBooksChartProps) {
  // Sort by borrowCount descending and take top 7
  const topBooks = [...books]
    .sort((a, b) => (b.borrowCount || 0) - (a.borrowCount || 0))
    .slice(0, 7)
    .filter((b) => b.borrowCount > 0)
    .map((b) => ({
      title: b.title.length > 20 ? b.title.slice(0, 20) + "…" : b.title,
      borrows: b.borrowCount || 0,
    }));

  if (topBooks.length === 0) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-surface-400">
        No borrow data yet. Books will appear here after checkouts.
      </div>
    );
  }

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={topBooks}
          layout="vertical"
          margin={{ top: 0, right: 5, left: 0, bottom: 0 }}
        >
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <YAxis
            type="category"
            dataKey="title"
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            width={110}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f9fafb" }} />
          <Bar dataKey="borrows" radius={[0, 6, 6, 0]} barSize={20}>
            {topBooks.map((_, index) => (
              <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
