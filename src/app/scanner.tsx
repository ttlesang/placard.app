import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { addItem, getHouseholdId } from '@/db/items';
import { findProductByBarcode, saveOffProduct } from '@/db/products';
import { fetchProductByBarcode } from '@/services/openfoodfacts';

type Status = { kind: 'idle' } | { kind: 'looking' } | { kind: 'error'; message: string };

export default function ScannerScreen() {
  const db = useSQLiteContext();
  const params = useLocalSearchParams<{ target?: string }>();
  const target = params.target === 'basket' ? 'basket' : 'pantry';
  const [permission, requestPermission] = useCameraPermissions();
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  // The camera fires many events per second: handle one barcode at a time.
  const busy = useRef(false);

  const handleBarcode = async (barcode: string) => {
    if (busy.current) return;
    busy.current = true;
    setStatus({ kind: 'looking' });
    try {
      const householdId = await getHouseholdId(db);
      const known = await findProductByBarcode(db, householdId, barcode);
      if (known) {
        await addItem(db, known.id, target);
        router.back();
        return;
      }
      const off = await fetchProductByBarcode(barcode);
      if (off) {
        await addItem(db, await saveOffProduct(db, householdId, off), target);
        router.back();
        return;
      }
      router.replace({ pathname: '/produit/nouveau', params: { barcode, target } });
    } catch {
      setStatus({
        kind: 'error',
        message: 'Impossible de joindre Open Food Facts. Vérifie ta connexion et réessaie.',
      });
      busy.current = false;
    }
  };

  const close = (
    <Pressable
      style={[styles.close, { top: insets.top + Spacing.two }]}
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Fermer le scanner"
      hitSlop={12}>
      <Text style={styles.closeText}>Fermer</Text>
    </Pressable>
  );

  if (!permission) return <View style={styles.center}>{close}</View>;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>
          Placard a besoin de la caméra pour lire les codes-barres. Les images ne quittent pas ton
          téléphone.
        </Text>
        <Pressable style={styles.button} accessibilityRole="button" onPress={requestPermission}>
          <Text style={styles.buttonText}>Autoriser la caméra</Text>
        </Pressable>
        {close}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={status.kind === 'idle' ? (r) => handleBarcode(r.data) : undefined}
      />
      {close}
      <View style={styles.footer}>
        {status.kind === 'looking' && <Text style={styles.footerText}>Recherche du produit…</Text>}
        {status.kind === 'idle' && (
          <Text style={styles.footerText}>Vise le code-barres du produit.</Text>
        )}
        {status.kind === 'error' && (
          <>
            <Text style={styles.footerText}>{status.message}</Text>
            <Pressable
              style={styles.button}
              accessibilityRole="button"
              onPress={() => setStatus({ kind: 'idle' })}>
              <Text style={styles.buttonText}>Réessayer</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
    backgroundColor: Colors.background,
  },
  message: { fontSize: 16, color: Colors.text, textAlign: 'center' },
  footer: {
    position: 'absolute',
    left: Spacing.four,
    right: Spacing.four,
    bottom: Spacing.five,
    padding: Spacing.three,
    borderRadius: 14,
    backgroundColor: Colors.background,
    gap: Spacing.two,
  },
  close: {
    position: 'absolute',
    left: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 999,
    backgroundColor: Colors.background,
  },
  closeText: { fontSize: 16, fontWeight: '600', color: Colors.text },
  footerText: { fontSize: 16, color: Colors.text, textAlign: 'center' },
  button: {
    backgroundColor: Colors.text,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
  },
  buttonText: { color: Colors.background, fontSize: 16, fontWeight: '600' },
});
