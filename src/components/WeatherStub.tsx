import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

export function WeatherStub() {
  const { colors } = useTheme();
  return (
    <View accessibilityLabel="Weather is not connected" style={styles.wrap}>
      <Text style={[styles.kicker, { color: colors.muted }]}>Weather</Text>
      <Text style={[styles.mark, { color: colors.ink }]}>—</Text>
      <Text style={[styles.note, { color: colors.faint }]}>Not connected</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'flex-end',
    minWidth: 96,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  mark: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '600',
  },
  note: {
    fontSize: 12,
  },
});
