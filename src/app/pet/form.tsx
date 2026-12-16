import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { ErrorBanner } from '../../components/ErrorBanner';
import { FormField } from '../../components/FormField';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, spacing } from '../../constants/theme';
import type { PetInput } from '../../domain/types';
import { PET_NAME_MAX_LENGTH, PET_SPECIES_MAX_LENGTH, type ValidationErrors } from '../../domain/validation';
import { showFlashMessage } from '../../hooks/useFlashMessage';
import { useServices } from '../../hooks/useServices';
import { DELETE_FAILED_MESSAGE } from '../../services/result';

type PetFormErrors = ValidationErrors<keyof PetInput | 'form'>;
type BusyState = 'saving' | 'deleting' | null;

export default function PetFormScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const petId = typeof params.id === 'string' && params.id.length > 0 ? params.id : null;

  const { pets } = useServices();
  const [values, setValues] = useState<PetInput>({ name: '', species: '' });
  const [loadedName, setLoadedName] = useState<string | null>(null);
  const [errors, setErrors] = useState<PetFormErrors>({});
  const [loading, setLoading] = useState(petId !== null);
  const [busy, setBusy] = useState<BusyState>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    if (petId === null) return;
    let active = true;

    pets
      .getById(petId)
      .then((pet) => {
        if (!active) return;
        if (pet) {
          setValues({ name: pet.name, species: pet.species });
          setLoadedName(pet.name);
        } else {
          setErrors({ form: 'Nie znaleziono zwierzęcia.' });
        }
      })
      .catch((error: unknown) => {
        console.error('Nie udało się wczytać zwierzęcia', error);
        if (active) setErrors({ form: 'Nie udało się wczytać danych zwierzęcia.' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [petId, pets]);

  function setField<K extends keyof PetInput>(field: K, value: PetInput[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
  }

  async function handleSave() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy('saving');

    const result = petId === null ? await pets.create(values) : await pets.update(petId, values);

    if (result.ok) {
      showFlashMessage(petId === null ? 'Dodano zwierzę.' : 'Zapisano zmiany.');
      router.back();
      return;
    }

    busyRef.current = false;
    setBusy(null);
    setErrors(result.errors);
  }

  function confirmDelete(id: string, name: string) {
    Alert.alert(
      'Usunąć zwierzę?',
      `Zwierzę ${name} zostanie usunięte. Tej operacji nie można cofnąć.`,
      [
        { text: 'Anuluj', style: 'cancel' },
        { text: 'Usuń', style: 'destructive', onPress: () => void handleDelete(id) },
      ],
      { cancelable: true },
    );
  }

  async function handleDelete(id: string) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy('deleting');

    const result = await pets.remove(id);

    if (result.ok) {
      showFlashMessage('Usunięto zwierzę.');
      router.back();
      return;
    }

    busyRef.current = false;
    setBusy(null);
    Alert.alert('Nie można usunąć zwierzęcia', result.errors.form ?? DELETE_FAILED_MESSAGE);
  }

  const title = petId === null ? 'Nowe zwierzę' : 'Edycja zwierzęcia';

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title }} />
        <LoadingState />
      </>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <ErrorBanner message={errors.form} />
        <FormField
          label="Imię"
          value={values.name}
          onChangeText={(name) => setField('name', name)}
          error={errors.name}
          maxLength={PET_NAME_MAX_LENGTH}
          autoCapitalize="words"
          placeholder="np. Burek"
        />
        <FormField
          label="Gatunek"
          value={values.species}
          onChangeText={(species) => setField('species', species)}
          error={errors.species}
          maxLength={PET_SPECIES_MAX_LENGTH}
          placeholder="np. pies"
        />
        <View style={styles.actions}>
          <PrimaryButton
            label={busy === 'saving' ? 'Zapisywanie…' : 'Zapisz'}
            onPress={handleSave}
            disabled={busy !== null}
          />
          {petId !== null && loadedName !== null ? (
            <PrimaryButton
              label={busy === 'deleting' ? 'Usuwanie…' : 'Usuń zwierzę'}
              variant="danger"
              onPress={() => confirmDelete(petId, loadedName)}
              disabled={busy !== null}
            />
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  actions: { gap: spacing.md },
});
