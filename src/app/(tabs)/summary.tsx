import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, fontSize, radius, spacing } from '../../constants/theme';
import { addWeeks, countActivitiesPerPetInWeek, formatWeekRange, startOfWeek } from '../../domain/weeklySummary';
import { useActivities } from '../../hooks/useActivities';
import { usePets } from '../../hooks/usePets';

export default function SummaryScreen() {
  const petsQuery = usePets();
  const activitiesQuery = useActivities();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));

  const pets = petsQuery.data;
  const activities = activitiesQuery.data;
  const rows = useMemo(
    () => (pets && activities ? countActivitiesPerPetInWeek(pets, activities, weekStart) : undefined),
    [pets, activities, weekStart],
  );

  if (petsQuery.error || activitiesQuery.error) {
    return (
      <EmptyState
        message="Nie udało się wczytać danych do podsumowania."
        actionLabel="Spróbuj ponownie"
        onAction={() => {
          petsQuery.reload();
          activitiesQuery.reload();
        }}
      />
    );
  }

  if (rows === undefined) return <LoadingState />;

  if (rows.length === 0) {
    return (
      <EmptyState
        message="Dodaj zwierzę, żeby zobaczyć podsumowanie tygodnia."
        actionLabel="Dodaj zwierzę"
        onAction={() => router.push('/pet/form')}
      />
    );
  }

  const isCurrentWeek = weekStart.getTime() >= startOfWeek(new Date()).getTime();
  const total = rows.reduce((sum, row) => sum + row.count, 0);

  return (
    <FlatList
      data={rows}
      keyExtractor={(row) => row.petId}
      style={styles.background}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.weekLabel} accessibilityLiveRegion="polite">
            Tydzień {formatWeekRange(weekStart)}
          </Text>
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <PrimaryButton
                label="Poprzedni"
                variant="secondary"
                onPress={() => setWeekStart((current) => addWeeks(current, -1))}
              />
            </View>
            <View style={styles.rowItem}>
              <PrimaryButton
                label="Następny"
                variant="secondary"
                disabled={isCurrentWeek}
                onPress={() => setWeekStart((current) => addWeeks(current, 1))}
              />
            </View>
          </View>
          <Text style={styles.total}>Wszystkie czynności w tym tygodniu: {total}</Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.item} accessible accessibilityLabel={`${item.petName}: ${item.count}`}>
          <Text style={styles.petName}>{item.petName}</Text>
          <Text style={styles.count}>{item.count}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  background: { backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  header: { gap: spacing.md, marginBottom: spacing.xs },
  weekLabel: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, textAlign: 'center' },
  row: { flexDirection: 'row', gap: spacing.md },
  rowItem: { flex: 1 },
  total: { fontSize: fontSize.sm, color: colors.textMuted },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  petName: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, flexShrink: 1 },
  count: { fontSize: fontSize.lg, fontWeight: '600', color: colors.primary },
});
