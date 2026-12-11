import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AddButton } from '@/components/AddButton';
import { AgendaList } from '@/components/AgendaList';
import { useItems } from '@/data/ItemsProvider';
import { formatLongDate, todayISO } from '@/model/dates';
import { todayAgenda } from '@/model/schedule';
import { useTheme } from '@/theme/ThemeProvider';

export default function TodayScreen() {
  const { colors } = useTheme();
  const { items, warning, toggleDone } = useItems();
  const today = todayISO();
  const agenda = todayAgenda(items, today);

  return (
    <View style={[styles.fill, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.titleRow}>
          <View style={styles.titleCopy}>
            <Text style={[styles.kicker, { color: colors.faint }]}>Today</Text>
            <Text style={[styles.date, { color: colors.ink }]}>{formatLongDate(today)}</Text>
          </View>
          <AddButton />
        </View>
        {warning ? <Text style={[styles.warning, { color: colors.event }]}>{warning}</Text> : null}
        <Text style={[styles.note, { color: colors.muted }]}>
          A task that is not done stays on today until you complete it.
        </Text>
        <AgendaList
          testID="today-list"
          sections={[
            { title: 'Still open', rows: agenda.overdue },
            { title: 'All day', rows: agenda.allday },
            { title: 'Scheduled', rows: agenda.timed },
          ]}
          empty="Nothing on today yet. Write one sentence to add it."
          onToggle={(itemId, date) => toggleDone(itemId, date, today)}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 28,
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleCopy: {
    flex: 1,
  },
  kicker: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  date: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  warning: {
    fontSize: 14,
    lineHeight: 19,
  },
  note: {
    fontSize: 14,
    lineHeight: 20,
  },
});
