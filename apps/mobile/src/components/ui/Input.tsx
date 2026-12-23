import { TextInput, Text, View } from "react-native";
import type { TextInputProps } from "react-native";
import { COLORS } from "@/src/constants/theme";

type InputProps = TextInputProps & {
  error?: string;
};

export function Input({ error, ...props }: InputProps) {
  return (
    <View className="mb-2">
      <TextInput
        className={`min-h-11 border rounded-md px-3 py-2.5 text-base text-brand bg-surface ${
          error ? "border-danger" : "border-stone-300"
        }`}
        placeholderTextColor={COLORS.muted}
        {...props}
      />
      {error ? (
        <Text className="text-danger text-sm mt-1" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
