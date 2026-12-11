import { Pressable, StyleSheet, Text, View } from 'react-native';

import { StrikeText } from '@/components/StrikeText';
import { formatDayMonth, formatRange } from '@/model/dates';
import type { Occurrence } from '@/model/types';
import { useTheme } from '@/theme/ThemeProvider';

type Section = {
  title?: string;
  rows: Occurrence[];
};

type Props = {
  sections: Section[];
  empty: string;
  onToggle: (itemId: string, date: string) => void;
  testID?: string;
};

export function AgendaList({ sections, empty, onToggle, testID }: Props) {
  const { colors } = useTheme();
  const count = sections.reduce((sum, section) => sum + section.rows.length, 0);
  if (count === 0) {
    return (
      <Text testID={testID} style={[styles.empty, { color: colors.muted }]}>
        {empty}
      </Text>
    );
  }

  return (
    <View testID={testID}>
      {sections.map((section, index) =>
        section.rows.length === 0 ? null : (
          <View key={section.title ?? `section-${index}`} style={styles.section}>
            {section.title ? <Text style={[styles.heading, { color: colors.muted }]}>{section.title}</Text> : null}
            {section.rows.map((row) => {
              const tone = row.kind === 'task' ? colors.task : colors.event;
              return (
                <Pressable
                  key={row.key}
                  accessibilityRole={row.kind === 'task' ? 'checkbox' : 'text'}
                  accessibilityState={row.kind === 'task' ? { checked: row.done } : undefined}
                  accessibilityLabel={row.kind === 'task' ? `${row.title}, ${row.done ? 'done' : 'not done'}` : row.title}
                  testID={`item-${row.itemId}-${row.date}`}
                  disabled={row.kind !== 'task'}
                  onPress={() => onToggle(row.itemId, row.date)}
                  style={[styles.row, { borderColor: colors.line, backgroundColor: colors.card }]}
                >
                  <View style={styles.timeCol}>
                    {row.kind === 'task' ? (
                      <View style={[styles.check, { borderColor: row.done ? colors.strike : tone, backgroundColor: row.done ? colors.strike : 'transparent' }]}>
                        {row.done ? <Text style={[styles.checkMark, { color: colors.card }]}>✓</Text> : null}
                      </View>
                    ) : (
                      <View style={[styles.bar, { backgroundColor: tone }]} />
                    )}
                    <Text style={[styles.time, { color: colors.muted }]}>
                      {section.title === 'Still open' ? formatDayMonth(row.date) : formatRange(row.startMinutes, row.endMinutes)}
                    </Text>
                  </View>
                  <View style={styles.body}>
                    <StrikeText title={row.title} done={row.done} color={tone} strike={colors.strike} muted={colors.muted} />
                    {row.location ? <Text style={[styles.meta, { color: colors.muted }]}>{row.location}</Text> : null}
                    {row.repeat !== 'none' ? (
                      <Text style={[styles.meta, { color: colors.faint }]}>{repeatLabel(row.repeat)}</Text>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ),
      )}
    </View>
  );
}

function repeatLabel(repeat: Occurrence['repeat']): string {
  if (repeat === 'daily') return 'Daily';
  if (repeat === 'weekly') return 'Weekly';
  if (repeat === 'weekdays') return 'Weekdays';
  if (repeat === 'monthly') return 'Monthly';
  return '';
}

const styles = StyleSheet.create({
  empty: {
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: 12,
  },
  section: {
    gap: 8,
    marginBottom: 16,
  },
  heading: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  row: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  timeCol: {
    width: 72,
    alignItems: 'flex-start',
    gap: 6,
  },
  time: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  body: {
    flex: 1,
    gap: 2,
  },
  meta: {
    fontSize: 13,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
  },
  bar: {
    width: 22,
    height: 4,
    borderRadius: 2,
    marginTop: 8,
  },
});
