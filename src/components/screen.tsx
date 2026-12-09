import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';

export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function SectionHeader({ label, count }: { label: string; count?: number }) {
  return (
    <Text style={styles.section}>
      {label}
      {count != null ? `  ·  ${count}` : ''}
    </Text>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.four, paddingBottom: 120 },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.four,
  },
  section: {
    marginTop: Spacing.four,
    marginBottom: Spacing.one,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
});
