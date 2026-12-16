import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { EmptyState } from '../components/EmptyState';
import { FlashBanner } from '../components/FlashBanner';
import { DATABASE_NAME, migrateDatabase } from '../data/database';

export default function RootLayout() {
  const [databaseFailed, setDatabaseFailed] = useState(false);

  if (databaseFailed) {
    return <EmptyState message="Nie udało się otworzyć bazy danych. Zamknij aplikację i uruchom ją ponownie." />;
  }

  return (
    <SQLiteProvider
      databaseName={DATABASE_NAME}
      onInit={migrateDatabase}
      onError={(error) => {
        console.error('Błąd inicjalizacji bazy danych', error);
        setDatabaseFailed(true);
      }}>
      <View style={styles.root}>
        <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'PetCare' }} />
        </Stack>
        <FlashBanner />
      </View>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
