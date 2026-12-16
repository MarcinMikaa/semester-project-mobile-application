import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fontSize, radius, spacing, TOUCH_TARGET } from '../constants/theme';
import { countActiveFilters, type ActivityFilters } from '../domain/activityFilters';
import { ACTIVITY_KINDS, ACTIVITY_KIND_LABELS, isActivityKind, type Pet } from '../domain/types';
import { ChoiceChips } from './ChoiceChips';
import { PrimaryButton } from './PrimaryButton';

const ALL = 'all';

const KIND_OPTIONS = [
  { value: ALL, label: 'Wszystkie' },
  ...ACTIVITY_KINDS.map((kind) => ({ value: kind, label: ACTIVITY_KIND_LABELS[kind] })),
];

type ActivityFiltersPanelProps = {
  filters: ActivityFilters;
  onChange: (filters: ActivityFilters) => void;
  pets: readonly Pet[];
  resultCount: number;
  totalCount: number;
};

export function ActivityFiltersPanel({ filters, onChange, pets, resultCount, totalCount }: ActivityFiltersPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const activeCount = countActiveFilters(filters);

  function update(patch: Partial<ActivityFilters>) {
    onChange({ ...filters, ...patch });
  }

  const petOptions = [{ value: ALL, label: 'Wszystkie' }, ...pets.map((pet) => ({ value: pet.id, label: pet.name }))];
  const filtersLabel = expanded ? 'Ukryj filtry' : activeCount > 0 ? `Filtry (${activeCount})` : 'Filtry';

  return (
    <View style={styles.container}>
      <TextInput
        value={filters.query}
        onChangeText={(query) => update({ query })}
        placeholder="Szukaj w opisie"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Szukaj w opisie"
        returnKeyType="search"
        autoCorrect={false}
        style={styles.search}
      />
      <View style={styles.row}>
        <View style={styles.rowItem}>
          <PrimaryButton label={filtersLabel} variant="secondary" onPress={() => setExpanded((value) => !value)} />
        </View>
        <View style={styles.rowItem}>
          <PrimaryButton
            label={filters.sort === 'newest' ? 'Najnowsze' : 'Najstarsze'}
            accessibilityLabel={`Sortowanie: ${filters.sort === 'newest' ? 'od najnowszych' : 'od najstarszych'}`}
            variant="secondary"
            onPress={() => update({ sort: filters.sort === 'newest' ? 'oldest' : 'newest' })}
          />
        </View>
      </View>
      {expanded ? (
        <View style={styles.filters}>
          <ChoiceChips
            label="Zwierzę"
            options={petOptions}
            selected={filters.petId ?? ALL}
            onSelect={(value) => update({ petId: value === ALL ? null : value })}
          />
          <ChoiceChips
            label="Rodzaj czynności"
            options={KIND_OPTIONS}
            selected={filters.kind ?? ALL}
            onSelect={(value) => update({ kind: isActivityKind(value) ? value : null })}
          />
        </View>
      ) : null}
      {resultCount !== totalCount ? (
        <Text style={styles.resultCount} accessibilityLiveRegion="polite">
          Wyniki: {resultCount} z {totalCount}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md, marginBottom: spacing.md },
  search: {
    minHeight: TOUCH_TARGET,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.controlBorder,
    borderRadius: radius,
    backgroundColor: colors.surface,
    fontSize: fontSize.md,
    color: colors.text,
  },
  row: { flexDirection: 'row', gap: spacing.md },
  rowItem: { flex: 1 },
  filters: { paddingTop: spacing.xs },
  resultCount: { fontSize: fontSize.sm, color: colors.textMuted },
});
