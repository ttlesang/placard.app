import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Colors, Spacing } from '@/constants/theme';

/**
 * Recipe ideas come from the user's own AI, never from a Placard server:
 * 1. the on-device model (Apple Foundation Models, Gemini Nano) when available;
 * 2. otherwise a "Demander à mon IA" button that shares a ready-made prompt;
 * 3. and the user's own recipes in every case.
 */
export default function TonightScreen() {
  return (
    <Screen title="Ce soir ?">
      <View style={styles.card}>
        <Text style={styles.kicker}>Bientôt</Text>
        <Text style={styles.heading}>Des idées avec ce que tu as déjà</Text>
        <Text style={styles.body}>
          Placard proposera des plats à partir de ton placard, en commençant par ce qui est à
          finir. Les idées viendront de l&apos;IA de ton téléphone ou de tes propres recettes.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.accentSoft,
    borderRadius: 14,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  kicker: { color: Colors.accent, fontSize: 15, fontWeight: '600' },
  heading: { color: Colors.text, fontSize: 20, fontWeight: '700' },
  body: { color: Colors.textSecondary, fontSize: 16, lineHeight: 22 },
});
