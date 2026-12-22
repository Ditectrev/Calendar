import { type ComponentProps } from 'react';
import {
  Animated,
  Text as RNText,
  TextInput as RNTextInput,
  type TextInputProps,
  type TextProps,
} from 'react-native';

import { frauncesText } from '@/theme/fonts';

export function Text({ style, ...props }: TextProps) {
  return <RNText {...props} style={[frauncesText, style]} />;
}

export function TextInput({ style, ...props }: TextInputProps) {
  return <RNTextInput {...props} style={[frauncesText, style]} />;
}

export function AnimatedText({ style, ...props }: ComponentProps<typeof Animated.Text>) {
  return <Animated.Text {...props} style={[frauncesText, style]} />;
}
