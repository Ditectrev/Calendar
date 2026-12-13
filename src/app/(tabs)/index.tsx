import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MonthCard } from '@/components/MonthCard';
import { ThemeSwitch } from '@/components/ThemeSwitch';
import { useItems } from '@/data/ItemsProvider';
import { shiftMonth, todayISO } from '@/model/dates';
import { useTheme } from '@/theme/ThemeProvider';

export default function MonthScreen() {
  const { colors } = useTheme();
  const { items, warning, addItem, removeItem } = useItems();
  const insets = useSafeAreaInsets();
  const today = todayISO();
  const [cursor, setCursor] = useState(today);

  return (
    <View style={[styles.fill, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 10 }]} keyboardShouldPersistTaps="handled">
        <ThemeSwitch />
        {warning ? <Text style={[styles.warning, { color: colors.event }]}>{warning}</Text> : null}
        <MonthCard
          cursor={cursor}
          today={today}
          items={items}
          onShift={(delta) => setCursor((current) => shiftMonth(current, delta))}
          onToday={() => setCursor(todayISO())}
          onApply={addItem}
          onRemove={removeItem}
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
    paddingBottom: 28,
    gap: 14,
  },
  warning: {
    fontSize: 14,
    lineHeight: 19,
  },
});
