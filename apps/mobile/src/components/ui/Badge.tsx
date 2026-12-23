import { View, Text } from "react-native";
import { COLORS } from "@/src/constants/theme";

type BadgeProps = {
  label: string;
  color?: string;
  backgroundColor?: string;
};

export function Badge({
  label,
  color = COLORS.body,
  backgroundColor = COLORS.surfaceMuted,
}: BadgeProps) {
  return (
    <View
      className="rounded-md border border-stone-200 px-3 py-1.5"
      style={{ backgroundColor }}
      accessibilityRole="text"
    >
      <Text className="text-xs font-semibold capitalize" style={{ color }}>
        {label}
      </Text>
    </View>
  );
}
