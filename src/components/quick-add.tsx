import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

type Props = {
  placeholder: string;
  onSubmit: (name: string) => Promise<void> | void;
};

/** Single-line field: type a product name, press enter, done. */
export function QuickAdd({ placeholder, onSubmit }: Props) {
  const [value, setValue] = useState('');

  return (
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={setValue}
      placeholder={placeholder}
      placeholderTextColor={Colors.textSecondary}
      returnKeyType="done"
      autoCapitalize="sentences"
      submitBehavior="submit"
      onSubmitEditing={async () => {
        const name = value.trim();
        if (!name) return;
        setValue('');
        await onSubmit(name);
      }}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.text,
    marginBottom: Spacing.three,
  },
});
