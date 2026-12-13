import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArcCheck, StrikeTitle } from '@/components/DrawnStrike';
import { ThemeSwitch } from '@/components/ThemeSwitch';
import { useItems } from '@/data/ItemsProvider';
import { inkOn } from '@/model/chips';
import { formatLongDate, formatMinutes, formatMonthTitle, parseISO, todayISO } from '@/model/dates';
import { dayOccurrences, todayAgenda } from '@/model/schedule';
import type { Item, Occurrence } from '@/model/types';
import { useTheme } from '@/theme/ThemeProvider';

const EASE = Easing.inOut(Easing.ease);
const RAIL = ['#4facfe', '#e66b6b', '#58b2a4', '#7186db'];

function taskKey(row: Occurrence): string {
  return `${row.itemId}:${row.date}`;
}

export function TodayPlan() {
  const { colors, resolved } = useTheme();
  const { items, warning, toggleDone } = useItems();
  const insets = useSafeAreaInsets();
  const today = todayISO();
  const dark = resolved === 'dark';
  const [filter, setFilter] = useState<'open' | 'done'>('open');
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [boxWidth, setBoxWidth] = useState(280);
  const [shown, setShown] = useState<Occurrence | null>(null);
  const [sheetOn, setSheetOn] = useState(false);
  const [pinned, setPinned] = useState<string | null>(null);

  const agenda = todayAgenda(items, today);
  const todayRows = dayOccurrences(items, today);
  const openRows = [...agenda.overdue, ...todayRows.filter((row) => !row.done || pinned === taskKey(row))];
  const doneRows = todayRows.filter((row) => row.done && pinned !== taskKey(row));
  const plans = openRows.length + doneRows.length;

  const [headerHeight] = useState(() => new Animated.Value(insets.top + 72));
  const [shift] = useState(() => new Animated.Value(0));
  const [textFade] = useState(() => new Animated.Value(1));
  const [underline] = useState(() => new Animated.Value(0));
  const [listShift] = useState(() => new Animated.Value(0));
  const [listOpacity] = useState(() => new Animated.Value(1));
  const [sheet] = useState(() => new Animated.Value(0));
  const sheetGen = useRef(0);

  useFocusEffect(
    useCallback(() => {
      headerHeight.setValue(insets.top + 72);
      const grow = Animated.timing(headerHeight, {
        toValue: insets.top + 236,
        duration: 300,
        easing: EASE,
        useNativeDriver: false,
      });
      grow.start();
      return () => grow.stop();
    }, [headerHeight, insets.top]),
  );

  const searching = focused || query.length > 0;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(shift, {
        toValue: searching ? -boxWidth * 0.22 : 0,
        duration: 200,
        easing: EASE,
        useNativeDriver: true,
      }),
      Animated.timing(textFade, {
        toValue: searching ? 0 : 1,
        duration: 200,
        easing: EASE,
        useNativeDriver: true,
      }),
    ]).start();
  }, [boxWidth, searching, shift, textFade]);

  const choose = (next: 'open' | 'done') => {
    if (next === filter) return;
    setFilter(next);
    listShift.setValue(next === 'done' ? 28 : -28);
    listOpacity.setValue(0);
    Animated.parallel([
      Animated.timing(underline, { toValue: next === 'done' ? 1 : 0, duration: 300, easing: EASE, useNativeDriver: true }),
      Animated.timing(listShift, { toValue: 0, duration: 300, easing: EASE, useNativeDriver: true }),
      Animated.timing(listOpacity, { toValue: 1, duration: 300, easing: EASE, useNativeDriver: true }),
    ]).start();
  };

  const openSheet = (row: Occurrence) => {
    sheetGen.current += 1;
    setShown(row);
    setSheetOn(true);
    sheet.setValue(0);
    Animated.timing(sheet, { toValue: 1, duration: 300, easing: EASE, useNativeDriver: true }).start();
  };

  const closeSheet = () => {
    const gen = sheetGen.current;
    Animated.timing(sheet, { toValue: 0, duration: 300, easing: EASE, useNativeDriver: true }).start(({ finished }) => {
      if (finished && gen === sheetGen.current) {
        setSheetOn(false);
        setShown(null);
      }
    });
  };

  const rows = (filter === 'open' ? openRows : doneRows).filter((row) =>
    row.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const weekday = formatLongDate(today).split(' ')[0];
  const month = formatMonthTitle(today).replace(/ \d+$/, '');
  const monthLabel = month.charAt(0).toUpperCase() + month.slice(1);
  const wash = colors.bg;

  const finishTask = (row: Occurrence) => {
    const item = items.find((entry) => entry.id === row.itemId);
    const completing = item ? !item.doneDates.includes(row.date) : !row.done;
    const date = item && row.date < today && item.doneDates.includes(today) ? today : row.date;
    toggleDone(row.itemId, date, today);
    if (!completing) return;
    const key = taskKey(row);
    setPinned(key);
    setTimeout(() => setPinned((current) => (current === key ? null : current)), 800);
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.bg }]}>
      <Animated.View style={[styles.header, gradient, { height: headerHeight, paddingTop: insets.top }]}>
        <View style={styles.titleRow}>
          <Text style={styles.planTitle}>{"Today's Plan"}</Text>
          <View style={styles.filters}>
            <Pressable accessibilityRole="tab" accessibilityState={{ selected: filter === 'open' }} testID="filter-open" onPress={() => choose('open')}>
              <Text style={[styles.filter, filter === 'open' && styles.filterOn]}>Open</Text>
            </Pressable>
            <Pressable accessibilityRole="tab" accessibilityState={{ selected: filter === 'done' }} testID="filter-done" onPress={() => choose('done')}>
              <Text style={[styles.filter, filter === 'done' && styles.filterOn]}>Done</Text>
            </Pressable>
            <Animated.View
              style={[
                styles.underline,
                { transform: [{ translateX: underline.interpolate({ inputRange: [0, 1], outputRange: [0, 52] }) }] },
              ]}
            />
          </View>
        </View>
        <View style={styles.hero}>
          <View style={styles.disc}>
            <View style={styles.circle}>
              <Text style={styles.weekday}>{weekday}</Text>
              <Text style={styles.dayNum}>{parseISO(today).d}</Text>
            </View>
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.count}>
              {plans} {plans === 1 ? 'plan' : 'plans'}
            </Text>
            <Text style={styles.month}>{monthLabel}</Text>
          </View>
        </View>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.search} onLayout={(event) => setBoxWidth(event.nativeEvent.layout.width)}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            accessibilityLabel="Search today's events"
            testID="today-search"
            style={[styles.searchField, { color: colors.ink, backgroundColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }]}
          />
          <Animated.View pointerEvents="none" style={[styles.placeholder, { transform: [{ translateX: shift }] }]}>
            <Text style={[styles.searchIcon, { color: colors.muted }]}>⌕</Text>
            <Animated.Text style={[styles.placeholderText, { color: colors.muted, opacity: textFade }]}>Search</Animated.Text>
          </Animated.View>
        </View>
        <ThemeSwitch onColor={false} />
        {warning ? <Text style={[styles.warning, { color: colors.event }]}>{warning}</Text> : null}
        <Animated.View style={{ opacity: listOpacity, transform: [{ translateX: listShift }] }}>
          {rows.length === 0 ? (
            <Text style={[styles.empty, { color: colors.muted }]}>
              {filter === 'done' ? 'Nothing completed today.' : 'Nothing on today yet. Write one sentence to add it.'}
            </Text>
          ) : (
            rows.map((row, index) => (
              <TimelineRow
                key={taskKey(row)}
                row={row}
                last={index === rows.length - 1}
                ink={colors.ink}
                muted={colors.muted}
                wash={wash}
                stem={dark ? '#3A342E' : '#DBE0E8'}
                onOpen={() => openSheet(row)}
                onToggle={row.kind === 'task' ? () => finishTask(row) : undefined}
              />
            ))
          )}
        </Animated.View>
      </ScrollView>

      {sheetOn ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New event or task"
          testID="add-button"
          onPress={() => router.push('/compose')}
          style={[styles.fab, { backgroundColor: colors.button }]}
        >
          <Text style={[styles.fabPlus, { color: colors.onButton }]}>+</Text>
        </Pressable>
      )}

      {sheetOn && shown ? (
        <EventSheet
          progress={sheet}
          row={shown}
          items={items}
          today={today}
          dark={dark}
          ink={colors.ink}
          muted={colors.muted}
          wash={wash}
          onClose={closeSheet}
          onToggle={() => {
            const item = items.find((entry) => entry.id === shown.itemId);
            const date = item && shown.date < today && item.doneDates.includes(today) ? today : shown.date;
            toggleDone(shown.itemId, date, today);
          }}
        />
      ) : null}
    </View>
  );
}

