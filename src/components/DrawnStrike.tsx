import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';

import { AnimatedText } from '@/components/AppText';

const SIZE = 25;

type ArcEdge = 'top' | 'left' | 'bottom' | 'right';

type ArcCheckProps = {
  done: boolean;
  onPress?: () => void;
  label: string;
  color: string;
};

export function ArcCheck({ done, onPress, label, color }: ArcCheckProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={label}
      disabled={!onPress}
      hitSlop={10}
      onPress={onPress}
      style={styles.hit}
    >
      <ArcGlyph done={done} color={color} />
    </Pressable>
  );
}

export function ArcGlyph({ done, color }: { done: boolean; color: string }) {
  return (
    <View style={styles.checkbox}>
      <Arc edge="top" done={done} color={color} duration={400} delay={0} from="45deg" to="-225deg" />
      <Arc edge="left" done={done} color={color} duration={300} delay={100} from="45deg" to="-135deg" />
      <Arc edge="bottom" done={done} color={color} duration={200} delay={200} from="45deg" to="-45deg" />
      <Arc edge="right" done={done} color={color} duration={100} delay={300} from="45deg" to="45deg" />
      <Burst done={done} color={color} />
      <CheckMark done={done} color={color} />
    </View>
  );
}

export function StrikeTitle({
  title,
  done,
  ink,
  mark,
  centered = false,
}: {
  title: string;
  done: boolean;
  ink: string;
  mark: string;
  centered?: boolean;
}) {
  const [line] = useState(() => new Animated.Value(done ? 1 : 0));

  useEffect(() => {
    Animated.timing(line, {
      toValue: done ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [done, line]);

  const width = line.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const fade = line.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] });

  return (
    <View style={[styles.titleWrap, centered && styles.titleCentered]}>
      <AnimatedText style={[styles.title, { color: ink, opacity: fade }]}>{title}</AnimatedText>
      <Animated.View pointerEvents="none" style={[styles.line, { width, backgroundColor: mark }]} />
    </View>
  );
}

function Arc({
  edge,
  done,
  color,
  duration,
  delay,
  from,
  to,
}: {
  edge: ArcEdge;
  done: boolean;
  color: string;
  duration: number;
  delay: number;
  from: string;
  to: string;
}) {
  const [spin] = useState(() => new Animated.Value(done ? 1 : 0));

  useEffect(() => {
    Animated.timing(spin, {
      toValue: done ? 1 : 0,
      duration,
      delay,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  }, [delay, done, duration, spin]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  const opacity = spin.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.arc,
        {
          borderTopColor: edge === 'top' ? color : 'transparent',
          borderLeftColor: edge === 'left' ? color : 'transparent',
          borderBottomColor: edge === 'bottom' ? color : 'transparent',
          borderRightColor: edge === 'right' ? color : 'transparent',
          opacity,
          transform: [{ rotate }],
        },
      ]}
    />
  );
}

function Burst({ done, color }: { done: boolean; color: string }) {
  const [burst] = useState(() => new Animated.Value(done ? 1 : 0));

  useEffect(() => {
    Animated.timing(burst, {
      toValue: done ? 1 : 0,
      duration: 500,
      delay: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [burst, done]);

  const scale = burst.interpolate({ inputRange: [0, 1], outputRange: [0, 1.6] });
  const rotate = burst.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-90deg'] });
  const opacity = burst.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.burst, { borderColor: color, opacity, transform: [{ scale }, { rotate }] }]}
    />
  );
}

function CheckMark({ done, color }: { done: boolean; color: string }) {
  const [mark] = useState(() => new Animated.Value(done ? 1 : 0));

  useEffect(() => {
    Animated.timing(mark, {
      toValue: done ? 1 : 0,
      duration: 400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [done, mark]);

  return (
    <AnimatedText pointerEvents="none" style={[styles.mark, { color, transform: [{ scale: mark }] }]}>
      ✔
    </AnimatedText>
  );
}

const TITLE_LINE = 24;
const STRIKE_TOP = 12.7;

const styles = StyleSheet.create({
  hit: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: SIZE,
    height: SIZE,
  },
  arc: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 2,
  },
  burst: {
    position: 'absolute',
    top: -2,
    left: -2,
    width: SIZE + 4,
    height: SIZE + 4,
    borderRadius: (SIZE + 4) / 2,
    borderWidth: 4,
    borderStyle: 'dotted',
  },
  mark: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
    textAlign: 'center',
    lineHeight: SIZE,
    fontSize: 14,
    fontWeight: '700',
  },
  titleWrap: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    maxWidth: '100%',
    minHeight: TITLE_LINE,
  },
  titleCentered: {
    alignSelf: 'center',
  },
  title: {
    fontSize: 16,
    lineHeight: TITLE_LINE,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  line: {
    position: 'absolute',
    left: 0,
    height: 2,
    top: STRIKE_TOP,
    zIndex: 2,
  },
});
