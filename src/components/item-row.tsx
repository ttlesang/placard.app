import { Pressable, StyleSheet, Text } from 'react-native';

import { ProductIcon } from '@/components/product-icon';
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
      <ProductIcon
        name={item.name}
        categoryId={item.categoryId}
        background={ZoneColors[item.zone]}
      />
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
  name: { fontSize: 17, color: Colors.text, flexShrink: 1 },
  alert: { fontSize: 15, color: Colors.accent },
  quantity: { marginLeft: 'auto', fontSize: 16, color: Colors.textSecondary },
});
