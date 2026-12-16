import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { ChoiceChips } from '../../components/ChoiceChips';
import { DateTimeField } from '../../components/DateTimeField';
import { EmptyState } from '../../components/EmptyState';
import { ErrorBanner } from '../../components/ErrorBanner';
import { FormField } from '../../components/FormField';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, spacing } from '../../constants/theme';
import { addDays } from '../../domain/dates';
import {
  ACTIVITY_KINDS,
  ACTIVITY_KIND_LABELS,
  ACTIVITY_STATUSES,
  ACTIVITY_STATUS_LABELS,
  type ActivityInput,
  type ActivityStatus,
} from '../../domain/types';
import {
  ACTIVITY_DESCRIPTION_MAX_LENGTH,
  latestPlannedDate,
  MIN_ACTIVITY_DATE,
  type ValidationErrors,
} from '../../domain/validation';
import { showFlashMessage } from '../../hooks/useFlashMessage';
import { usePets } from '../../hooks/usePets';
import { useServices } from '../../hooks/useServices';
import { ACTIVITY_NOT_FOUND_MESSAGE } from '../../services/activityService';

type ActivityFormErrors = ValidationErrors<keyof ActivityInput | 'form'>;
type LoadState = 'loading' | 'ready' | 'not-found' | 'error';

const KIND_OPTIONS = ACTIVITY_KINDS.map((kind) => ({
  value: kind,
  label: ACTIVITY_KIND_LABELS[kind],
}));

const STATUS_OPTIONS = ACTIVITY_STATUSES.map((status) => ({
  value: status,
  label: ACTIVITY_STATUS_LABELS[status],
}));

function createEmptyValues(status: ActivityStatus): ActivityInput {
  const date = status === 'planned' ? addDays(new Date(), 1) : new Date();
  return { petId: '', kind: null, date, description: '', status };
}

export default function ActivityFormScreen() {
  const params = useLocalSearchParams<{ id?: string; status?: string }>();
  const activityId = typeof params.id === 'string' && params.id.length > 0 ? params.id : null;
  const initialStatus: ActivityStatus = params.status === 'planned' ? 'planned' : 'done';
  const isEdit = activityId !== null;
  const title = isEdit ? 'Edycja czynności' : 'Nowa czynność';

  const { activities } = useServices();
  const petsQuery = usePets();
  const [values, setValues] = useState<ActivityInput>(() => createEmptyValues(initialStatus));
  const [errors, setErrors] = useState<ActivityFormErrors>({});
  const [loadState, setLoadState] = useState<LoadState>(isEdit ? 'loading' : 'ready');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  useEffect(() => {
    if (activityId === null) return;
    let active = true;

    activities
      .getById(activityId)
      .then((activity) => {
        if (!active) return;
        if (!activity) {
          setLoadState('not-found');
          return;
        }
        setValues({
          petId: activity.petId,
          kind: activity.kind,
          date: new Date(activity.date),
          description: activity.description,
          status: activity.status,
        });
        setLoadState('ready');
      })
      .catch((error: unknown) => {
        console.error('Nie udało się wczytać czynności', error);
        if (active) setLoadState('error');
      });

    return () => {
      active = false;
    };
  }, [activityId, activities, loadAttempt]);

  function retryLoad() {
    setLoadState('loading');
    setLoadAttempt((attempt) => attempt + 1);
  }

  function setField<K extends keyof ActivityInput>(field: K, value: ActivityInput[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
  }

  function setStatus(status: ActivityStatus) {
    setValues((current) => {
      const now = new Date();
      const date = status === 'done' && current.date !== null && current.date > now ? now : current.date;
      return { ...current, status, date };
    });
    setErrors((current) => ({ ...current, status: undefined, date: undefined, form: undefined }));
  }

  async function handleSave() {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);

    const result = activityId === null ? await activities.create(values) : await activities.update(activityId, values);

    if (result.ok) {
      const addedMessage = values.status === 'planned' ? 'Zaplanowano czynność.' : 'Dodano czynność.';
      showFlashMessage(isEdit ? 'Zapisano zmiany.' : addedMessage);
      router.back();
      return;
    }

    savingRef.current = false;
    setSaving(false);
    setErrors(result.errors);
  }

  let blockingContent: ReactNode = null;
  if (loadState === 'not-found') {
    blockingContent = <EmptyState message={ACTIVITY_NOT_FOUND_MESSAGE} />;
  } else if (loadState === 'error') {
    blockingContent = (
      <EmptyState message="Nie udało się wczytać czynności." actionLabel="Spróbuj ponownie" onAction={retryLoad} />
    );
  } else if (petsQuery.data === undefined) {
    blockingContent = petsQuery.error ? (
      <EmptyState message="Nie udało się wczytać listy zwierząt." actionLabel="Spróbuj ponownie" onAction={petsQuery.reload} />
    ) : (
      <LoadingState />
    );
  } else if (loadState === 'loading') {
    blockingContent = <LoadingState />;
  } else if (petsQuery.data.length === 0) {
    blockingContent = (
      <EmptyState
        message="Najpierw dodaj zwierzę. Każda czynność musi być przypisana do zwierzęcia."
        actionLabel="Dodaj zwierzę"
        onAction={() => router.push('/pet/form')}
      />
    );
  }

  if (blockingContent !== null || petsQuery.data === undefined) {
    return (
      <>
        <Stack.Screen options={{ title }} />
        {blockingContent}
      </>
    );
  }

  const petOptions = petsQuery.data.map((pet) => ({ value: pet.id, label: pet.name }));

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <ErrorBanner message={errors.form} />
        <ChoiceChips
          label="Status"
          options={STATUS_OPTIONS}
          selected={values.status}
          onSelect={setStatus}
          error={errors.status}
        />
        <ChoiceChips
          label="Zwierzę"
          options={petOptions}
          selected={values.petId === '' ? null : values.petId}
          onSelect={(petId) => setField('petId', petId)}
          error={errors.petId}
        />
        <ChoiceChips
          label="Rodzaj czynności"
          options={KIND_OPTIONS}
          selected={values.kind}
          onSelect={(kind) => setField('kind', kind)}
          error={errors.kind}
        />
        <DateTimeField
          label={values.status === 'planned' ? 'Termin' : 'Data i godzina'}
          value={values.date ?? new Date()}
          onChange={(date) => setField('date', date)}
          minimumDate={MIN_ACTIVITY_DATE}
          maximumDate={values.status === 'planned' ? latestPlannedDate(new Date()) : new Date()}
          error={errors.date}
        />
        <FormField
          label="Opis"
          value={values.description}
          onChangeText={(description) => setField('description', description)}
          error={errors.description}
          maxLength={ACTIVITY_DESCRIPTION_MAX_LENGTH}
          multiline
          placeholder="np. spacer po parku, 30 minut"
          hint="Nie wpisuj danych osobowych, np. numeru telefonu czy adresu."
        />
        <PrimaryButton label={saving ? 'Zapisywanie…' : 'Zapisz'} onPress={handleSave} disabled={saving} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
});
