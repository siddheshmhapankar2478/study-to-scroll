import React from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from './Button';
import ImageComponent from './ImageComponent';
import ResponsiveText from './ResponsiveText';
import { colors } from '../theme/colors';

type Props = {
  title: string;
  subtitle: string;
  switchText: string;
  switchLabel: string;
  onSwitch: () => void;
  onBack: () => void;
  children: React.ReactNode;
};

// Shared page for Log in and Sign up: back button, heading, form,
// and a link to the other screen.
export default function AuthLayout({
  title,
  subtitle,
  switchText,
  switchLabel,
  onSwitch,
  onBack,
  children,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <ImageComponent
            source={require('../assets/auth-corner.webp')}
            style={[styles.corner, { top: insets.top }]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={onBack}
            style={styles.back}
          >
            <View style={styles.backArrow} />
          </Pressable>
          <View style={styles.heading}>
            <ResponsiveText
              accessibilityRole="header"
              size={34}
              lineHeight={40}
              fontWeight="700"
              letterSpacing={-0.5}
            >
              {title}
            </ResponsiveText>
            <ResponsiveText size={16} color={colors.textMuted}>
              {subtitle}
            </ResponsiveText>
          </View>
          {children}
          <View style={styles.switch}>
            <ResponsiveText size={15} color={colors.textMuted}>
              {switchText}
            </ResponsiveText>
            <Button variant="tertiary" label={switchLabel} onPress={onSwitch} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: 24, gap: 20 },
  corner: { position: 'absolute', right: 0, width: 240, height: 168 },
  back: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: 22,
  },
  // Two sides of a small square, turned to point left.
  backArrow: {
    width: 11,
    height: 11,
    marginLeft: 4,
    borderColor: colors.text,
    borderLeftWidth: 2.5,
    borderBottomWidth: 2.5,
    transform: [{ rotate: '45deg' }],
  },
  heading: { marginTop: 72, marginBottom: 4, gap: 6 },
  switch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
});
