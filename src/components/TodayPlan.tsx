import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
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

import { ArcCheck, StrikeTitle } from '@/components/DrawnStrike';
import { TaskMark } from '@/components/TaskMark';
import { WeatherStub } from '@/components/WeatherStub';
import { useItems } from '@/data/ItemsProvider';
import { TASK_CHIPS, inkOn } from '@/model/chips';
import { formatMinutes, formatMonthTitle, parseISO, todayISO } from '@/model/dates';
import { dayOccurrences, todayAgenda } from '@/model/schedule';
import type { Item, Occurrence } from '@/model/types';
import { useTheme } from '@/theme/ThemeProvider';

const EASE = Easing.inOut(Easing.ease);
const MARKER = 52;
const ITEM_GAP = 28;
const TASK_RING = 25;

function taskKey(row: Occurrence): string {
  return `${row.itemId}:${row.date}`;
}

export function TodayPlan() {
  const { colors, resolved } = useTheme();
  const { items, warning, toggleDone } = useItems();
  const today = todayISO();
  const dark = resolved === 'dark';
  const [filter, setFilter] = useState<'open' | 'done'>('open');
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [boxWidth, setBoxWidth] = useState(280);
  const [shown, setShown] = useState<Occurrence | null>(null);
  const [sheetOn, setSheetOn] = useState(false);

  const agenda = todayAgenda(items, today);
  const todayRows = dayOccurrences(items, today);
  const openRows = [...agenda.overdue, ...todayRows];
  const doneRows = todayRows.filter((row) => row.done);
  const plans = openRows.length;

  const [shift] = useState(() => new Animated.Value(0));
  const [textFade] = useState(() => new Animated.Value(1));
  const [underline] = useState(() => new Animated.Value(0));
  const [listShift] = useState(() => new Animated.Value(0));
  const [listOpacity] = useState(() => new Animated.Value(1));
  const [sheet] = useState(() => new Animated.Value(0));
  const sheetGen = useRef(0);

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
  const finishTask = (row: Occurrence) => {
    const item = items.find((entry) => entry.id === row.itemId);
    const date = item && row.date < today && item.doneDates.includes(today) ? today : row.date;
    toggleDone(row.itemId, date, today);
  };

  const swatches = [colors.primary, ...TASK_CHIPS.map((chip) => chip.color)];

  return (
    <View style={[styles.fill, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={[styles.header, { backgroundColor: colors.header }]}>
            <View style={styles.identity}>
              <Text style={[styles.dayNumber, { color: colors.onHeader }]}>{parseISO(today).d}</Text>
              <Text style={[styles.month, { color: colors.onHeader }]}>{formatMonthTitle(today)}</Text>
              <Text style={[styles.plans, { color: colors.onHeader }]}>
                {plans} {plans === 1 ? 'plan' : 'plans'}
              </Text>
            </View>
            <WeatherStub />
          </View>
          <View style={styles.body}>
            <View pointerEvents="none" style={styles.rings}>
              <View style={styles.ringPair}>
                <View style={styles.ring} />
                <View style={styles.ring} />
              </View>
              <View style={styles.ringPair}>
                <View style={styles.ring} />
                <View style={styles.ring} />
              </View>
            </View>
            <View style={styles.filters}>
              <Pressable accessibilityRole="tab" accessibilityState={{ selected: filter === 'open' }} testID="filter-open" onPress={() => choose('open')}>
                <Text style={[styles.filter, { color: filter === 'open' ? colors.ink : colors.muted }]}>Open</Text>
              </Pressable>
              <Pressable accessibilityRole="tab" accessibilityState={{ selected: filter === 'done' }} testID="filter-done" onPress={() => choose('done')}>
                <Text style={[styles.filter, { color: filter === 'done' ? colors.ink : colors.muted }]}>Done</Text>
              </Pressable>
              <Animated.View
                style={[
                  styles.underline,
                  { backgroundColor: colors.accent },
                  { transform: [{ translateX: underline.interpolate({ inputRange: [0, 1], outputRange: [0, 52] }) }] },
                ]}
              />
            </View>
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
                    nextKind={rows[index + 1]?.kind}
                    ink={colors.ink}
                    muted={colors.muted}
                    swatches={swatches}
                    mark={colors.accent}
                    stem={colors.line}
                    onOpen={() => openSheet(row)}
                    onToggle={row.kind === 'task' ? () => finishTask(row) : undefined}
                  />
                ))
              )}
            </Animated.View>
          </View>
        </View>
      </ScrollView>

      {sheetOn ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New event or task"
          testID="add-button"
          onPress={() => router.push('/compose')}
          style={[styles.fab, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.fabPlus, { color: colors.onPrimary }]}>+</Text>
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
          mark={colors.accent}
          pinColor={colors.primary}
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

function markerReach(kind: Occurrence['kind']) {
  return kind === 'task' ? TASK_RING / 2 : MARKER / 2;
}

function TimelineRow({
  row,
  last,
  nextKind,
  ink,
  muted,
  stem,
  swatches,
  mark,
  onOpen,
  onToggle,
}: {
  row: Occurrence;
  last: boolean;
  nextKind?: Occurrence['kind'];
  ink: string;
  muted: string;
  stem: string;
  swatches: string[];
  mark: string;
  onOpen: () => void;
  onToggle?: () => void;
}) {
  const iconColor = row.color ?? swatches[row.title.length % swatches.length];
  const stemBox = nextKind
    ? {
        top: MARKER / 2 + markerReach(row.kind),
        bottom: -(ITEM_GAP + MARKER / 2 - markerReach(nextKind)),
      }
    : null;
  return (
    <View style={styles.item} testID={`timeline-${row.itemId}-${row.date}`}>
      {stemBox ? <View style={[styles.stem, stemBox, { backgroundColor: stem }]} /> : null}
      <View style={styles.rail}>
        <View style={styles.marker}>
          {row.kind === 'task' ? (
            <ArcCheck done={row.done} color={iconColor} onPress={onToggle} label={`${row.title}, ${row.done ? 'done' : 'not done'}`} />
          ) : (
            <View style={[styles.bubble, { backgroundColor: iconColor }]}>
              {row.icon ? (
                <TaskMark name={row.icon} color={inkOn(iconColor)} size={22} />
              ) : (
                <Text style={[styles.bubbleText, { color: inkOn(iconColor) }]}>{row.title.slice(0, 1).toUpperCase()}</Text>
              )}
            </View>
          )}
        </View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={row.title} onPress={onOpen} style={styles.info}>
        <View style={styles.titleLine}>
          {row.kind === 'task' && row.icon ? <TaskMark name={row.icon} color={iconColor} size={16} /> : null}
          <StrikeTitle title={row.title} done={row.kind === 'task' && row.done} ink={ink} mark={row.color ?? mark} />
        </View>
        <View style={styles.meta}>
          <Text style={[styles.metaText, { color: muted }]}>{timeLabel(row)}</Text>
          <Text style={[styles.metaText, { color: muted }]}>{durationLabel(row)}</Text>
        </View>
      </Pressable>
      {row.kind === 'task' ? null : <Text style={[styles.chevron, { color: muted }]}>›</Text>}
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
  mark,
  pinColor,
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
  mark: string;
  pinColor: string;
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
            <ArcCheck done={done} color={row.color ?? mark} onPress={onToggle} label={`${row.title}, ${done ? 'done' : 'not done'}`} />
          ) : null}
          <StrikeTitle title={row.title} done={row.kind === 'task' && done} ink={ink} mark={mark} centered />
        </View>
        {row.location ? (
          <View style={styles.place}>
            <Animated.View style={[styles.pin, { transform: [{ scale }] }]}>
              <View style={[styles.pinHead, { backgroundColor: pinColor }]} />
              <View style={[styles.pinPoint, { borderTopColor: pinColor }]} />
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

const blur: ViewStyle | null = Platform.OS === 'web' ? ({ backdropFilter: 'blur(20px)' } as unknown as ViewStyle) : null;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 108,
  },
  card: {
    borderRadius: 16,
    overflow: 'visible',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 3,
  },
  header: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 28,
    paddingBottom: 26,
    paddingHorizontal: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  identity: {
    flex: 1,
  },
  dayNumber: {
    color: '#FFFFFF',
    fontSize: 84,
    lineHeight: 84,
    fontWeight: '900',
    letterSpacing: -2,
  },
  month: {
    color: '#FFFFFF',
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '500',
    textTransform: 'lowercase',
    marginTop: 2,
  },
  plans: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '700',
    marginTop: 8,
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 16,
    gap: 16,
  },
  rings: {
    position: 'absolute',
    left: 28,
    right: 28,
    top: -16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 4,
  },
  ringPair: {
    flexDirection: 'row',
    gap: 10,
  },
  ring: {
    width: 8,
    height: 32,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 1,
    elevation: 3,
  },
  filters: {
    flexDirection: 'row',
    gap: 16,
    position: 'relative',
    paddingBottom: 8,
    alignSelf: 'flex-end',
  },
  filter: {
    fontSize: 15,
    fontWeight: '600',
  },
  underline: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: 36,
    height: 3,
    borderRadius: 2,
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
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: ITEM_GAP,
    gap: 8,
  },
  rail: {
    width: MARKER,
    alignItems: 'center',
  },
  marker: {
    width: MARKER,
    height: MARKER,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  bubble: {
    width: MARKER,
    height: MARKER,
    borderRadius: MARKER / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleText: {
    fontSize: 20,
    fontWeight: '700',
  },
  stem: {
    position: 'absolute',
    left: (MARKER - 2) / 2,
    width: 2,
  },
  info: {
    flex: 1,
    paddingTop: 10,
    gap: 4,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  },
  pinPoint: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -4,
  },
  placeText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
