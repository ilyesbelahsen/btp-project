import { ScrollView, View, Text } from "react-native";
import { HardHat } from "lucide-react-native";
import { LoginForm } from "@/src/components/forms/LoginForm";
import { COLORS } from "@/src/constants/theme";

export default function LoginScreen() {
  return (
    <ScrollView
      className="flex-1 bg-brand"
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="min-h-[240px] flex-1 items-center justify-center px-6 pt-10 pb-8">
        <View className="mb-4 rounded-md bg-brand-muted p-3.5">
          <HardHat size={40} color={COLORS.white} />
        </View>
        <Text className="text-3xl font-medium tracking-tight text-surface">
          BTP Manager
        </Text>
        <Text className="mt-2 text-sm text-brand-secondary">
          La gestion du bâtiment, plus lisible.
        </Text>
      </View>

      <View className="rounded-t-xl bg-paper px-5 pt-7 pb-8">
        <Text className="mb-5 text-2xl font-medium tracking-tight text-brand">
          Connexion
        </Text>
        <LoginForm />
      </View>
    </ScrollView>
  );
}
