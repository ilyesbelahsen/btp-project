import { View, Text } from "react-native";
import { HardHat } from "lucide-react-native";
import { LoginForm } from "@/src/components/forms/LoginForm";
import { COLORS } from "@/src/constants/theme";

export default function LoginScreen() {
  return (
    <View className="flex-1 bg-brand">
      <View className="flex-1 items-center justify-center px-6 pt-10 pb-8">
        <View className="bg-primary rounded-lg p-3.5 mb-4">
          <HardHat size={40} color={COLORS.white} />
        </View>
        <Text className="text-3xl font-semibold text-white tracking-tight">
          BTP Manager
        </Text>
        <Text className="text-stone-300 text-sm mt-2">
          La gestion du bâtiment, plus lisible.
        </Text>
      </View>

      <View className="bg-paper rounded-t-2xl px-5 pt-7 pb-8">
        <Text className="text-xl font-semibold text-gray-900 mb-5">
          Connexion
        </Text>
        <LoginForm />
      </View>
    </View>
  );
}
