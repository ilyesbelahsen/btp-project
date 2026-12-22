import { ActivityIndicator, View } from "react-native";
import { COLORS } from "@/src/constants/theme";

type LoadingSpinnerProps = {
  size?: "small" | "large";
  color?: string;
};

export function LoadingSpinner({
  size = "large",
  color = COLORS.primary,
}: LoadingSpinnerProps) {
  return (
    <View className="flex-1 justify-center items-center">
      <ActivityIndicator size={size} color={color} />
    </View>
  );
}
