import { router } from 'expo-router';
import { useMemo } from 'react';
import { SectionList, StyleSheet, Text } from 'react-native';
import { ActivityListItem } from '../../components/ActivityListItem';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { colors, fontSize, spacing } from '../../constants/theme';
import { groupPlanned } from '../../domain/activityStatus';
import type { CareActivityWithPet } from '../../domain/types';
import { useActivities } from '../../hooks/useActivities';

type PlanSection = {
  title: string;
  overdue: boolean;
  data: CareActivityWithPet[];
};

function openPlannedForm() {
  router.push({ pathname: '/activity/form', params: { status: 'planned' } });
}

export default function PlanScreen() {
  const { data, loading, error, reload } = useActivities();

  const sections = useMemo<PlanSection[] | undefined>(() => {
    if (!data) return undefined;
    const { overdue, upcoming } = groupPlanned(data, new Date());
    const all: PlanSection[] = [
      { title: 'Zaległe', overdue: true, data: overdue },
      { title: 'Nadchodzące', overdue: false, data: upcoming },
    ];
    return all.filter((section) => section.data.length > 0);
  }, [data]);

  if (data === undefined) {
    if (error) {
      return <EmptyState message="Nie udało się wczytać planu." actionLabel="Spróbuj ponownie" onAction={reload} />;
    }
    if (loading) return <LoadingState />;
  }

  if (!sections || sections.length === 0) {
    return (
      <EmptyState
        message="Nie masz zaplanowanych czynności."
        actionLabel="Zaplanuj czynność"
        onAction={openPlannedForm}
      />
    );
  }

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      style={styles.background}
      contentContainerStyle={styles.list}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => (
        <Text accessibilityRole="header" style={[styles.sectionTitle, section.overdue && styles.sectionTitleOverdue]}>
          {section.title} ({section.data.length})
        </Text>
      )}
      renderItem={({ item, section }) => <ActivityListItem activity={item} overdue={section.overdue} />}
    />
  );
}

const styles = StyleSheet.create({
  background: { backgroundColor: colors.background },
  list: { padding: spacing.lg, gap: spacing.md },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text },
  sectionTitleOverdue: { color: colors.danger },
});
