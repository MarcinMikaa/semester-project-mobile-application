import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { ActivityFiltersPanel } from '../../components/ActivityFiltersPanel';
import { ActivityListItem } from '../../components/ActivityListItem';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, fontSize, spacing } from '../../constants/theme';
import {
  applyActivityFilters,
  DEFAULT_ACTIVITY_FILTERS,
  type ActivityFilters,
} from '../../domain/activityFilters';
import { selectDone } from '../../domain/activityStatus';
import { useActivities } from '../../hooks/useActivities';
import { usePets } from '../../hooks/usePets';

export default function ActivitiesScreen() {
  const { data, loading, error, reload } = useActivities();
  const petsQuery = usePets();
  const [filters, setFilters] = useState<ActivityFilters>(DEFAULT_ACTIVITY_FILTERS);

  const pets = petsQuery.data;
  const effectiveFilters = useMemo(
    () =>
      filters.petId !== null && pets !== undefined && !pets.some((pet) => pet.id === filters.petId)
        ? { ...filters, petId: null }
        : filters,
    [filters, pets],
  );

  const doneActivities = useMemo(() => (data ? selectDone(data) : undefined), [data]);
  const visibleActivities = useMemo(
    () => (doneActivities ? applyActivityFilters(doneActivities, effectiveFilters) : []),
    [doneActivities, effectiveFilters],
  );

  if (data === undefined) {
    if (error) {
      return <EmptyState message="Nie udało się wczytać czynności." actionLabel="Spróbuj ponownie" onAction={reload} />;
    }
    if (loading) return <LoadingState />;
  }

  if (!doneActivities || doneActivities.length === 0) {
    return (
      <EmptyState
        message="Nie masz jeszcze wykonanych czynności."
        actionLabel="Dodaj czynność"
        onAction={() => router.push('/activity/form')}
      />
    );
  }

  return (
    <FlatList
      data={visibleActivities}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      style={styles.background}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <ActivityFiltersPanel
          filters={effectiveFilters}
          onChange={setFilters}
          pets={pets ?? []}
          resultCount={visibleActivities.length}
          totalCount={doneActivities.length}
        />
      }
      ListEmptyComponent={
        <View style={styles.noResults}>
          <Text style={styles.noResultsText}>Brak czynności pasujących do wyszukiwania i filtrów.</Text>
          <PrimaryButton
            label="Wyczyść filtry"
            variant="secondary"
            onPress={() => setFilters({ ...DEFAULT_ACTIVITY_FILTERS, sort: filters.sort })}
          />
        </View>
      }
      renderItem={({ item }) => <ActivityListItem activity={item} />}
    />
  );
}

const styles = StyleSheet.create({
  background: { backgroundColor: colors.background },
  list: { padding: spacing.lg, gap: spacing.md },
  noResults: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl },
  noResultsText: { fontSize: fontSize.md, color: colors.textMuted, textAlign: 'center' },
});
