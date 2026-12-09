import { NativeTabs } from 'expo-router/native-tabs';
import { SQLiteProvider } from 'expo-sqlite';

import { Colors } from '@/constants/theme';
import { migrateDbIfNeeded } from '@/db/migrate';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="placard.db" onInit={migrateDbIfNeeded}>
      <NativeTabs tintColor={Colors.accent}>
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>Le placard</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="cabinet" md="kitchen" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="cabas">
          <NativeTabs.Trigger.Label>Le cabas</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="basket" md="shopping_basket" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="ce-soir">
          <NativeTabs.Trigger.Label>Ce soir ?</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="fork.knife" md="restaurant" />
        </NativeTabs.Trigger>
      </NativeTabs>
    </SQLiteProvider>
  );
}
