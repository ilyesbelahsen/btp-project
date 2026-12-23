import {
  ScrollView,
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
} from "react-native";
import { MapPin } from "lucide-react-native";
import type { Chantier } from "@/src/types/chantier.type";
import { Button } from "@/src/components/ui/Button";
import { ErrorBox } from "@/src/components/ui/ErrorBox";
import { COLORS } from "@/src/constants/theme";
import { PageHeading } from "@/src/components/ui/PageHeading";

type ChantierSelectorProps = {
  chantiers: Chantier[] | undefined;
  loading: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onStart: () => void;
  isPending: boolean;
  errorMsg: string | null;
};

export function ChantierSelector({
  chantiers,
  loading,
  selectedId,
  onSelect,
  onStart,
  isPending,
  errorMsg,
}: ChantierSelectorProps) {
  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-paper">
        <ActivityIndicator color={COLORS.primary} />
      </View>
    );
  }

  if (!chantiers?.length) {
    return (
      <View className="flex-1 bg-paper">
        <PageHeading
          eyebrow="Pointage quotidien"
          title="Aucun chantier"
          description="Aucun chantier actif ne vous est actuellement affecté."
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-paper">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 24, gap: 10 }}
      >
        <PageHeading
          eyebrow="Nouveau pointage"
          title="Quel chantier aujourd'hui ?"
          description="Sélectionnez votre lieu de travail pour commencer."
        />

        {chantiers.map((item) => {
          const isSelected = selectedId === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              className={`mx-4 min-h-16 flex-row items-center gap-3 rounded-md border p-4 ${
                isSelected
                  ? "border-primary bg-primary-light"
                  : "border-stone-200 bg-surface"
              }`}
              onPress={() => onSelect(isSelected ? null : item.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={item.name}
            >
              <MapPin
                size={20}
                color={isSelected ? COLORS.primary : COLORS.muted}
              />
              <View className="flex-1">
                <Text
                  className={`text-base font-semibold ${isSelected ? "text-primary-dark" : "text-brand"}`}
                >
                  {item.name}
                </Text>
                <Text className="mt-0.5 text-sm text-stone-500">
                  {item.address}
                </Text>
              </View>
              {isSelected ? (
                <View className="w-5 h-5 rounded-full bg-primary items-center justify-center">
                  <View className="h-2 w-2 rounded-full bg-surface" />
                </View>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View className="px-4 pt-3 pb-8 bg-surface border-t border-stone-200">
        {errorMsg ? <ErrorBox message={errorMsg} /> : null}
        <Button
          label="Démarrer ma journée"
          onPress={onStart}
          loading={isPending}
          disabled={!selectedId}
          className="mt-2"
          accessibilityLabel="Démarrer la journée"
        />
      </View>
    </View>
  );
}
