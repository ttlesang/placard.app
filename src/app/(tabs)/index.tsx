import { useSQLiteContext } from 'expo-sqlite';
import { Fragment } from 'react';
import { StyleSheet, Text } from 'react-native';

import { ItemRow } from '@/components/item-row';
import { QuickAdd } from '@/components/quick-add';
import { Screen, SectionHeader } from '@/components/screen';
import { Colors, ZoneLabels, ZoneOrder } from '@/constants/theme';
import { quickAdd, setStatus } from '@/db/items';
import { todayIso } from '@/domain/alerts';
import { useItems } from '@/hooks/use-items';

export default function PantryScreen() {
  const db = useSQLiteContext();
  const { items, reload } = useItems(['pantry']);
  const today = todayIso();

  return (
    <Screen title="Le placard">
      <QuickAdd
        placeholder="Ajouter un produit"
        onSubmit={async (name) => {
          await quickAdd(db, name, 'pantry');
          await reload();
        }}
      />

      {items.length === 0 && (
        <Text style={styles.empty}>Ton placard est vide. Ajoute ce que tu as sous la main.</Text>
      )}

      {ZoneOrder.map((zone) => {
        const zoneItems = items.filter((i) => i.zone === zone);
        if (zoneItems.length === 0) return null;
        return (
          <Fragment key={zone}>
            <SectionHeader label={ZoneLabels[zone]} count={zoneItems.length} />
            {zoneItems.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                today={today}
                onLongPress={async () => {
                  // Finished: it goes straight to the basket.
                  await setStatus(db, item.id, 'basket');
                  await reload();
                }}
              />
            ))}
          </Fragment>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { color: Colors.textSecondary, fontSize: 16 },
});
