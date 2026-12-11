import { Pressable, StyleSheet, Text, View } from 'react-native';

import { WeatherStub } from '@/components/WeatherStub';
import { formatMonthTitle, monthGrid, parseISO } from '@/model/dates';
import { dayOccurrences } from '@/model/schedule';
import type { Item } from '@/model/types';
import { useTheme } from '@/theme/ThemeProvider';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

type Props = {
  selected: string;
  today: string;
  items: Item[];
  onSelect: (date: string) => void;
  onShift: (delta: number) => void;
  onToday: () => void;
};

export function MonthCard({ selected, today, items, onSelect, onShift, onToday }: Props) {
  const { colors } = useTheme();
  const cells = monthGrid(selected);
  const dayNumber = parseISO(selected).d;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.line }]}>
      <View style={styles.header}>
        <View style={styles.identity}>
          <Text style={[styles.dayNumber, { color: colors.coral }]}>{dayNumber}</Text>
          <Text style={[styles.month, { color: colors.ink }]}>{formatMonthTitle(selected)}</Text>
        </View>
        <WeatherStub />
      </View>
      <View style={styles.rings} pointerEvents="none">
        <View style={[styles.ring, { borderColor: colors.line, backgroundColor: colors.bg }]} />
        <View style={[styles.ring, { borderColor: colors.line, backgroundColor: colors.bg }]} />
      </View>
      <View style={styles.nav}>
        <Pressable accessibilityLabel="Previous month" onPress={() => onShift(-1)} style={styles.navHit}>
          <Text style={[styles.navMark, { color: colors.ink }]}>‹</Text>
        </Pressable>
        <Pressable accessibilityLabel="Show today" testID="jump-today" onPress={onToday} style={styles.todayHit}>
          <Text style={[styles.todayText, { color: colors.muted }]}>Today</Text>
        </Pressable>
        <Pressable accessibilityLabel="Next month" onPress={() => onShift(1)} style={styles.navHit}>
          <Text style={[styles.navMark, { color: colors.ink }]}>›</Text>
        </Pressable>
      </View>
      <View style={styles.weekdays}>
        {WEEKDAYS.map((label) => (
          <Text key={label} style={[styles.weekday, { color: colors.event }]}>
            {label}
          </Text>
        ))}
      </View>
      <View testID="month-grid" style={styles.grid}>
        {cells.map((cell) => {
          const rows = dayOccurrences(items, cell.date);
          const shown = rows.slice(0, 2);
          const extra = rows.length - shown.length;
          const isToday = cell.date === today;
          const isSelected = cell.date === selected;
          return (
            <Pressable
              key={cell.date}
              accessibilityRole="button"
              accessibilityLabel={cellLabel(cell.date, rows.map((row) => row.title))}
              testID={`day-${cell.date}`}
              onPress={() => onSelect(cell.date)}
              style={[
                styles.cell,
                { borderColor: isSelected ? colors.coral : 'transparent' },
                isSelected && { backgroundColor: colors.chip },
              ]}
            >
              <View style={[styles.dayDot, isToday && { backgroundColor: colors.coral }]}>
                <Text
                  style={[
                    styles.dayText,
                    { color: isToday ? colors.onCoral : cell.inMonth ? colors.ink : colors.faint },
                  ]}
                >
                  {Number(cell.date.slice(8, 10))}
                </Text>
              </View>
              {shown.map((row) => (
                <Text
                  key={row.key}
                  numberOfLines={1}
                  style={[styles.eventTitle, { color: row.kind === 'task' ? colors.task : colors.event }]}
                >
                  {row.title}
                </Text>
              ))}
              {extra > 0 ? <Text style={[styles.extra, { color: colors.muted }]}>+{extra}</Text> : null}
              {rows.length > 0 ? (
                <View style={styles.busyRow}>
                  {rows.slice(0, 3).map((row) => (
                    <View
                      key={`${row.key}-mark`}
                      style={[styles.busy, { backgroundColor: row.kind === 'task' ? colors.task : colors.event }]}
                    />
                  ))}
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function cellLabel(date: string, titles: string[]): string {
  if (titles.length === 0) return `${date}, nothing scheduled`;
  return `${date}, ${titles.join(', ')}`;
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
  },
  identity: {
    flex: 1,
  },
  dayNumber: {
    fontSize: 56,
    lineHeight: 60,
    fontWeight: '700',
    letterSpacing: -1.5,
  },
  month: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '500',
  },
  rings: {
    marginTop: 10,
    marginBottom: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
  },
  ring: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: 4,
  },
  navHit: {
    minWidth: 44,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navMark: {
    fontSize: 28,
    lineHeight: 30,
  },
  todayHit: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  todayText: {
    fontSize: 14,
    fontWeight: '600',
  },
  weekdays: {
    flexDirection: 'row',
    marginTop: 4,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 1,
    paddingTop: 3,
    paddingBottom: 4,
    alignItems: 'center',
  },
  dayDot: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  busyRow: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 2,
  },
  busy: {
    width: 10,
    height: 3,
    borderRadius: 2,
  },
  eventTitle: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '600',
    textAlign: 'center',
    alignSelf: 'stretch',
  },
  extra: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
});
