import {
  Amphora,
  Apple,
  Banana,
  Bean,
  Beef,
  Beer,
  Cake,
  Can,
  Candy,
  Carrot,
  Cheese,
  Cherry,
  Citrus,
  Coffee,
  Cookie,
  CookingPot,
  Croissant,
  CupSoda,
  Drumstick,
  Egg,
  Fish,
  Flame,
  GlassWater,
  Grape,
  Ham,
  IceCreamCone,
  LeafyGreen,
  type LucideIcon,
  Milk,
  Nut,
  Package,
  Pizza,
  Shrimp,
  Soup,
  Wheat,
  Wine,
} from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { type IconName, iconFor } from '@/domain/icons';

const ICONS: Record<IconName, LucideIcon> = {
  amphora: Amphora,
  apple: Apple,
  banana: Banana,
  bean: Bean,
  beef: Beef,
  beer: Beer,
  cake: Cake,
  can: Can,
  candy: Candy,
  carrot: Carrot,
  cheese: Cheese,
  cherry: Cherry,
  citrus: Citrus,
  coffee: Coffee,
  cookie: Cookie,
  'cooking-pot': CookingPot,
  croissant: Croissant,
  'cup-soda': CupSoda,
  drumstick: Drumstick,
  egg: Egg,
  fish: Fish,
  flame: Flame,
  'glass-water': GlassWater,
  grape: Grape,
  ham: Ham,
  'ice-cream': IceCreamCone,
  'leafy-green': LeafyGreen,
  milk: Milk,
  nut: Nut,
  package: Package,
  pizza: Pizza,
  shrimp: Shrimp,
  soup: Soup,
  wheat: Wheat,
  wine: Wine,
};

type Props = {
  name: string;
  categoryId: string;
  background: string;
  size?: number;
};

/** Line pictogram on a soft square, coloured by zone. */
export function ProductIcon({ name, categoryId, background, size = 44 }: Props) {
  const Icon = ICONS[iconFor(name, categoryId)];
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: size * 0.23, backgroundColor: background },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Icon size={size * 0.5} color={Colors.text} strokeWidth={1.5} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
