import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import ResponsiveText from './ResponsiveText';
import { colors } from '../theme/colors';

type Props = {
  label: string;
  onPress: () => void;
  // primary: filled. secondary: outlined. tertiary: text only, like a link.
  variant?: 'primary' | 'secondary' | 'tertiary';
  disabled?: boolean;
};

const LABEL_COLORS = {
  primary: colors.onPrimary,
  secondary: colors.text,
  tertiary: colors.accent,
};

export default function Button({ label, onPress, variant = 'primary', disabled = false }: Props) {
  const isTertiary = variant === 'tertiary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondary,
        isTertiary && styles.tertiary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <ResponsiveText size={isTertiary ? 15 : 17} fontWeight="700" color={LABEL_COLORS[variant]}>
        {label}
      </ResponsiveText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    borderWidth: 1.5,
    borderRadius: 999,
    padding: 16,
    alignItems: 'center',
  },
  secondary: { backgroundColor: 'transparent', borderColor: colors.border },
  tertiary: { backgroundColor: 'transparent', borderColor: 'transparent', padding: 8 },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.5 },
});
