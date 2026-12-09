import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ProductIcon } from '@/components/product-icon';
import { Colors, Spacing, ZoneColors } from '@/constants/theme';
import { CATEGORY_SEEDS } from '@/db/categories';
import { addItem, getHouseholdId } from '@/db/items';
import { type ProductSummary, saveOffProduct, searchLocalProducts } from '@/db/products';
import { categoryFromOffTags } from '@/domain/categorize';
import { groupByName, nameKey } from '@/domain/names';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { type OffProduct, searchProducts } from '@/services/openfoodfacts';

type Target = 'pantry' | 'basket';

type Props = {
  placeholder: string;
  target: Target;
  onAdded: () => void;
};

/** Open Food Facts allows 10 searches a minute: wait for a pause and 3 letters. */
const OFF_MIN_LENGTH = 3;
const OFF_DEBOUNCE_MS = 600;
const EMPTY_REMOTE = { query: '', products: [] as OffProduct[] };

/**
 * Type a name: products already on the phone come first, then Open Food Facts,
 * then "Créer …" for anything else. The barcode button opens the scanner.
 */
export function ProductSearch({ placeholder, target, onAdded }: Props) {
  const db = useSQLiteContext();
  const [query, setQuery] = useState('');
  const [local, setLocal] = useState<ProductSummary[]>([]);
  const [remote, setRemote] = useState<{ query: string; products: OffProduct[] }>(EMPTY_REMOTE);
  const debounced = useDebouncedValue(query.trim(), OFF_DEBOUNCE_MS);
  const name = query.trim();

  useEffect(() => {
    let active = true;
    (async () => {
      const householdId = await getHouseholdId(db);
      const rows = await searchLocalProducts(db, householdId, name);
      if (active) setLocal(rows);
    })();
    return () => {
      active = false;
    };
  }, [db, name]);

  useEffect(() => {
    if (debounced.length < OFF_MIN_LENGTH) return;
    const controller = new AbortController();
    searchProducts(debounced, controller.signal)
      .then((products) => setRemote({ query: debounced, products }))
      .catch(() => {
        // Offline or rate-limited: local results and "Créer" still work.
        if (!controller.signal.aborted) setRemote({ query: debounced, products: [] });
      });
    return () => controller.abort();
  }, [debounced]);

  const searchesRemote = name.length >= OFF_MIN_LENGTH;
  const remoteProducts = searchesRemote && remote.query === name ? remote.products : [];
  const loading = searchesRemote && remote.query !== name;

  const reset = () => {
    setQuery('');
    setLocal([]);
    setRemote(EMPTY_REMOTE);
  };

  const addProduct = async (productId: string) => {
    await addItem(db, productId, target);
    reset();
    onAdded();
  };

  const key = nameKey(name);
  const exactLocal = local.find((p) => p.key === key);
  const suggestions = groupByName(remoteProducts, name, new Set(local.map((p) => p.key)));

  const addFromOff = async (suggestion: { name: string; categoriesTags: string[] }) => {
    const householdId = await getHouseholdId(db);
    await addProduct(await saveOffProduct(db, householdId, suggestion));
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
          placeholderTextColor={Colors.textSecondary}
          returnKeyType="done"
          autoCapitalize="sentences"
          autoCorrect={false}
          onSubmitEditing={() => {
            const exactRemote = suggestions.find((s) => s.key === key);
            if (exactLocal) addProduct(exactLocal.id);
            else if (exactRemote) addFromOff(exactRemote);
            else if (name) router.push({ pathname: '/produit/nouveau', params: { name, target } });
          }}
        />
        <Pressable
          style={styles.scan}
          accessibilityRole="button"
          accessibilityLabel="Scanner un code-barres"
          onPress={() => router.push({ pathname: '/scanner', params: { target } })}>
          <Text style={styles.scanText}>Scan</Text>
        </Pressable>
      </View>

      {name.length > 0 && (
        <View style={styles.results}>
          {local.map((p) => (
            <Suggestion
              key={p.id}
              title={p.name}
              categoryId={p.categoryId}
              color={ZoneColors[p.zone]}
              onPress={() => addProduct(p.id)}
            />
          ))}
          {suggestions.map((s) => {
            const categoryId = categoryFromOffTags(s.categoriesTags);
            return (
              <Suggestion
                key={s.key}
                title={s.name}
                categoryId={categoryId}
                color={ZoneColors[zoneOf(categoryId)]}
                onPress={() => addFromOff(s)}
              />
            );
          })}
          {loading && <ActivityIndicator style={styles.loader} color={Colors.textSecondary} />}
          {!exactLocal && !suggestions.some((s) => s.key === key) && (
            <Suggestion
              title={`Créer « ${name} »`}
              subtitle="Produit perso"
              iconName={name}
              categoryId="autre"
              color={Colors.accentSoft}
              onPress={() =>
                router.push({ pathname: '/produit/nouveau', params: { name, target } })
              }
            />
          )}
          {suggestions.length > 0 && (
            <Text style={styles.attribution}>Données Open Food Facts, licence ODbL</Text>
          )}
        </View>
      )}
    </View>
  );
}

function zoneOf(categoryId: string) {
  return CATEGORY_SEEDS.find((c) => c.id === categoryId)?.zone ?? 'epicerie';
}

function Suggestion(props: {
  title: string;
  subtitle?: string;
  categoryId: string;
  color: string;
  iconName?: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.suggestion} onPress={props.onPress} accessibilityRole="button">
      <ProductIcon
        name={props.iconName ?? props.title}
        categoryId={props.categoryId}
        background={props.color}
        size={32}
      />
      <View style={styles.suggestionText}>
        <Text style={styles.suggestionTitle} numberOfLines={1}>
          {props.title}
        </Text>
        {props.subtitle ? (
          <Text style={styles.suggestionSubtitle} numberOfLines={1}>
            {props.subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.three },
  inputRow: { flexDirection: 'row', gap: Spacing.two },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.text,
  },
  scan: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    justifyContent: 'center',
  },
  scanText: { fontSize: 15, color: Colors.text, fontWeight: '600' },
  results: {
    marginTop: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    overflow: 'hidden',
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  suggestionText: { flexShrink: 1 },
  suggestionTitle: { fontSize: 16, color: Colors.text },
  suggestionSubtitle: { fontSize: 13, color: Colors.textSecondary },
  loader: { paddingVertical: Spacing.two },
  attribution: {
    fontSize: 12,
    color: Colors.textSecondary,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
});
