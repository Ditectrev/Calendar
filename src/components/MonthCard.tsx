import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { WeatherStub } from '@/components/WeatherStub';
import { NEW_TASK_COLOR, TASK_CHIPS, inkOn, type TaskChip } from '@/model/chips';
import { formatLongDate, formatMonthTitle, monthGrid, parseISO, type MonthCell } from '@/model/dates';
import { dayOccurrences } from '@/model/schedule';
import type { Draft, Item } from '@/model/types';
import { useTheme } from '@/theme/ThemeProvider';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const COLUMN_DELAY = 86;
const SWEEP = Easing.bezier(0.77, 0, 0.175, 1);
const LAYER_SHIFT = 96;

type Phase = 'idle' | 'picking' | 'colored';
type Sweep = 'off' | 'enter' | 'exit';

type Props = {
  cursor: string;
  today: string;
  items: Item[];
  onShift: (delta: number) => void;
  onToday: () => void;
  onApply: (draft: Draft) => string;
  onRemove: (id: string) => void;
};

export function MonthCard({ cursor, today, items, onShift, onToday, onApply, onRemove }: Props) {
  const { colors, resolved } = useTheme();
  const dark = resolved === 'dark';
  const paper = dark ? darkPaper : lightPaper;
  const weeks = weeksOf(monthGrid(cursor));
  const dayNumber = parseISO(cursor).d;

  const [anchor, setAnchor] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [picked, setPicked] = useState<string | null>(null);
  const [activeColor, setActiveColor] = useState<string | null>(null);
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const [sweep, setSweep] = useState<Sweep>('off');
  const [sweepId, setSweepId] = useState(0);
  const [popToken, setPopToken] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [custom, setCustom] = useState('');
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimer.current) clearTimeout(exitTimer.current);
    };
  }, []);

  const rangeStart = anchor && end ? (anchor < end ? anchor : end) : null;
  const rangeEnd = anchor && end ? (anchor > end ? anchor : end) : null;
  const endWeek = rangeEnd ? weeks.findIndex((week) => week.some((cell) => cell.date === rangeEnd)) : -1;
  const showPanel = Boolean(rangeEnd) && (phase === 'picking' || phase === 'colored' || exiting);

  const finishReset = () => {
    setAnchor(null);
    setEnd(null);
    setPhase('idle');
    setPicked(null);
    setActiveColor(null);
    setSweep('off');
    setExiting(false);
    setCustom('');
  };

  const onDay = (date: string) => {
    if (phase === 'colored' || exiting) return;
    if (!anchor || end) {
      setAnchor(date);
      setEnd(null);
      setPhase('idle');
      setPicked(null);
      return;
    }
    setAnchor(anchor < date ? anchor : date);
    setEnd(anchor < date ? date : anchor);
    setPhase('picking');
  };

  const apply = (chip: TaskChip | { id: 'new'; label: string; color: string }, title: string) => {
    if (!rangeStart || !rangeEnd || exiting) return;
    if (appliedId) onRemove(appliedId);
    const id = onApply({
      kind: 'task',
      title: title.trim() || chip.label,
      date: rangeStart,
      endDate: rangeEnd,
      color: chip.color,
      startMinutes: null,
      endMinutes: null,
      location: null,
      repeat: 'none',
      alertMinutes: null,
    });
    setAppliedId(id);
    setPicked(chip.id);
    setActiveColor(chip.color);
    setPhase('colored');
    setSweep('enter');
    setSweepId((value) => value + 1);
    setPopToken((value) => value + 1);
  };

  const reset = () => {
    if (exitTimer.current) clearTimeout(exitTimer.current);
    if (appliedId) {
      onRemove(appliedId);
      setAppliedId(null);
    }
    if (phase === 'colored') {
      setExiting(true);
      setSweep('exit');
      setSweepId((value) => value + 1);
      exitTimer.current = setTimeout(finishReset, 1000 + COLUMN_DELAY * 6);
      return;
    }
    finishReset();
  };

  return (
    <View style={[styles.card, { backgroundColor: paper.sheet }]}>
      <View style={[styles.header, { backgroundColor: paper.header }]}>
        <View style={styles.identity}>
          <Text style={styles.dayNumber}>{dayNumber}</Text>
          <Text style={styles.month}>{formatMonthTitle(cursor)}</Text>
          <View style={styles.nav}>
            <Pressable accessibilityLabel="Previous month" testID="prev-month" hitSlop={8} onPress={() => onShift(-1)}>
              <Text style={styles.navMark}>‹</Text>
            </Pressable>
            <Pressable accessibilityLabel="Next month" testID="next-month" hitSlop={8} onPress={() => onShift(1)}>
              <Text style={styles.navMark}>›</Text>
            </Pressable>
            <Pressable accessibilityLabel="Jump to today" testID="jump-today" hitSlop={8} onPress={onToday}>
              <Text style={styles.todayLink}>Today</Text>
            </Pressable>
          </View>
        </View>
        <WeatherStub />
      </View>
      <View style={styles.body}>
        <View pointerEvents="none" style={styles.rings}>
          <Binder />
          <Binder />
        </View>
        <View style={styles.weekdays}>
          {WEEKDAYS.map((label) => (
            <Text key={label} style={[styles.weekday, { color: paper.weekday }]}>
              {label}
            </Text>
          ))}
        </View>
        {weeks.map((week, weekIndex) => (
          <View key={week[0].date}>
            <View style={styles.week}>
              {week.map((cell, column) => {
                const inRange = Boolean(rangeStart && rangeEnd && cell.date >= rangeStart && cell.date <= rangeEnd);
                const saved = savedFill(items, cell.date, inRange && sweep !== 'off');
                return (
                  <DayCell
                    key={cell.date}
                    cell={cell}
                    column={column}
                    isToday={cell.date === today}
                    isAnchor={anchor === cell.date && !end}
                    inRange={inRange}
                    showWash={inRange && phase === 'picking' && !exiting}
                    sweep={inRange ? sweep : 'off'}
                    sweepId={sweepId}
                    sweepColor={inRange ? activeColor : null}
                    saved={saved}
                    falling={endWeek >= 0 && weekIndex > endWeek && (phase === 'picking' || phase === 'colored') && !exiting}
                    popToken={popToken}
                    busy={dayOccurrences(items, cell.date).length > 0}
                    paper={paper}
                    onPress={onDay}
                  />
                );
              })}
            </View>
            {showPanel && weekIndex === endWeek ? (
              <ChipPanel
                picked={picked}
                custom={custom}
                exiting={exiting}
                onCustom={setCustom}
                onPick={(chip) => apply(chip, chip.label)}
                onCreate={() => apply({ id: 'new', label: 'new', color: NEW_TASK_COLOR }, custom || 'new')}
                onReset={reset}
              />
            ) : null}
          </View>
        ))}
      </View>
      <Text style={[styles.hint, { color: colors.faint }]}>
        {phase === 'colored'
          ? 'Reset sends the color away.'
          : phase === 'picking'
            ? 'Pick a color. Reset clears the range.'
            : anchor
              ? 'Tap the last day of the range.'
              : 'Tap two days, then a color. Reset clears it.'}
      </Text>
    </View>
  );
}

