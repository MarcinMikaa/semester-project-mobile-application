import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, fontSize, radius, spacing, TOUCH_TARGET } from '../../constants/theme';
import { formatDateTime } from '../../domain/dates';
import { ACTIVITY_KIND_LABELS, type CareActivityWithPet } from '../../domain/types';
import {
  addWeeks,
  formatWeekRange,
  groupActivitiesByPetInWeek,
  startOfWeek,
  type PetWeekActivities,
} from '../../domain/weeklySummary';
import { useActivities } from '../../hooks/useActivities';
import { usePets } from '../../hooks/usePets';

type PetGroup = PetWeekActivities<CareActivityWithPet>;

export default function SummaryScreen() {
  const petsQuery = usePets();
  const activitiesQuery = useActivities();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());

  const pets = petsQuery.data;
  const activities = activitiesQuery.data;
  const groups = useMemo(
    () => (pets && activities ? groupActivitiesByPetInWeek(pets, activities, weekStart) : undefined),
    [pets, activities, weekStart],
  );

  function toggle(petId: string) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(petId)) {
        next.delete(petId);
      } else {
        next.add(petId);
      }
      return next;
    });
  }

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

  if (groups === undefined) return <LoadingState />;

  if (groups.length === 0) {
    return (
      <EmptyState
        message="Dodaj zwierzę, żeby zobaczyć podsumowanie tygodnia."
        actionLabel="Dodaj zwierzę"
        onAction={() => router.push('/pet/form')}
      />
    );
  }

  const isCurrentWeek = weekStart.getTime() >= startOfWeek(new Date()).getTime();
  const total = groups.reduce((sum, group) => sum + group.activities.length, 0);

  return (
    <FlatList
      data={groups}
      extraData={expanded}
      keyExtractor={(group) => group.petId}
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
          <Text style={styles.total}>Wykonane czynności w tym tygodniu: {total}</Text>
        </View>
      }
      renderItem={({ item }) => (
        <PetWeekRow group={item} expanded={expanded.has(item.petId)} onToggle={() => toggle(item.petId)} />
      )}
    />
  );
}

type PetWeekRowProps = {
  group: PetGroup;
  expanded: boolean;
  onToggle: () => void;
};

function PetWeekRow({ group, expanded, onToggle }: PetWeekRowProps) {
  const count = group.activities.length;
  const canExpand = count > 0;
  const isOpen = canExpand && expanded;

  return (
    <View style={styles.item}>
      <Pressable
        onPress={onToggle}
        disabled={!canExpand}
        accessibilityRole="button"
        accessibilityLabel={`${group.petName}, czynności: ${count}`}
        accessibilityState={canExpand ? { expanded: isOpen } : { disabled: true }}
        style={({ pressed }) => [styles.itemHeader, pressed && styles.itemPressed]}>
        <Text style={styles.petName}>{group.petName}</Text>
        <View style={styles.countBox}>
          <Text style={styles.count}>{count}</Text>
          {canExpand ? <Text style={styles.chevron}>{isOpen ? '▾' : '▸'}</Text> : null}
        </View>
      </Pressable>
      {isOpen ? (
        <View style={styles.details}>
          {group.activities.map((activity) => (
            <View key={activity.id} style={styles.detail}>
              <View style={styles.detailHeader}>
                <Text style={styles.detailKind}>{ACTIVITY_KIND_LABELS[activity.kind]}</Text>
                <Text style={styles.detailDate}>{formatDateTime(activity.date)}</Text>
              </View>
              <Text style={styles.detailDescription}>{activity.description}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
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
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  itemHeader: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  itemPressed: { opacity: 0.85 },
  petName: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, flexShrink: 1 },
  countBox: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  count: { fontSize: fontSize.lg, fontWeight: '600', color: colors.primary },
  chevron: { fontSize: fontSize.lg, color: colors.textMuted },
  details: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  detail: { paddingTop: spacing.md, gap: spacing.xs },
  detailHeader: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.sm },
  detailKind: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
  detailDate: { fontSize: fontSize.sm, color: colors.textMuted },
  detailDescription: { fontSize: fontSize.sm, color: colors.text },
});
