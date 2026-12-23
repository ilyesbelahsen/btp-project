import { View, Text } from "react-native";
import { Clock } from "lucide-react-native";
import type { Pointage } from "@/src/types/pointage.type";
import { STATUS_CONFIG } from "@/src/constants/theme";
import {
  formatDate,
  formatTime,
  formatDurationMinutes,
} from "@/src/utils/date.utils";
import { COLORS } from "@/src/constants/theme";

type PointageHistoriqueItemProps = {
  pointage: Pointage;
};

export function PointageHistoriqueItem({
  pointage,
}: PointageHistoriqueItemProps) {
  const statusConfig = STATUS_CONFIG[
    pointage.status as keyof typeof STATUS_CONFIG
  ] ?? {
    label: pointage.status,
    color: COLORS.muted,
  };

  return (
    <View className="mx-4 mb-3 rounded-lg border border-stone-200 bg-surface p-4">
      <View className="flex-row justify-between items-center mb-1">
        <Text className="text-sm font-semibold text-brand">
          {formatDate(pointage.startTime)}
        </Text>
        <View
          className="rounded-md px-2.5 py-1"
          style={{ backgroundColor: statusConfig.color + "1a" }}
          accessibilityRole="text"
        >
          <Text
            className="text-[11px] font-semibold"
            style={{ color: statusConfig.color }}
          >
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {pointage.chantier ? (
        <Text className="mb-2 text-sm text-brand-muted">
          {pointage.chantier.name}
        </Text>
      ) : null}

      {pointage.status === "REJETE" && pointage.rejectionReason ? (
        <View className="rounded-md bg-danger-light px-3 py-2 mb-2">
          <Text className="text-xs font-semibold text-danger">
            Motif du rejet
          </Text>
          <Text className="mt-1 text-sm leading-5 text-danger">
            {pointage.rejectionReason}
          </Text>
        </View>
      ) : null}

      <View className="flex-row items-center gap-4 mt-1">
        <View className="items-center">
          <Text className="text-xs text-stone-500">Début</Text>
          <Text className="text-sm font-medium text-brand-muted">
            {formatTime(pointage.startTime)}
          </Text>
        </View>

        <View className="h-6 w-px bg-stone-200" />

        <View className="items-center">
          <Text className="text-xs text-stone-500">Fin</Text>
          <Text className="text-sm font-medium text-brand-muted">
            {pointage.endTime ? formatTime(pointage.endTime) : "—"}
          </Text>
        </View>

        <View className="h-6 w-px bg-stone-200" />

        <View className="items-center">
          <Text className="text-xs text-stone-500">Durée</Text>
          <View className="flex-row items-center gap-1">
            <Clock size={13} color={COLORS.primary} />
            <Text className="text-sm font-semibold text-primary-dark">
              {formatDurationMinutes(
                pointage.totalMinutes ??
                  (pointage.totalHours == null
                    ? null
                    : Math.round(pointage.totalHours * 60)),
              )}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
