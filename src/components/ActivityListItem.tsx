import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../constants/theme';
import { formatDateTime } from '../domain/dates';
import { ACTIVITY_KIND_LABELS, type CareActivityWithPet } from '../domain/types';

type ActivityListItemProps = {
  activity: CareActivityWithPet;
  overdue?: boolean;
};

export function ActivityListItem({ activity, overdue = false }: ActivityListItemProps) {
  const kindLabel = ACTIVITY_KIND_LABELS[activity.kind];
  const dateText = overdue ? `Zaległa: ${formatDateTime(activity.date)}` : formatDateTime(activity.date);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${kindLabel}, ${activity.petName}, ${dateText}`}
      onPress={() => router.push({ pathname: '/activity/[id]', params: { id: activity.id } })}
      style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemTitle}>{kindLabel}</Text>
        <Text style={[styles.itemDate, overdue && styles.itemDateOverdue]}>{dateText}</Text>
      </View>
      <Text style={styles.itemPet}>{activity.petName}</Text>
      <Text style={styles.itemDescription} numberOfLines={2}>
        {activity.description}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    padding: spacing.lg,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  itemPressed: { opacity: 0.85 },
  itemHeader: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.sm },
  itemTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, flexShrink: 1 },
  itemDate: { fontSize: fontSize.sm, color: colors.textMuted },
  itemDateOverdue: { color: colors.danger, fontWeight: '600' },
  itemPet: { marginTop: spacing.xs, fontSize: fontSize.sm, color: colors.primary },
  itemDescription: { marginTop: spacing.xs, fontSize: fontSize.sm, color: colors.textMuted },
});
