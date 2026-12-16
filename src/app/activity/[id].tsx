import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../components/EmptyState';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, fontSize, radius, spacing } from '../../constants/theme';
import { isOverdue } from '../../domain/activityStatus';
import { formatDateTime } from '../../domain/dates';
import { ACTIVITY_KIND_LABELS, ACTIVITY_STATUS_LABELS, type CareActivityWithPet } from '../../domain/types';
import { useActivity } from '../../hooks/useActivities';
import { showFlashMessage } from '../../hooks/useFlashMessage';
import { useServices } from '../../hooks/useServices';
import { ACTIVITY_NOT_FOUND_MESSAGE } from '../../services/activityService';
import { DELETE_FAILED_MESSAGE, SAVE_FAILED_MESSAGE } from '../../services/result';

const TITLE = 'Szczegóły czynności';

export default function ActivityDetailsScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  const { data, loading, error, reload } = useActivity(id);
  const { activities } = useServices();
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);
  const [marking, setMarking] = useState(false);
  const markingRef = useRef(false);

  function confirmDelete(activity: CareActivityWithPet) {
    Alert.alert(
      'Usunąć czynność?',
      `${ACTIVITY_KIND_LABELS[activity.kind]}, ${activity.petName}, ${formatDateTime(activity.date)}. Tej operacji nie można cofnąć.`,
      [
        { text: 'Anuluj', style: 'cancel' },
        { text: 'Usuń', style: 'destructive', onPress: () => void handleDelete(activity.id) },
      ],
      { cancelable: true },
    );
  }

  async function handleDelete(activityId: string) {
    if (deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);

    const result = await activities.remove(activityId);

    if (result.ok) {
      showFlashMessage('Usunięto czynność.');
      router.back();
      return;
    }

    deletingRef.current = false;
    setDeleting(false);
    Alert.alert('Nie udało się usunąć', result.errors.form ?? DELETE_FAILED_MESSAGE);
    reload();
  }

  async function handleMarkDone(activityId: string) {
    if (markingRef.current) return;
    markingRef.current = true;
    setMarking(true);

    const result = await activities.markDone(activityId);

    markingRef.current = false;
    setMarking(false);
    if (result.ok) {
      showFlashMessage('Oznaczono jako wykonaną.');
    } else {
      Alert.alert('Nie udało się zapisać', result.errors.form ?? SAVE_FAILED_MESSAGE);
    }
    reload();
  }

  let content: ReactNode;
  if (data === undefined) {
    content = error ? (
      <EmptyState message="Nie udało się wczytać czynności." actionLabel="Spróbuj ponownie" onAction={reload} />
    ) : loading ? (
      <LoadingState />
    ) : null;
  } else if (data === null) {
    content = <EmptyState message={ACTIVITY_NOT_FOUND_MESSAGE} />;
  } else {
    const planned = data.status === 'planned';
    const statusText = isOverdue(data, new Date()) ? 'Zaplanowana, termin minął' : ACTIVITY_STATUS_LABELS[data.status];
    const busy = deleting || marking;
    content = (
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={styles.screen}
        contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <DetailRow label="Status" value={statusText} />
          <DetailRow label="Rodzaj" value={ACTIVITY_KIND_LABELS[data.kind]} />
          <DetailRow label="Zwierzę" value={data.petName} />
          <DetailRow label={planned ? 'Termin' : 'Data i godzina'} value={formatDateTime(data.date)} />
          <DetailRow label="Opis" value={data.description} />
        </View>
        <View style={styles.actions}>
          {planned ? (
            <PrimaryButton
              label={marking ? 'Zapisywanie…' : 'Oznacz jako wykonaną'}
              onPress={() => void handleMarkDone(data.id)}
              disabled={busy}
            />
          ) : null}
          <PrimaryButton
            label="Edytuj"
            accessibilityLabel="Edytuj czynność"
            variant="secondary"
            onPress={() => router.push({ pathname: '/activity/form', params: { id: data.id } })}
            disabled={busy}
          />
          <PrimaryButton
            label={deleting ? 'Usuwanie…' : 'Usuń'}
            accessibilityLabel="Usuń czynność"
            variant="danger"
            onPress={() => confirmDelete(data)}
            disabled={busy}
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: TITLE }} />
      {content}
    </>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  card: {
    padding: spacing.lg,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.lg,
  },
  actions: { gap: spacing.md },
  row: { gap: spacing.xs },
  label: { fontSize: fontSize.sm, fontWeight: '600', color: colors.textMuted },
  value: { fontSize: fontSize.md, color: colors.text },
});
