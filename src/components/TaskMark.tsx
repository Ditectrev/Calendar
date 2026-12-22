import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/AppText';
import type { TaskIcon } from '@/model/types';

const GLYPH: Record<TaskIcon, string> = {
  sun: '☀',
  moon: '☾',
  bell: '⏰',
  star: '★',
  heart: '♥',
  book: '☰',
  walk: '🚶',
  home: '⌂',
};

export function TaskMark({ name, color, size = 22 }: { name: TaskIcon; color: string; size?: number }) {
  return (
    <Text accessibilityElementsHidden importantForAccessibility="no" style={[styles.glyph, { color, fontSize: size, lineHeight: size + 4 }]}>
      {GLYPH[name]}
    </Text>
  );
}

export function MarkBubble({
  name,
  fill,
  ink,
  size = 52,
}: {
  name: TaskIcon | null;
  fill: string;
  ink: string;
  size?: number;
}) {
  return (
    <View style={[styles.bubble, { width: size, height: size, borderRadius: size / 2, backgroundColor: fill }]}>
      {name ? <TaskMark name={name} color={ink} size={Math.round(size * 0.42)} /> : <View style={[styles.dot, { backgroundColor: ink }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  glyph: {
    textAlign: 'center',
  },
  bubble: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
