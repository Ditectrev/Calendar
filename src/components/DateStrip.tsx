import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/AppText';
import { formatLongDate, parseISO, weekOf } from '@/model/dates';
import { useTheme } from '@/theme/ThemeProvider';

const HEADS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function DateStrip({ date, onChange }: { date: string; onChange: (next: string) => void }) {
  const { colors } = useTheme();
  const days = weekOf(date);
  return (
    <View style={styles.row}>
      {days.map((day, index) => {
        const selected = day === date;
        return (
          <Pressable
            key={day}
            accessibilityRole="button"
            accessibilityLabel={formatLongDate(day)}
            accessibilityState={{ selected }}
            onPress={() => onChange(day)}
            style={styles.cell}
          >
            <Text style={[styles.head, { color: selected ? colors.primary : colors.muted }]}>{HEADS[index]}</Text>
            <View style={[styles.bubble, selected && { backgroundColor: colors.primary }]}>
              <Text style={[styles.num, { color: selected ? colors.onPrimary : colors.ink }]}>{parseISO(day).d}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    minHeight: 64,
  },
  head: {
    fontSize: 12,
    fontWeight: '600',
  },
  bubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  num: {
    fontSize: 16,
    fontWeight: '700',
  },
});