function savedFill(items: Item[], date: string, hidden: boolean): string | null {
  if (hidden) return null;
  for (const item of items) {
    if (!item.color || item.repeat !== 'none') continue;
    const end = item.endDate && item.endDate >= item.date ? item.endDate : item.date;
    if (date >= item.date && date <= end) return item.color;
  }
  return null;
}

function weeksOf(cells: MonthCell[]): MonthCell[][] {
  const weeks: MonthCell[][] = [];
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7));
  return weeks;
}

type Paper = {
  header: string;
  sheet: string;
  weekday: string;
  day: string;
  today: string;
  outside: string;
  hover: string;
  wash: string;
};

const lightPaper: Paper = {
  header: '#E66B6B',
  sheet: '#FFFFFF',
  weekday: '#C44747',
  day: '#555555',
  today: '#C44747',
  outside: '#6F6962',
  hover: '#76706A',
  wash: 'rgba(0,0,0,0.55)',
};

const darkPaper: Paper = {
  header: '#A33D3D',
  sheet: '#1C1A17',
  weekday: '#F0A090',
  day: '#F4EFE8',
  today: '#F0A090',
  outside: '#8C847C',
  hover: '#4A433C',
  wash: 'rgba(255,255,255,0.28)',
};

function Binder() {
  return (
    <View>
      <View style={styles.clip} />
      <View style={styles.clip} />
    </View>
  );
}

