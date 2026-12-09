import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ProductIcon } from '@/components/product-icon';
import { Colors, Spacing, ZoneColors, ZoneLabels, ZoneOrder } from '@/constants/theme';
import { CATEGORY_SEEDS, DEFAULT_CATEGORY_ID } from '@/db/categories';
import { addItem, getHouseholdId } from '@/db/items';
import { getOrCreateProduct } from '@/db/products';

/**
 * Custom product, in the spirit of Bring!: a name and a category, nothing more.
 * The product is then suggested like any other.
 */
export default function NewProductScreen() {
  const db = useSQLiteContext();
  const params = useLocalSearchParams<{ name?: string; barcode?: string; target?: string }>();
  const target = params.target === 'basket' ? 'basket' : 'pantry';
  const [name, setName] = useState(params.name ?? '');
  const [categoryId, setCategoryId] = useState(DEFAULT_CATEGORY_ID);
  const canSave = name.trim().length > 0;

  const save = async () => {
    if (!canSave) return;
    const householdId = await getHouseholdId(db);
    const productId = await getOrCreateProduct(db, householdId, {
      name,
      categoryId,
      barcode: params.barcode,
      source: 'custom',
    });
    await addItem(db, productId, target);
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {params.barcode ? (
        <Text style={styles.note}>
          Ce code-barres n&apos;est pas dans Open Food Facts. Donne un nom au produit, Placard le
          reconnaîtra la prochaine fois.
        </Text>
      ) : null}

      <Text style={styles.label}>Nom</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Ex. : sauce tomate maison"
        placeholderTextColor={Colors.textSecondary}
        autoFocus={!params.name}
        autoCapitalize="sentences"
      />

      <Text style={styles.label}>Catégorie</Text>
      {ZoneOrder.map((zone) => (
        <View key={zone} style={styles.zone}>
          <Text style={styles.zoneLabel}>{ZoneLabels[zone]}</Text>
          <View style={styles.chips}>
            {CATEGORY_SEEDS.filter((c) => c.zone === zone).map((c) => {
              const selected = c.id === categoryId;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => setCategoryId(c.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[
                    styles.chip,
                    { backgroundColor: ZoneColors[zone] },
                    selected && styles.chipSelected,
                  ]}>
                  <ProductIcon
                    name=""
                    categoryId={c.id}
                    background="transparent"
                    size={22}
                  />
                  <Text style={styles.chipText}>{c.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      <Pressable
        style={[styles.button, !canSave && styles.buttonDisabled]}
        disabled={!canSave}
        accessibilityRole="button"
        onPress={save}>
        <Text style={styles.buttonText}>
          {target === 'basket' ? 'Ajouter au cabas' : 'Ajouter au placard'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.four, paddingBottom: 64, backgroundColor: Colors.background },
  note: { fontSize: 15, color: Colors.textSecondary, marginBottom: Spacing.three },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: Spacing.three,
    marginBottom: Spacing.two,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.text,
  },
  zone: { marginBottom: Spacing.three },
  zoneLabel: { fontSize: 14, color: Colors.textSecondary, marginBottom: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chipSelected: { borderColor: Colors.accent },
  chipText: { fontSize: 15, color: Colors.text },
  button: {
    marginTop: Spacing.four,
    backgroundColor: Colors.text,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: Colors.background, fontSize: 16, fontWeight: '600' },
});
