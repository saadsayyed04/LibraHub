"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Loan } from "@/types";
import { toJSDate } from "@/lib/utils";

interface BorrowingTrendsChartProps {
  loans: Loan[];
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; color: string; dataKey: string }>; label?: string }) => {
  if (!active || !payload) return null;
  return (
    <div className="rounded-xl border border-surface-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-surface-500 mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="text-xs" style={{ color: entry.color }}>
          {entry.dataKey === "checkouts" ? "Checkouts" : "Returns"}: <span className="font-semibold">{entry.value}</span>
        </p>
      ))}
    </div>
  );
};

function buildTrendData(loans: Loan[]) {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);

  // Create a map for each day in the last 30 days
  const dayMap: Record<string, { checkouts: number; returns: number }> = {};
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo.getTime() + i * 86400000);
    const key = d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
    dayMap[key] = { checkouts: 0, returns: 0 };
  }

  // Populate from real loan data
  for (const loan of loans) {
    const checkoutDate = toJSDate(loan.checkoutDate);
    if (checkoutDate >= thirtyDaysAgo && checkoutDate <= now) {
      const key = checkoutDate.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
      if (dayMap[key]) dayMap[key].checkouts++;
    }

    if (loan.returnDate) {
      const returnDate = toJSDate(loan.returnDate);
      if (returnDate >= thirtyDaysAgo && returnDate <= now) {
        const key = returnDate.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
        if (dayMap[key]) dayMap[key].returns++;
      }
    }
  }

  // Convert to array, sample every 2 days for cleaner chart
  const entries = Object.entries(dayMap);
  return entries
    .filter((_, i) => i % 2 === 0)
    .map(([date, counts]) => ({ date, ...counts }));
}

export function BorrowingTrendsChart({ loans }: BorrowingTrendsChartProps) {
  const data = buildTrendData(loans);

  if (data.every((d) => d.checkouts === 0 && d.returns === 0)) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-surface-400">
        No borrowing data in the last 30 days. Checkout some books to see trends.
      </div>
    );
  }

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorCheckouts" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorReturns" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="checkouts"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#colorCheckouts)"
            dot={false}
            activeDot={{ r: 4, fill: "#3b82f6", stroke: "#fff", strokeWidth: 2 }}
          />
          <Area
            type="monotone"
            dataKey="returns"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#colorReturns)"
            dot={false}
            activeDot={{ r: 4, fill: "#10b981", stroke: "#fff", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="mt-2 flex items-center justify-center gap-6">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          <span className="text-xs text-surface-500">Checkouts</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span className="text-xs text-surface-500">Returns</span>
        </div>
      </div>
    </div>
  );
}
