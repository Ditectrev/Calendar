import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

export function AddButton() {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="New event or task"
      testID="add-button"
      onPress={() => router.push('/compose')}
      style={[styles.button, { backgroundColor: colors.button }]}
    >
      <Text style={[styles.plus, { color: colors.onButton }]}>+</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: {
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '500',
  },
});
