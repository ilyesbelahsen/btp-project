import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { WalletCards } from "lucide-react";
import type { ReportingSeriePoint } from "@/features/rapport/reporting.types";
import { formatDate, formatMoney } from "@/features/rapport/reporting.utils";

export function ReportingCashflowChart({
  serie,
}: {
  serie: ReportingSeriePoint[];
}) {
  return (
    <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
            Entrées et sorties
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Évolution quotidienne de la période
          </p>
        </div>
        <WalletCards
          aria-hidden="true"
          className="size-5 shrink-0 text-[#D86E3B]"
        />
      </div>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={serie}
            margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#DEDED6" />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) => value.slice(5)}
              tick={{ fontSize: 10, fill: "#74766E" }}
              axisLine={{ stroke: "#DEDED6" }}
              tickLine={{ stroke: "#DEDED6" }}
            />
            <YAxis
              tickFormatter={(value: number) => `${value} €`}
              tick={{ fontSize: 10, fill: "#74766E" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(value) =>
                formatMoney(
                  typeof value === "number" ? value : Number(value) || 0,
                )
              }
              labelFormatter={(value) => formatDate(String(value))}
              contentStyle={{
                backgroundColor: "#FFFEFA",
                border: "1px solid #DEDED6",
                borderRadius: "4px",
              }}
              labelStyle={{ color: "#252823" }}
              itemStyle={{ color: "#41443D" }}
            />
            <Legend wrapperStyle={{ color: "#74766E", fontSize: "12px" }} />
            <Bar
              dataKey="entrees"
              name="Entrées"
              fill="#D86E3B"
              radius={[3, 3, 0, 0]}
            />
            <Bar
              dataKey="sorties"
              name="Sorties"
              fill="#41443D"
              radius={[3, 3, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
