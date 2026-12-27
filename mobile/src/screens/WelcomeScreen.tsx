import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import ImageComponent from '../components/ImageComponent';
import ResponsiveText from '../components/ResponsiveText';
import { colors } from '../theme/colors';
import type { ScreenProps } from '../navigation/types';

export default function WelcomeScreen({ navigation }: ScreenProps<'Welcome'>) {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.art}>
          <ImageComponent
            accessibilityLabel="A glowing gem inside a study timer ring, above a row of locked apps"
            source={require('../assets/welcome-hero.webp')}
            aspectRatio={1200 / 1000}
            style={styles.hero}
          />
        </View>
        <View accessible accessibilityRole="header">
          <ResponsiveText {...TITLE}>Study first.</ResponsiveText>
          <ResponsiveText {...TITLE} color={colors.primary}>
            Scroll later.
          </ResponsiveText>
        </View>
        <ResponsiveText size={17} lineHeight={25} color={colors.textMuted} style={styles.subtitle}>
          Finish study sessions, earn gems, and spend them on Instagram time.
        </ResponsiveText>
        <View style={styles.buttons}>
          <Button label="Create account" onPress={() => navigation.navigate('SignUp')} />
          <Button label="Log in" variant="secondary" onPress={() => navigation.navigate('Login')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const TITLE = { size: 42, lineHeight: 48, fontWeight: '700', letterSpacing: -0.5 } as const;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: 24, paddingTop: 12 },
  art: { flexGrow: 1, justifyContent: 'center', marginHorizontal: -16 },
  hero: { width: '100%' },
  subtitle: { marginTop: 10 },
  buttons: { gap: 12, marginTop: 24 },
});
