import { useSQLiteContext } from 'expo-sqlite';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { QuickAdd } from '@/components/quick-add';
import { Screen } from '@/components/screen';
import { Colors, Spacing } from '@/constants/theme';
import { quickAdd, setStatus, storeCheckedItems } from '@/db/items';
import { useItems } from '@/hooks/use-items';

export default function BasketScreen() {
  const db = useSQLiteContext();
  const { items, reload } = useItems(['basket', 'checked']);
  const checkedCount = items.filter((i) => i.status === 'checked').length;

  return (
    <Screen title="Le cabas">
      <QuickAdd
        placeholder="Ajouter au cabas"
        onSubmit={async (name) => {
          await quickAdd(db, name, 'basket');
          await reload();
        }}
      />

      {items.length === 0 && (
        <Text style={styles.empty}>Rien à acheter. Ce qui se vide au placard arrivera ici.</Text>
      )}

      {items.map((item) => {
        const checked = item.status === 'checked';
        return (
          <Pressable
            key={item.id}
            style={styles.row}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            onPress={async () => {
              await setStatus(db, item.id, checked ? 'basket' : 'checked');
              await reload();
            }}>
            <View style={[styles.dot, checked && styles.dotChecked]} />
            <Text style={[styles.name, checked && styles.nameChecked]}>{item.name}</Text>
          </Pressable>
        );
      })}

      {checkedCount > 0 && (
        <Pressable
          style={styles.button}
          accessibilityRole="button"
          onPress={async () => {
            await storeCheckedItems(db);
            await reload();
          }}>
          <Text style={styles.buttonText}>
            Ranger {checkedCount} produit{checkedCount > 1 ? 's' : ''} au placard
          </Text>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { color: Colors.textSecondary, fontSize: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.basket },
  dotChecked: { backgroundColor: Colors.border },
  name: { fontSize: 17, color: Colors.text },
  nameChecked: { color: Colors.textSecondary, textDecorationLine: 'line-through' },
  button: {
    marginTop: Spacing.four,
    backgroundColor: Colors.text,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: { color: Colors.background, fontSize: 16, fontWeight: '600' },
});
