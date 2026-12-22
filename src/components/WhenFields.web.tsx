import { createElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/AppText';
import { DateStrip } from '@/components/DateStrip';
import { addDays, formatMinutes, formatPickerDate, isISODate } from '@/model/dates';
import type { Kind } from '@/model/types';
import { useTheme } from '@/theme/ThemeProvider';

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
  const { colors } = useTheme();
  const [clock, setClock] = useState(startMinutes != null);
  const field = {
    height: 44,
    borderRadius: 12,
    border: `1px solid ${colors.line}`,
    backgroundColor: colors.card,
    color: colors.ink,
    fontSize: 16,
    padding: '0 12px',
    fontFamily: 'Fraunces',
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.titleRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous week" onPress={() => onDate(addDays(date, -7))} style={styles.step}>
          <Text style={[styles.stepMark, { color: colors.ink }]}>‹</Text>
        </Pressable>
        <Text style={[styles.dateTitle, { color: colors.ink }]}>{formatPickerDate(date)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next week" onPress={() => onDate(addDays(date, 7))} style={styles.step}>
          <Text style={[styles.stepMark, { color: colors.ink }]}>›</Text>
        </Pressable>
      </View>
      {createElement('input', {
        type: 'date',
        value: date,
        'aria-label': 'Date',
        onChange: (event: { currentTarget: { value: string } }) => {
          const next = event.currentTarget.value;
          if (isISODate(next)) onDate(next);
        },
        style: field,
      })}
      <DateStrip date={date} onChange={onDate} />
      <View style={styles.times}>
        {clock ? (
          createElement('input', {
            type: 'time',
            value: formatMinutes(startMinutes ?? 9 * 60),
            'aria-label': 'Start time',
            onChange: (event: { currentTarget: { value: string } }) => {
              const minutes = minutesFromClock(event.currentTarget.value);
              if (minutes != null) onStart(minutes);
            },
            style: { ...field, flex: 1 },
          })
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="Add a time" onPress={() => { setClock(true); onStart(startMinutes ?? 9 * 60); }} style={[styles.time, { backgroundColor: colors.card, borderColor: colors.line }]}>
            <Text style={[styles.timeValue, { color: colors.ink }]}>Add a time</Text>
          </Pressable>
        )}
        {kind === 'event' && clock ? (
          createElement('input', {
            type: 'time',
            value: formatMinutes(endMinutes ?? Math.min(1439, (startMinutes ?? 9 * 60) + 60)),
            'aria-label': 'End time',
            onChange: (event: { currentTarget: { value: string } }) => {
              const minutes = minutesFromClock(event.currentTarget.value);
              if (minutes != null) onEnd(minutes);
            },
            style: { ...field, flex: 1 },
          })
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="No time"
          onPress={() => {
            setClock(false);
            onStart(null);
          }}
          style={[styles.time, { backgroundColor: colors.chip, borderColor: colors.line }]}
        >
          <Text style={[styles.timeValue, { color: colors.ink }]}>No time</Text>
        </Pressable>
      </View>
    </View>
  );
}

function minutesFromClock(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  if (minutes < 0 || minutes > 1439) return null;
  return minutes;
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
  dateTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
  },
  times: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  time: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '700',
  },
});
