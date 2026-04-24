"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Book } from "@/types";

interface GenreDistributionChartProps {
  books: Book[];
}

const genreColors: Record<string, string> = {
  "Computer Science": "#3b82f6",
  "Fiction": "#10b981",
  "Science": "#f97316",
  "Engineering": "#8b5cf6",
  "Mathematics": "#ec4899",
  "History": "#06b6d4",
  "Technology": "#14b8a6",
  "Literature": "#f43f5e",
  "Arts": "#a855f7",
  "Business": "#eab308",
};

const fallbackColors = [
  "#3b82f6", "#10b981", "#f97316", "#8b5cf6", "#ec4899",
  "#06b6d4", "#14b8a6", "#f43f5e", "#a855f7", "#eab308",
];

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: { name: string; value: number; color: string } }> }) => {
  if (!active || !payload || !payload[0]) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-surface-200 bg-white px-3 py-2 shadow-lg">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
        <span className="text-xs font-semibold text-surface-900">{d.name}</span>
      </div>
      <p className="text-xs text-surface-500 mt-0.5">
        <span className="font-semibold">{d.value}</span> books
      </p>
    </div>
  );
};

function buildGenreData(books: Book[]) {
  const genreMap: Record<string, number> = {};

  for (const book of books) {
    const genre = book.genre?.trim() || "Others";
    genreMap[genre] = (genreMap[genre] || 0) + (book.totalCopies || 1);
  }

  // Sort by count descending, take top 6, group the rest as "Others"
  const sorted = Object.entries(genreMap).sort(([, a], [, b]) => b - a);
  const top = sorted.slice(0, 6);
  const othersTotal = sorted.slice(6).reduce((s, [, v]) => s + v, 0);

  let colorIndex = 0;
  const data = top.map(([name, value]) => ({
    name,
    value,
    color: genreColors[name] || fallbackColors[colorIndex++ % fallbackColors.length],
  }));

  if (othersTotal > 0) {
    data.push({ name: "Others", value: othersTotal, color: "#d1d5db" });
  }

  return data;
}

export function GenreDistributionChart({ books }: GenreDistributionChartProps) {
  const data = buildGenreData(books);
  const total = data.reduce((s, d) => s + d.value, 0);

  if (data.length === 0 || total === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center text-sm text-surface-400">
        No books in catalog yet. Add books to see genre distribution.
      </div>
    );
  }

  return (
    <div>
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        {data.slice(0, 6).map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <div
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs text-surface-600 truncate">{item.name}</span>
            <span className="ml-auto text-xs font-medium text-surface-400">
              {Math.round((item.value / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
