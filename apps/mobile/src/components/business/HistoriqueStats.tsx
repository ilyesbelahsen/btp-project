import { ActivityIndicator, View, Text } from "react-native";
import { Clock, BarChart2, Calendar } from "lucide-react-native";
import type { PointageStats } from "@/src/types/pointage.type";
import { formatDuration } from "@/src/utils/date.utils";
import { COLORS } from "@/src/constants/theme";

type HistoriqueStatsProps = {
  stats: PointageStats | undefined;
  isLoading: boolean;
};

export function HistoriqueStats({ stats, isLoading }: HistoriqueStatsProps) {
  if (isLoading) {
    return (
      <View className="h-16 justify-center items-center">
        <ActivityIndicator size="small" color={COLORS.primary} />
      </View>
    );
  }

  const dernierPointageLabel = stats?.dernierPointage
    ? new Date(stats.dernierPointage).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
      })
    : "—";

  return (
    <View className="flex-row items-center justify-around border-b border-stone-200 bg-surface px-2 py-4">
      <View className="items-center gap-1.5">
        <Clock size={14} color={COLORS.muted} />
        <Text className="text-sm font-semibold text-brand">
          {stats ? formatDuration(stats.totalHeures) : "—"}
        </Text>
        <Text className="text-[11px] text-stone-500">Total heures</Text>
      </View>

      <View className="h-8 w-px bg-stone-200" />

      <View className="items-center gap-1.5">
        <BarChart2 size={14} color={COLORS.muted} />
        <Text className="text-sm font-semibold text-brand">
          {stats?.totalJours ?? "—"}
        </Text>
        <Text className="text-[11px] text-stone-500">Jours travaillés</Text>
      </View>

      <View className="h-8 w-px bg-stone-200" />

      <View className="items-center gap-1.5">
        <Calendar size={14} color={COLORS.muted} />
        <Text className="text-sm font-semibold text-brand">
          {dernierPointageLabel}
        </Text>
        <Text className="text-[11px] text-stone-500">Dernier pointage</Text>
      </View>
    </View>
  );
}
