import { View } from "react-native";
import { useAuthStore } from "@/src/stores/auth.store";
import { LoadingSpinner } from "@/src/components/ui/LoadingSpinner";

// Splash screen — AuthGuard in _layout.tsx handles all routing once hydrated
export default function Index() {
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  if (!hasHydrated) {
    return (
      <View className="flex-1 bg-paper">
        <LoadingSpinner />
      </View>
    );
  }
  return null;
}
