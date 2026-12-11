import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
  done: boolean;
  color: string;
  strike: string;
  muted: string;
};

export function StrikeText({ title, done, color, strike, muted }: Props) {
  const [progress] = useState(() => new Animated.Value(done ? 1 : 0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: done ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [done, progress]);

  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '92%'],
  });

  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: done ? muted : color }]}>{title}</Text>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.line,
          {
            width,
            backgroundColor: strike,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  title: {
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '600',
  },
  line: {
    position: 'absolute',
    left: 0,
    height: 2,
    top: '50%',
    marginTop: -1,
    borderRadius: 1,
  },
});
