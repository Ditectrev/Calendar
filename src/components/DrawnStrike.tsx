import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

const ARC = '#4facfe';
const SIZE = 25;

type ArcEdge = 'top' | 'left' | 'bottom' | 'right';

type ArcCheckProps = {
  done: boolean;
  onPress?: () => void;
  label: string;
};

export function ArcCheck({ done, onPress, label }: ArcCheckProps) {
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
      <ArcGlyph done={done} />
    </Pressable>
  );
}

export function ArcGlyph({ done }: { done: boolean }) {
  return (
    <View style={styles.checkbox}>
      <Arc edge="top" done={done} duration={400} delay={0} from="45deg" to="-225deg" />
      <Arc edge="left" done={done} duration={300} delay={100} from="45deg" to="-135deg" />
      <Arc edge="bottom" done={done} duration={200} delay={200} from="45deg" to="-45deg" />
      <Arc edge="right" done={done} duration={100} delay={300} from="45deg" to="45deg" />
      <Burst done={done} />
      <CheckMark done={done} />
    </View>
  );
}

export function StrikeTitle({
  title,
  done,
  ink,
  wash,
}: {
  title: string;
  done: boolean;
  ink: string;
  wash: string;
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
  const washOpacity = line.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] });

  return (
    <View style={styles.titleWrap}>
      <Text style={[styles.title, { color: ink }]}>{title}</Text>
      <Animated.View pointerEvents="none" style={[styles.wash, { backgroundColor: wash, opacity: washOpacity }]} />
      <Animated.View pointerEvents="none" style={[styles.line, { width }, webGradient]} />
    </View>
  );
}

function Arc({
  edge,
  done,
  duration,
  delay,
  from,
  to,
}: {
  edge: ArcEdge;
  done: boolean;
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
          borderTopColor: edge === 'top' ? ARC : 'transparent',
          borderLeftColor: edge === 'left' ? ARC : 'transparent',
          borderBottomColor: edge === 'bottom' ? ARC : 'transparent',
          borderRightColor: edge === 'right' ? ARC : 'transparent',
          opacity,
          transform: [{ rotate }],
        },
      ]}
    />
  );
}

function Burst({ done }: { done: boolean }) {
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
      style={[styles.burst, { opacity, transform: [{ scale }, { rotate }] }]}
    />
  );
}

function CheckMark({ done }: { done: boolean }) {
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
    <Animated.Text pointerEvents="none" style={[styles.mark, { transform: [{ scale: mark }] }]}>
      ✔
    </Animated.Text>
  );
}

const webGradient =
  Platform.OS === 'web'
    ? ({ backgroundImage: 'linear-gradient(90deg, #4facfe, #00f2fe)' } as const)
    : { backgroundColor: '#4facfe' };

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
    borderColor: ARC,
  },
  mark: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
    textAlign: 'center',
    lineHeight: SIZE,
    color: ARC,
    fontSize: 14,
    fontWeight: '700',
  },
  titleWrap: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    maxWidth: '100%',
    minHeight: 24,
  },
  title: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  wash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  line: {
    position: 'absolute',
    left: 0,
    top: '46%',
    height: 2,
    zIndex: 2,
  },
});
