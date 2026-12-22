import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text, TextInput } from '@/components/AppText';
import { SentenceMic } from '@/components/SentenceMic';
import { TaskMark } from '@/components/TaskMark';
import { WhenFields } from '@/components/WhenFields';
import { useItems } from '@/data/ItemsProvider';
import { TASK_COLORS } from '@/model/marks';
import { canSave, parseSentence } from '@/parse/sentence';
import { TASK_ICONS, type Draft, type Kind, type Repeat } from '@/model/types';
import { inkOn } from '@/model/chips';
import { useTheme } from '@/theme/ThemeProvider';

const REPEATS: { id: Repeat; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekdays', label: 'Weekdays' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

const ALERTS: { id: number | null; label: string }[] = [
  { id: null, label: 'None' },
  { id: 5, label: '5 min' },
  { id: 15, label: '15 min' },
  { id: 30, label: '30 min' },
  { id: 60, label: '1 hour' },
];

export function ComposerForm() {
  const { colors } = useTheme();
  const { addItem } = useItems();
  const insets = useSafeAreaInsets();
  const touched = useRef(new Set<keyof Draft>());
  const [sentence, setSentence] = useState('');
  const [draft, setDraft] = useState<Draft>(() => parseSentence('', new Date()));

  const changeSentence = (text: string) => {
    setSentence(text);
    const parsed = parseSentence(text, new Date());
    setDraft((prev) => applyParse(prev, parsed, touched.current));
  };

  const hearSentence = (text: string) => {
    touched.current.clear();
    changeSentence(text);
  };

  const patch = (partial: Partial<Draft>, fields: (keyof Draft)[]) => {
    for (const field of fields) touched.current.add(field);
    setDraft((prev) => ({ ...prev, ...partial }));
  };

  const setStart = (startMinutes: number | null) => {
    if (startMinutes == null) {
      patch({ startMinutes: null, endMinutes: null }, ['startMinutes', 'endMinutes']);
      return;
    }
    const end =
      draft.kind === 'event'
        ? draft.endMinutes != null && draft.endMinutes > startMinutes
          ? draft.endMinutes
          : Math.min(1439, startMinutes + 60)
        : null;
    patch({ startMinutes, endMinutes: end }, ['startMinutes', 'endMinutes']);
  };

  const discard = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const save = () => {
    if (!canSave(draft)) return;
    addItem({ ...draft, title: draft.title.trim(), location: draft.location?.trim() || null });
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const alertChoices = draft.alertMinutes != null && !ALERTS.some((choice) => choice.id === draft.alertMinutes)
    ? [...ALERTS, { id: draft.alertMinutes, label: `${draft.alertMinutes} min` }]
    : ALERTS;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.top}>
          <Pressable accessibilityRole="button" accessibilityLabel="Discard draft" testID="discard-button" onPress={discard}>
            <Text style={[styles.discard, { color: colors.muted }]}>Discard</Text>
          </Pressable>
          <Text style={[styles.heading, { color: colors.ink }]}>New</Text>
          <View style={styles.topSpacer} />
        </View>

        <TextInput
          value={sentence}
          onChangeText={changeSentence}
          placeholder="Call dentist today at 2pm"
          placeholderTextColor={colors.faint}
          accessibilityLabel="Sentence"
          testID="sentence-input"
          multiline
          style={[styles.sentence, { color: colors.ink, backgroundColor: colors.card, borderColor: colors.line }]}
        />
        <SentenceMic sentence={sentence} onTranscript={hearSentence} />
        <Text style={[styles.note, { color: colors.faint }]}>Saved on this phone. No account.</Text>

        <Text style={[styles.label, { color: colors.muted }]}>Title</Text>
        <TextInput
          value={draft.title}
          onChangeText={(title) => patch({ title }, ['title'])}
          accessibilityLabel="Title"
          testID="title-input"
          style={[styles.field, { color: colors.ink, backgroundColor: colors.card, borderColor: colors.line }]}
        />

        <Text style={[styles.label, { color: colors.muted }]}>When</Text>
        <View style={styles.chips}>
          <Chip label="Event" selected={draft.kind === 'event'} onPress={() => patch(kindPatch(draft, 'event'), ['kind', 'endMinutes'])} />
          <Chip label="Task" selected={draft.kind === 'task'} onPress={() => patch(kindPatch(draft, 'task'), ['kind', 'endMinutes'])} />
        </View>
        <WhenFields
          date={draft.date}
          kind={draft.kind}
          startMinutes={draft.startMinutes}
          endMinutes={draft.endMinutes}
          onDate={(date) => patch({ date }, ['date'])}
          onStart={setStart}
          onEnd={(endMinutes) => patch({ endMinutes }, ['endMinutes'])}
        />

        <Text style={[styles.label, { color: colors.muted }]}>Icon</Text>
        <View style={styles.swatches}>
          {TASK_ICONS.map((icon) => {
            const selected = draft.icon === icon;
            const fill = draft.color ?? colors.primary;
            return (
              <Pressable
                key={icon}
                accessibilityRole="button"
                accessibilityLabel={`${icon} icon`}
                accessibilityState={{ selected }}
                onPress={() => patch({ icon: selected ? null : icon }, ['icon'])}
                style={[styles.iconHit, { backgroundColor: selected ? fill : colors.chip, borderColor: selected ? fill : colors.line }]}
              >
                <TaskMark name={icon} color={selected ? inkOn(fill) : colors.ink} />
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.muted }]}>Color</Text>
        <View style={styles.swatches}>
          {TASK_COLORS.map((color) => {
            const value = color.toLowerCase();
            const selected = draft.color === value;
            return (
              <Pressable
                key={color}
                accessibilityRole="button"
                accessibilityLabel={`Color ${color}`}
                accessibilityState={{ selected }}
                onPress={() => patch({ color: selected ? null : value }, ['color'])}
                style={[styles.colorHit, { backgroundColor: color, borderColor: selected ? colors.ink : 'transparent' }]}
              />
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.muted }]}>Where</Text>
        <TextInput
          value={draft.location ?? ''}
          onChangeText={(location) => patch({ location: location || null }, ['location'])}
          placeholder="Location"
          placeholderTextColor={colors.faint}
          accessibilityLabel="Location"
          style={[styles.field, { color: colors.ink, backgroundColor: colors.card, borderColor: colors.line }]}
        />

        <Text style={[styles.label, { color: colors.muted }]}>Repeat</Text>
        <View style={styles.chips}>
          {REPEATS.map((option) => (
            <Chip key={option.id} label={option.label} selected={draft.repeat === option.id} onPress={() => patch({ repeat: option.id }, ['repeat'])} />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.muted }]}>Alert</Text>
        <View style={styles.chips}>
          {alertChoices.map((option) => (
            <Chip
              key={String(option.id)}
              label={option.label}
              selected={draft.alertMinutes === option.id}
              onPress={() => patch({ alertMinutes: option.id }, ['alertMinutes'])}
            />
          ))}
        </View>
        <Text style={[styles.note, { color: colors.faint }]}>The alert is kept with the item. This version does not notify.</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSave(draft) }}
          testID="save-button"
          disabled={!canSave(draft)}
          onPress={save}
          style={[styles.save, { backgroundColor: canSave(draft) ? colors.primary : colors.chip }]}
        >
          <Text style={[styles.saveText, { color: canSave(draft) ? colors.onPrimary : colors.muted }]}>Save</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.chip,
          borderWidth: 2,
          borderColor: selected ? colors.primary : colors.line,
        },
      ]}
    >
      <Text style={{ color: selected ? colors.onPrimary : colors.ink, fontWeight: '600', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

function applyParse(prev: Draft, parsed: Draft, touched: Set<keyof Draft>): Draft {
  const next = { ...parsed };
  for (const field of touched) {
    (next as Record<keyof Draft, Draft[keyof Draft]>)[field] = prev[field];
  }
  if (next.kind === 'task') next.endMinutes = null;
  return next;
}

function kindPatch(draft: Draft, kind: Kind): Partial<Draft> {
  if (kind === 'task') return { kind, endMinutes: null };
  const end = draft.startMinutes == null ? null : draft.endMinutes ?? Math.min(1439, draft.startMinutes + 60);
  return { kind, endMinutes: end };
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    gap: 8,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  topSpacer: {
    width: 64,
  },
  discard: {
    fontSize: 16,
    fontWeight: '600',
    width: 64,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
  },
  sentence: {
    minHeight: 88,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    lineHeight: 24,
    textAlignVertical: 'top',
  },
  note: {
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  field: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 44,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconHit: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorHit: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 36,
    justifyContent: 'center',
  },
  save: {
    marginTop: 16,
    minHeight: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 17,
    fontWeight: '700',
  },
});