function DayCell({
  cell,
  column,
  isToday,
  isAnchor,
  inRange,
  showWash,
  sweep,
  sweepId,
  sweepColor,
  saved,
  falling,
  popToken,
  busy,
  paper,
  onPress,
}: {
  cell: MonthCell;
  column: number;
  isToday: boolean;
  isAnchor: boolean;
  inRange: boolean;
  showWash: boolean;
  sweep: Sweep;
  sweepId: number;
  sweepColor: string | null;
  saved: string | null;
  falling: boolean;
  popToken: number;
  busy: boolean;
  paper: Paper;
  onPress: (date: string) => void;
}) {
  const [hover, setHover] = useState(false);
  const [revealedId, setRevealedId] = useState(0);
  const [wash] = useState(() => new Animated.Value(0));
  const [layer] = useState(() => new Animated.Value(-1));
  const [scale] = useState(() => new Animated.Value(1));
  const [fall] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!(sweep === 'enter' && sweepColor)) return;
    const id = sweepId;
    const timer = setTimeout(() => setRevealedId(id), column * COLUMN_DELAY + 1000);
    return () => clearTimeout(timer);
  }, [column, sweep, sweepColor, sweepId]);

  const pending = sweep === 'enter' && Boolean(sweepColor) && revealedId !== sweepId;
  const washOn = showWash || pending;

  useEffect(() => {
    Animated.timing(wash, {
      toValue: washOn ? 1 : 0,
      duration: 300,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [wash, washOn]);

  useEffect(() => {
    if (!sweepColor || sweep === 'off') return;
    if (sweep === 'enter') layer.setValue(-1);
    Animated.timing(layer, {
      toValue: sweep === 'enter' ? 0 : 1,
      duration: 1000,
      delay: column * COLUMN_DELAY,
      easing: SWEEP,
      useNativeDriver: true,
    }).start();
  }, [column, layer, sweep, sweepColor, sweepId]);

  useEffect(() => {
    if (popToken === 0 || !inRange) return;
    scale.setValue(1);
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.5,
        duration: 300,
        delay: column * COLUMN_DELAY,
        easing: SWEEP,
        useNativeDriver: true,
      }),
      Animated.timing(scale, { toValue: 1, duration: 300, easing: SWEEP, useNativeDriver: true }),
    ]).start();
  }, [column, inRange, popToken, scale]);

  useEffect(() => {
    Animated.timing(fall, {
      toValue: falling ? 1 : 0,
      duration: 600,
      delay: column * COLUMN_DELAY,
      easing: SWEEP,
      useNativeDriver: true,
    }).start();
  }, [column, fall, falling]);

  const filled = Boolean(saved || sweepColor || washOn);
  const hoverOn = hover && !filled;
  const ink = saved
    ? inkOn(saved)
    : sweepColor && !pending
      ? inkOn(sweepColor)
      : washOn || hoverOn
        ? '#FFFFFF'
        : isToday
          ? paper.today
          : cell.inMonth
            ? paper.day
            : paper.outside;

  return (
    <Animated.View
      pointerEvents={falling ? 'none' : 'auto'}
      style={[
        styles.cellWrap,
        {
          opacity: fall.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
          transform: [{ translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, 72] }) }],
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={formatLongDate(cell.date)}
        accessibilityState={{ selected: inRange || isAnchor }}
        testID={`day-${cell.date}`}
        onHoverIn={() => setHover(true)}
        onHoverOut={() => setHover(false)}
        onPress={() => onPress(cell.date)}
        style={[
          styles.cell,
          { backgroundColor: saved ?? (hoverOn ? paper.hover : 'transparent') },
          isAnchor && { borderColor: paper.today, borderWidth: 2 },
        ]}
      >
        <Animated.View pointerEvents="none" style={[styles.wash, { backgroundColor: paper.wash, opacity: wash }]} />
        {sweepColor ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.layer,
              {
                backgroundColor: sweepColor,
                transform: [
                  {
                    translateX: layer.interpolate({
                      inputRange: [-1, 0, 1],
                      outputRange: [-LAYER_SHIFT, 0, LAYER_SHIFT],
                    }),
                  },
                ],
              },
            ]}
          />
        ) : null}
        <Animated.Text style={[styles.dayLabel, { color: ink, transform: [{ scale }] }]}>{parseISO(cell.date).d}</Animated.Text>
        {busy && !filled ? <View style={[styles.tick, { backgroundColor: paper.today }]} /> : <View style={styles.tickSpacer} />}
      </Pressable>
    </Animated.View>
  );
}

function ChipPanel({
  picked,
  custom,
  exiting,
  onCustom,
  onPick,
  onCreate,
  onReset,
}: {
  picked: string | null;
  custom: string;
  exiting: boolean;
  onCustom: (value: string) => void;
  onPick: (chip: TaskChip) => void;
  onCreate: () => void;
  onReset: () => void;
}) {
  const [enter] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(enter, {
      toValue: exiting ? 0 : 1,
      duration: exiting ? 280 : 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter, exiting]);

  return (
    <Animated.View
      pointerEvents={exiting ? 'none' : 'auto'}
      style={{
        opacity: enter,
        zIndex: 5,
        transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [-18, 0] }) }],
      }}
    >
      <View style={styles.chips}>
        {TASK_CHIPS.map((chip, index) => (
          <SlideChip
            key={chip.id}
            index={index}
            color={chip.color}
            width={chip.width}
            label={chip.label}
            selected={picked === chip.id}
            onPress={() => onPick(chip)}
          />
        ))}
        <SlideChip index={4} color={NEW_TASK_COLOR} width="100%" label="new" selected={picked === 'new'} onPress={onCreate}>
          <Pressable accessibilityLabel="Add new task" testID="chip-new" onPress={onCreate} style={styles.plusHit}>
            <View style={[styles.plus, { borderColor: inkOn(NEW_TASK_COLOR) }]}>
              <Text style={[styles.plusMark, { color: inkOn(NEW_TASK_COLOR) }]}>+</Text>
            </View>
          </Pressable>
          <TextInput
            value={custom}
            onChangeText={onCustom}
            onSubmitEditing={onCreate}
            placeholder="Add new task"
            placeholderTextColor="rgba(28,25,23,0.55)"
            accessibilityLabel="New task name"
            testID="new-task-input"
            style={[styles.newInput, { color: inkOn(NEW_TASK_COLOR) }]}
          />
        </SlideChip>
        <SlideChip index={5} color="#FFFFFF" width="100%" label="Reset" selected={false} onPress={onReset} reset />
      </View>
    </Animated.View>
  );
}

