import { View, Text } from "react-native";

type ErrorBoxProps = {
  message: string;
};

export function ErrorBox({ message }: ErrorBoxProps) {
  return (
    <View
      className="mb-4 rounded-md border border-danger bg-danger-light px-3 py-3"
      accessibilityRole="alert"
    >
      <Text className="text-sm font-medium leading-5 text-danger">
        {message}
      </Text>
    </View>
  );
}