function TimelineRow({
  row,
  last,
  ink,
  muted,
  wash,
  stem,
  onOpen,
  onToggle,
}: {
  row: Occurrence;
  last: boolean;
  ink: string;
  muted: string;
  wash: string;
  stem: string;
  onOpen: () => void;
  onToggle?: () => void;
}) {
  const iconColor = row.color ?? RAIL[row.title.length % RAIL.length];
  return (
    <View style={styles.item} testID={`timeline-${row.itemId}-${row.date}`}>
      <View style={styles.rail}>
        {row.kind === 'task' ? (
          <ArcCheck done={row.done} onPress={onToggle} label={`${row.title}, ${row.done ? 'done' : 'not done'}`} />
        ) : (
          <View style={[styles.bubble, { backgroundColor: iconColor }]}>
            <Text style={[styles.bubbleText, { color: inkOn(iconColor) }]}>{row.title.slice(0, 1).toUpperCase()}</Text>
          </View>
        )}
        {last ? null : <View style={[styles.stem, { backgroundColor: stem }]} />}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={row.title} onPress={onOpen} style={styles.info}>
        <StrikeTitle title={row.title} done={row.kind === 'task' && row.done} ink={ink} wash={wash} />
        <View style={styles.meta}>
          <Text style={[styles.metaText, { color: muted }]}>{timeLabel(row)}</Text>
          <Text style={[styles.metaText, { color: muted }]}>{durationLabel(row)}</Text>
        </View>
      </Pressable>
      <Text style={[styles.chevron, { color: muted }]}>›</Text>
    </View>
  );
}

