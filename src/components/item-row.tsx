import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing, ZoneColors } from '@/constants/theme';
import { alertFor } from '@/domain/alerts';
import type { Item } from '@/domain/types';

type Props = {
  item: Item;
  today: string;
  onLongPress?: () => void;
};

function quantityLabel(item: Item): string {
  if (item.quantity == null) return '';
  return item.unit ? `${item.quantity} ${item.unit}` : String(item.quantity);
}

export function ItemRow({ item, today, onLongPress }: Props) {
  const alert = alertFor(item, today);

  return (
    <Pressable
      style={styles.row}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityHint="Appui long pour marquer comme fini">
      {/* Placeholder until the line pictograms are drawn. */}
      <View style={[styles.icon, { backgroundColor: ZoneColors[item.zone] }]}>
        <Text style={styles.iconText}>{item.name.charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={styles.name} numberOfLines={1}>
        {item.name}
      </Text>
      {alert && <Text style={styles.alert}>{alert.label}</Text>}
      <Text style={styles.quantity}>{quantityLabel(item)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    gap: Spacing.three,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 17, color: Colors.text },
  name: { fontSize: 17, color: Colors.text, flexShrink: 1 },
  alert: { fontSize: 15, color: Colors.accent },
  quantity: { marginLeft: 'auto', fontSize: 16, color: Colors.textSecondary },
});
