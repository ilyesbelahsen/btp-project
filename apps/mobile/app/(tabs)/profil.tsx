import { View, Text, ActivityIndicator, ScrollView } from 'react-native';
import { User, LogOut } from 'lucide-react-native';
import { useAuthStore } from '@/src/stores/auth.store';
import { useLogout } from '@/src/hooks/useAuth';
import { Button } from '@/src/components/ui/Button';
import { Badge } from '@/src/components/ui/Badge';
import { COLORS } from '@/src/constants/theme';
import { PageHeading } from '@/src/components/ui/PageHeading';

export default function ProfilScreen() {
  const user = useAuthStore((s) => s.user);
  const logoutMutation = useLogout();

  return (
    <ScrollView
      className="flex-1 bg-paper"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: 'space-between',
        paddingBottom: 24,
      }}
    >
      <View>
        <PageHeading
          eyebrow="Votre espace"
          title="Profil"
          description="Consultez votre compte et gérez votre session."
        />
        <View className="mx-4 items-center rounded-lg border border-stone-200 bg-surface p-6">
          <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-primary-light">
            <User size={40} color={COLORS.primary} />
          </View>

          <Text className="mb-1 text-xl font-semibold text-brand">
            {user?.firstName} {user?.lastName}
          </Text>

          <Text className="mb-4 text-sm text-brand-muted">{user?.email}</Text>

          {user?.role ? (
            <Badge
              label={user.role}
              color={COLORS.primaryDark}
              backgroundColor={COLORS.primaryLight}
            />
          ) : null}
        </View>
      </View>

      <Button
        label="Se déconnecter"
        variant="ghost"
        icon={
          logoutMutation.isPending ? (
            <ActivityIndicator
              color={COLORS.body}
              style={{ marginRight: 6 }}
            />
          ) : (
            <LogOut size={18} color={COLORS.body} style={{ marginRight: 6 }} />
          )
        }
        onPress={() => logoutMutation.mutate()}
        loading={logoutMutation.isPending}
        className="mx-4 mt-6"
        accessibilityLabel="Se déconnecter"
      />
    </ScrollView>
  );
}
