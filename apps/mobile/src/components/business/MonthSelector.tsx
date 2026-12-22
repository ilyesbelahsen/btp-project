import { View, Text, TouchableOpacity } from "react-native";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react-native";
import { moisLabel } from "@/src/utils/date.utils";
import { COLORS } from "@/src/constants/theme";

type MonthSelectorProps = {
  mois: string;
  onPrevious: () => void;
  onNext: () => void;
};

export function MonthSelector({
  mois,
  onPrevious,
  onNext,
}: MonthSelectorProps) {
  return (
    <View className="flex-row items-center justify-between px-4 py-2 bg-surface border-b border-gray-200">
      <TouchableOpacity
        className="min-h-11 min-w-11 items-center justify-center"
        onPress={onPrevious}
        accessibilityRole="button"
        accessibilityLabel="Mois précédent"
      >
        <ChevronLeft size={20} color={COLORS.body} />
      </TouchableOpacity>

      <View className="flex-row items-center gap-1.5">
        <Calendar size={15} color={COLORS.primary} />
        <Text className="text-sm font-semibold text-gray-900 capitalize">
          {moisLabel(mois)}
        </Text>
      </View>

      <TouchableOpacity
        className="min-h-11 min-w-11 items-center justify-center"
        onPress={onNext}
        accessibilityRole="button"
        accessibilityLabel="Mois suivant"
      >
        <ChevronRight size={20} color={COLORS.body} />
      </TouchableOpacity>
    </View>
  );
}