function EventSheet({
  progress,
  row,
  items,
  today,
  dark,
  ink,
  muted,
  wash,
  onClose,
  onToggle,
}: {
  progress: Animated.Value;
  row: Occurrence;
  items: Item[];
  today: string;
  dark: boolean;
  ink: string;
  muted: string;
  wash: string;
  onClose: () => void;
  onToggle: () => void;
}) {
  const item = items.find((entry) => entry.id === row.itemId);
  const done = item ? item.doneDates.includes(row.date) || (item.date === today && item.doneDates.includes(today) && row.date < today) : row.done;
  const [pin] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!row.location) return;
    pin.setValue(0);
    Animated.sequence([
      Animated.delay(270),
      Animated.timing(pin, { toValue: 1, duration: 280, easing: EASE, useNativeDriver: true }),
      Animated.timing(pin, { toValue: 2, duration: 120, easing: EASE, useNativeDriver: true }),
    ]).start();
  }, [pin, row.location]);

  const scale = pin.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1.6, 1] });

  return (
    <View style={styles.sheetHost} pointerEvents="box-none">
      <Animated.View style={[styles.overlay, { opacity: progress }]}>
        <Pressable accessibilityLabel="Close event" style={styles.overlayFill} onPress={onClose} />
      </Animated.View>
      <Animated.View
        testID="event-sheet"
        style={[
          styles.sheet,
          {
            backgroundColor: dark ? 'rgba(28,26,23,0.9)' : 'rgba(255,255,255,0.84)',
            transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [440, 0] }) }],
          },
          blur,
        ]}
      >
        <View style={styles.sheetTop}>
          <Text style={[styles.sheetTime, { color: ink }]}>{timeLabel(row)}</Text>
          <Pressable accessibilityLabel="Close" testID="sheet-close" onPress={onClose} hitSlop={8}>
            <Text style={[styles.close, { color: muted }]}>Close</Text>
          </Pressable>
        </View>
        <Text style={[styles.sheetDuration, { color: muted }]}>{durationLabel(row)}</Text>
        <View style={styles.sheetTitle}>
          {row.kind === 'task' ? (
            <ArcCheck done={done} onPress={onToggle} label={`${row.title}, ${done ? 'done' : 'not done'}`} />
          ) : null}
          <StrikeTitle title={row.title} done={row.kind === 'task' && done} ink={ink} wash={wash} />
        </View>
        {row.location ? (
          <View style={styles.place}>
            <Animated.View style={[styles.pin, { transform: [{ scale }] }]}>
              <View style={styles.pinHead} />
              <View style={styles.pinPoint} />
            </Animated.View>
            <Text style={[styles.placeText, { color: ink }]}>{row.location}</Text>
          </View>
        ) : (
          <Text style={[styles.placeText, { color: muted }]}>No place</Text>
        )}
      </Animated.View>
    </View>
  );
}

