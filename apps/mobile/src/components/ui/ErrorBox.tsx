import { View, Text } from "react-native";

type ErrorBoxProps = {
  message: string;
};

export function ErrorBox({ message }: ErrorBoxProps) {
  return (
    <View
      className="bg-danger-light rounded-md border border-danger px-3 py-3 mb-4"
      accessibilityRole="alert"
    >
      <Text className="text-danger text-sm font-medium">{message}</Text>
    </View>
  );
}
