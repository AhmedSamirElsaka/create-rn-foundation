import { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
} from 'react-native';
import glyphMap from '@react-native-vector-icons/ionicons/glyphmaps/Ionicons.json';
import type { IconName } from '../types/icon';

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
};

export function Icon({
  name,
  size = 24,
  color,
  style,
  accessibilityLabel,
}: IconProps) {
  const codepoint = glyphMap[name];
  const glyph =
    typeof codepoint === 'number' ? String.fromCodePoint(codepoint) : '?';
  const glyphStyle = useMemo(() => ({ fontSize: size, color }), [color, size]);

  return (
    <Text
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessible={Boolean(accessibilityLabel)}
      allowFontScaling={false}
      style={[styles.glyph, glyphStyle, style]}
    >
      {glyph}
    </Text>
  );
}

const styles = StyleSheet.create({
  // Do not add fontWeight/fontStyle: iOS may substitute the system font.
  glyph: { fontFamily: 'Ionicons' },
});
