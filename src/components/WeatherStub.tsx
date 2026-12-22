import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/AppText';

export function WeatherStub() {
  return (
    <View accessibilityLabel="Weather is not connected" style={styles.chip}>
      <Text style={styles.kicker}>Weather</Text>
      <Text style={styles.mark}>—</Text>
      <Text style={styles.note}>Not connected</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'flex-end',
    minWidth: 108,
  },
  kicker: {
    color: '#5F584F',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  mark: {
    color: '#1C1917',
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '700',
  },
  note: {
    color: '#1C1917',
    fontSize: 12,
    fontWeight: '600',
  },
});
