import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/AppText';
import { DateStrip } from '@/components/DateStrip';
import { addDays, formatMinutes, formatPickerDate, iso, parseISO } from '@/model/dates';
import type { Kind } from '@/model/types';
import { useTheme } from '@/theme/ThemeProvider';

type Open = 'date' | 'start' | 'end' | null;

export function WhenFields({
  date,
  kind,
  startMinutes,
  endMinutes,
  onDate,
  onStart,
  onEnd,
}: {
  date: string;
  kind: Kind;
  startMinutes: number | null;
  endMinutes: number | null;
  onDate: (date: string) => void;
  onStart: (minutes: number | null) => void;
  onEnd: (minutes: number | null) => void;
}) {
  const { colors, resolved } = useTheme();
  const [open, setOpen] = useState<Open>(null);
  const toggle = (next: Open) => setOpen((current) => (current === next ? null : next));

  return (
    <View style={styles.wrap}>
      <View style={styles.titleRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous week" onPress={() => onDate(addDays(date, -7))} style={styles.step}>
          <Text style={[styles.stepMark, { color: colors.ink }]}>‹</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Choose date, ${formatPickerDate(date)}`} onPress={() => toggle('date')} style={styles.dateHit}>
          <Text style={[styles.dateTitle, { color: colors.ink }]}>{formatPickerDate(date)}</Text>
          <Text style={[styles.chevron, { color: colors.muted }]}>›</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Next week" onPress={() => onDate(addDays(date, 7))} style={styles.step}>
          <Text style={[styles.stepMark, { color: colors.ink }]}>›</Text>
        </Pressable>
      </View>
      <DateStrip date={date} onChange={onDate} />
      {open === 'date' ? (
        <DateTimePicker
          value={dateFromISO(date)}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          accentColor={colors.primary}
          themeVariant={resolved === 'dark' ? 'dark' : 'light'}
          onValueChange={(_event, selected) => {
            if (Platform.OS === 'android') setOpen(null);
            onDate(isoFromDate(selected));
          }}
          onDismiss={() => setOpen(null)}
        />
      ) : null}
      <View style={styles.times}>
        <Pressable accessibilityRole="button" accessibilityLabel="Choose start time" onPress={() => toggle('start')} style={[styles.time, { backgroundColor: colors.card, borderColor: colors.line }]}>
          <Text style={[styles.timeLabel, { color: colors.muted }]}>Starts</Text>
          <Text style={[styles.timeValue, { color: colors.ink }]}>{startMinutes == null ? 'All day' : formatMinutes(startMinutes)}</Text>
        </Pressable>
        {kind === 'event' ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Choose end time" onPress={() => toggle('end')} style={[styles.time, { backgroundColor: colors.card, borderColor: colors.line }]}>
            <Text style={[styles.timeLabel, { color: colors.muted }]}>Ends</Text>
            <Text style={[styles.timeValue, { color: colors.ink }]}>{endMinutes == null ? '—' : formatMinutes(endMinutes)}</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" accessibilityLabel="No time" onPress={() => onStart(null)} style={[styles.time, { backgroundColor: colors.chip, borderColor: colors.line }]}>
          <Text style={[styles.timeValue, { color: colors.ink }]}>No time</Text>
        </Pressable>
      </View>
      {open === 'start' ? (
        <DateTimePicker
          value={dateFromMinutes(startMinutes ?? 9 * 60)}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          accentColor={colors.primary}
          themeVariant={resolved === 'dark' ? 'dark' : 'light'}
          onValueChange={(_event, selected) => {
            if (Platform.OS === 'android') setOpen(null);
            onStart(minutesFromDate(selected));
          }}
          onDismiss={() => setOpen(null)}
        />
      ) : null}
      {open === 'end' ? (
        <DateTimePicker
          value={dateFromMinutes(endMinutes ?? (startMinutes == null ? 10 * 60 : Math.min(1439, startMinutes + 60)))}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          accentColor={colors.primary}
          themeVariant={resolved === 'dark' ? 'dark' : 'light'}
          onValueChange={(_event, selected) => {
            if (Platform.OS === 'android') setOpen(null);
            onEnd(minutesFromDate(selected));
          }}
          onDismiss={() => setOpen(null)}
        />
      ) : null}
    </View>
  );
}

function dateFromISO(value: string): Date {
  const { y, m, d } = parseISO(value);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

function isoFromDate(value: Date): string {
  return iso(value.getFullYear(), value.getMonth() + 1, value.getDate());
}

function dateFromMinutes(minutes: number): Date {
  const value = new Date();
  value.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return value;
}

function minutesFromDate(value: Date): number {
  return value.getHours() * 60 + value.getMinutes();
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  step: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepMark: {
    fontSize: 28,
    lineHeight: 30,
  },
  dateHit: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
  },
  dateTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  chevron: {
    fontSize: 22,
    fontWeight: '600',
  },
  times: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  time: {
    minHeight: 52,
    minWidth: 96,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  timeLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