function SlideChip({
  index,
  color,
  width,
  label,
  selected,
  onPress,
  reset,
  children,
}: {
  index: number;
  color: string;
  width: `${number}%` | '100%';
  label: string;
  selected: boolean;
  onPress: () => void;
  reset?: boolean;
  children?: ReactNode;
}) {
  const from = index % 2 === 0 ? -220 : -520;
  const [slide] = useState(() => new Animated.Value(from));
  const [nudge] = useState(() => new Animated.Value(0));
  const [tick] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(slide, {
      toValue: 0,
      duration: 1000,
      easing: SWEEP,
      useNativeDriver: true,
    }).start();
  }, [slide]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(nudge, {
        toValue: selected ? 16 : 0,
        duration: 300,
        easing: SWEEP,
        useNativeDriver: true,
      }),
      Animated.timing(tick, {
        toValue: selected ? 1 : 0,
        duration: 100,
        delay: selected ? 200 : 0,
        useNativeDriver: true,
      }),
    ]).start();
  }, [nudge, selected, tick]);

  const ink = reset ? '#6B645C' : inkOn(color);
  const body = children ?? (
    <Animated.View style={[styles.chipLabel, { transform: [{ translateX: nudge }] }]}>
      <Animated.Text style={[styles.check, { color: ink, opacity: tick, transform: [{ scale: tick }] }]}>✓</Animated.Text>
      <Text style={[styles.chipText, { color: ink }, reset && styles.resetText]}>{label}</Text>
    </Animated.View>
  );

  return (
    <Animated.View style={{ width, transform: [{ translateX: slide }] }}>
      {children ? (
        <View style={[styles.chip, { backgroundColor: color }]}>{body}</View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={reset ? 'Reset' : label}
          accessibilityState={{ selected }}
          testID={reset ? 'range-reset' : `chip-${label}`}
          onPress={onPress}
          style={[styles.chip, { backgroundColor: color }, reset && styles.reset]}
        >
          {body}
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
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
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 8,
  },
  navMark: {
    color: '#FFFFFF',
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '500',
  },
  todayLink: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  rings: {
    position: 'absolute',
    left: 4,
    right: 4,
    top: -18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 4,
  },
  clip: {
    width: 8,
    height: 16,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(28,25,23,0.18)',
    marginBottom: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 1,
    elevation: 2,
  },
  body: {
    paddingHorizontal: 8,
    paddingTop: 28,
    paddingBottom: 8,
  },
  weekdays: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    paddingVertical: 8,
  },
  week: {
    flexDirection: 'row',
    zIndex: 1,
  },
  cellWrap: {
    flex: 1,
  },
  cell: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 4,
    paddingVertical: 6,
  },
  wash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dayLabel: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '700',
  },
  tick: {
    width: 14,
    height: 3,
    borderRadius: 2,
    marginTop: 3,
  },
  tickSpacer: {
    height: 6,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
    marginTop: 4,
    marginBottom: 6,
  },
  chip: {
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chipLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chipText: {
    fontSize: 16,
    fontWeight: '700',
  },
  check: {
    fontSize: 16,
    fontWeight: '700',
  },
  reset: {
    height: 48,
    minHeight: 48,
    paddingVertical: 0,
  },
  resetText: {
    textTransform: 'uppercase',
    letterSpacing: 3,
    fontSize: 13,
    fontWeight: '700',
  },
  plusHit: {
    position: 'absolute',
    left: 14,
    zIndex: 1,
  },
  plus: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusMark: {
    fontSize: 16,
    lineHeight: 18,
    fontWeight: '700',
  },
  newInput: {
    marginLeft: 36,
    fontSize: 16,
    fontWeight: '700',
    paddingVertical: 0,
  },
  hint: {
    fontSize: 13,
    lineHeight: 18,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
});