function timeLabel(row: Occurrence): string {
  if (row.startMinutes == null) return 'All day';
  return formatMinutes(row.startMinutes);
}

function durationLabel(row: Occurrence): string {
  if (row.startMinutes == null) return 'All day';
  const end = row.endMinutes != null && row.endMinutes > row.startMinutes ? row.endMinutes : row.startMinutes + 60;
  const mins = end - row.startMinutes;
  if (mins < 60) return mins === 1 ? '1 minute' : `${mins} minutes`;
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  const hourLabel = hours === 1 ? '1 hour' : `${hours} hours`;
  if (rest === 0) return hourLabel;
  return `${hourLabel} ${rest} minutes`;
}

const gradient =
  Platform.OS === 'web'
    ? ({ backgroundImage: 'linear-gradient(to bottom right, #6666ff, #a64dff)' } as const)
    : { backgroundColor: '#7A5CFF' };

const blur: ViewStyle | null = Platform.OS === 'web' ? ({ backdropFilter: 'blur(20px)' } as unknown as ViewStyle) : null;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: {
    overflow: 'hidden',
    backgroundColor: '#6666FF',
    paddingHorizontal: 20,
    shadowColor: '#330066',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
  titleRow: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  filters: {
    flexDirection: 'row',
    gap: 16,
    position: 'relative',
    paddingBottom: 8,
  },
  filter: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 15,
    fontWeight: '600',
  },
  filterOn: {
    color: '#FFFFFF',
  },
  underline: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingTop: 18,
  },
  disc: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekday: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 12,
    fontWeight: '600',
  },
  dayNum: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '300',
  },
  heroCopy: {
    gap: 4,
  },
  count: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 15,
    fontWeight: '600',
  },
  month: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 108,
    gap: 16,
  },
  search: {
    height: 46,
    justifyContent: 'center',
  },
  searchField: {
    height: 46,
    borderRadius: 23,
    paddingLeft: 48,
    paddingRight: 16,
    fontSize: 16,
  },
  placeholder: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  placeholderText: {
    fontSize: 16,
  },
  warning: {
    fontSize: 14,
    lineHeight: 19,
  },
  empty: {
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 28,
    gap: 8,
  },
  rail: {
    width: 52,
    alignItems: 'center',
  },
  bubble: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleText: {
    fontSize: 20,
    fontWeight: '700',
  },
  stem: {
    width: 2,
    flexGrow: 1,
    minHeight: 28,
    marginTop: 4,
  },
  info: {
    flex: 1,
    paddingTop: 4,
    gap: 4,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaText: {
    fontSize: 14,
    lineHeight: 20,
  },
  chevron: {
    fontSize: 28,
    lineHeight: 32,
    opacity: 0.35,
    paddingTop: 8,
  },
  fab: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    bottom: 18,
    left: '50%',
    marginLeft: -28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  fabPlus: {
    fontSize: 32,
    lineHeight: 34,
    fontWeight: '500',
  },
  sheetHost: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    zIndex: 20,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  overlayFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheet: {
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 32,
    gap: 8,
  },
  sheetTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTime: {
    fontSize: 28,
    fontWeight: '700',
  },
  close: {
    fontSize: 16,
    fontWeight: '700',
  },
  sheetDuration: {
    fontSize: 16,
  },
  sheetTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  pin: {
    width: 18,
    height: 26,
    alignItems: 'center',
  },
  pinHead: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#E66B6B',
  },
  pinPoint: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#E66B6B',
    marginTop: -4,
  },
  placeText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
