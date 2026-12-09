import { NativeTabs } from 'expo-router/native-tabs';

import { Colors } from '@/constants/theme';

export default function TabsLayout() {
  return (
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
  );
}
