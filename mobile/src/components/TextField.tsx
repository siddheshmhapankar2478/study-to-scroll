import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import ResponsiveText from './ResponsiveText';
import { colors } from '../theme/colors';
import { fontFamily } from '../theme/fonts';
import { useCalcSize } from '../utils/responsive';

type Props = TextInputProps & {
  label: string;
  error?: string;
  isPassword?: boolean;
};

export default function TextField({ label, error, isPassword = false, ...inputProps }: Props) {
  const [isVisible, setIsVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const calcSize = useCalcSize();

  return (
    <View style={styles.field}>
      <ResponsiveText fontWeight="600">{label}</ResponsiveText>
      <View style={[styles.box, isFocused && styles.boxFocused, error ? styles.boxError : null]}>
        <TextInput
          accessibilityLabel={label}
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={isPassword && !isVisible}
          selectionColor={colors.accent}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[styles.input, { fontSize: calcSize(16) }]}
          {...inputProps}
        />
        {isPassword && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${isVisible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            onPress={() => setIsVisible(!isVisible)}
            style={styles.toggle}
          >
            <ResponsiveText fontWeight="700" color={colors.accent}>
              {isVisible ? 'Hide' : 'Show'}
            </ResponsiveText>
          </Pressable>
        )}
      </View>
      {error && (
        <ResponsiveText accessibilityLiveRegion="polite" color={colors.error}>
          {error}
        </ResponsiveText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1.5,
    borderRadius: 18,
  },
  boxFocused: { borderColor: colors.accent },
  boxError: { borderColor: colors.error },
  // TextInput cannot be a ResponsiveText, so it sets the font itself.
  input: { fontFamily, flex: 1, color: colors.text, padding: 16 },
  toggle: { padding: 16 },
});
