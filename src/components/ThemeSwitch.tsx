import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ThemeChoice } from '@/model/types';
import { useTheme } from '@/theme/ThemeProvider';

const OPTIONS: { id: ThemeChoice; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
];

export function ThemeSwitch({ onColor = false }: { onColor?: boolean }) {
  const { choice, setChoice, colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      style={[styles.row, { backgroundColor: onColor ? 'rgba(255,255,255,0.22)' : colors.chip }]}
    >
      {OPTIONS.map((option) => {
        const selected = choice === option.id;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`${option.label} theme`}
            testID={`theme-${option.id}`}
            onPress={() => setChoice(option.id)}
            style={[styles.option, selected && { backgroundColor: onColor ? '#FFFFFF' : colors.card }]}
          >
            <Text
              style={[
                styles.label,
                { color: onColor ? (selected ? '#1C1917' : '#FFFFFF') : selected ? colors.ink : colors.muted },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 3,
  },
  option: {
    flex: 1,
    minHeight: 32,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
