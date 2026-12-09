import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';

import { Colors } from '@/constants/theme';
import { migrateDbIfNeeded } from '@/db/migrate';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="placard.db" onInit={migrateDbIfNeeded}>
      <Stack screenOptions={{ headerTintColor: Colors.text, headerShadowVisible: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="produit/nouveau"
          options={{ presentation: 'modal', title: 'Nouveau produit' }}
        />
        <Stack.Screen
          name="scanner"
          options={{ presentation: 'fullScreenModal', title: 'Scanner un produit' }}
        />
      </Stack>
    </SQLiteProvider>
  );
}
