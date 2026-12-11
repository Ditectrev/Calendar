import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AddButton } from '@/components/AddButton';
import { AgendaList } from '@/components/AgendaList';
import { MonthCard } from '@/components/MonthCard';
import { useItems } from '@/data/ItemsProvider';
import { formatLongDate, shiftMonth, todayISO } from '@/model/dates';
import { dayOccurrences } from '@/model/schedule';
import { useTheme } from '@/theme/ThemeProvider';

export default function MonthScreen() {
  const { colors } = useTheme();
  const { items, warning, toggleDone } = useItems();
  const today = todayISO();
  const [selected, setSelected] = useState(today);
  const rows = dayOccurrences(items, selected);

  return (
    <View style={[styles.fill, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brandRow}>
          <View>
            <Text style={[styles.brand, { color: colors.ink }]}>Daily Plan</Text>
            <Text style={[styles.sub, { color: colors.faint }]}>On this phone</Text>
          </View>
          <AddButton />
        </View>
        {warning ? <Text style={[styles.warning, { color: colors.event }]}>{warning}</Text> : null}
        <MonthCard
          selected={selected}
          today={today}
          items={items}
          onSelect={setSelected}
          onShift={(delta) => setSelected((current) => shiftMonth(current, delta))}
          onToday={() => setSelected(todayISO())}
        />
        <Text style={[styles.dayHeading, { color: colors.ink }]}>{formatLongDate(selected)}</Text>
        <AgendaList
          testID="selected-day"
          sections={[{ rows }]}
          empty="Nothing on this day."
          onToggle={(itemId, date) => toggleDone(itemId, date, today)}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 14,
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  brand: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  sub: {
    fontSize: 13,
    marginTop: 2,
  },
  warning: {
    fontSize: 14,
    lineHeight: 19,
  },
  dayHeading: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
});
