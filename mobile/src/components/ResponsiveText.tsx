import React from 'react';
import { StyleSheet, Text } from 'react-native';
import type { TextProps, TextStyle } from 'react-native';
import { colors } from '../theme/colors';
import { fontFamily } from '../theme/fonts';
import { useCalcSize } from '../utils/responsive';

type Props = TextProps & {
  size?: number;
  fontWeight?: '100' | '200' | '300' | '400' | '500' | '600' | '700';
  color?: string;
  lineHeight?: number;
  letterSpacing?: number;
  align?: TextStyle['textAlign'];
};

// The app's text component. It applies Montserrat and scales the size to the
// phone's width, so screens never set a font themselves.
export default function ResponsiveText({
  size = 14,
  fontWeight = '400',
  color = colors.text,
  lineHeight,
  letterSpacing,
  align,
  style,
  children,
  ...rest
}: Props) {
  const calcSize = useCalcSize();

  return (
    <Text
      style={[
        styles.base,
        { fontWeight, fontSize: calcSize(size), color },
        lineHeight ? { lineHeight: calcSize(lineHeight) } : null,
        letterSpacing ? { letterSpacing } : null,
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: { fontFamily, includeFontPadding: false },
});
