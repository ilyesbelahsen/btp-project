import { View, FlatList, Text, TouchableOpacity } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useHistorique } from '@/src/hooks/useHistorique';
import { LoadingSpinner } from '@/src/components/ui/LoadingSpinner';
import { MonthSelector } from '@/src/components/business/MonthSelector';
import { HistoriqueStats } from '@/src/components/business/HistoriqueStats';
import { PointageHistoriqueItem } from '@/src/components/business/PointageHistoriqueItem';
import { COLORS } from '@/src/constants/theme';
import { PageHeading } from '@/src/components/ui/PageHeading';

export default function HistoriqueScreen() {
  const {
    page,
    moisFilter,
    stats,
    loadingStats,
    historiquePage,
    isLoading,
    isFetching,
    totalPages,
    handlePreviousMois,
    handleNextMois,
    handlePreviousPage,
    handleNextPage,
  } = useHistorique();

  if (isLoading) return <LoadingSpinner />;

  const pointages = historiquePage?.data ?? [];

  return (
    <View className="flex-1 bg-paper">
      <PageHeading
        eyebrow="Suivi personnel"
        title="Historique"
        description="Retrouvez vos journées et leurs pointages."
      />
      <MonthSelector
        mois={moisFilter}
        onPrevious={handlePreviousMois}
        onNext={handleNextMois}
      />

      <HistoriqueStats stats={stats} isLoading={loadingStats} />

      {pointages.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-base text-brand-muted">
            Aucun pointage enregistré pour cette période.
          </Text>
        </View>
      ) : (
        <FlatList
          data={pointages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 16 }}
          renderItem={({ item }) => <PointageHistoriqueItem pointage={item} />}
        />
      )}

      {totalPages > 1 ? (
        <View className="flex-row items-center justify-between border-t border-stone-200 bg-surface px-5 py-2">
          <TouchableOpacity
            className="min-h-11 min-w-11 items-center justify-center rounded-md active:bg-paper disabled:opacity-40"
            onPress={handlePreviousPage}
            disabled={page === 1 || isFetching}
            accessibilityRole="button"
            accessibilityLabel="Page précédente"
          >
            <ChevronLeft size={20} color={page === 1 ? COLORS.border : COLORS.body} />
          </TouchableOpacity>

          <Text className="text-sm font-medium text-brand-muted">
            {page} / {totalPages}
          </Text>

          <TouchableOpacity
            className="min-h-11 min-w-11 items-center justify-center rounded-md active:bg-paper disabled:opacity-40"
            onPress={handleNextPage}
            disabled={page === totalPages || isFetching}
            accessibilityRole="button"
            accessibilityLabel="Page suivante"
          >
            <ChevronRight
              size={20}
              color={page === totalPages ? COLORS.border : COLORS.body}
            />
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}
