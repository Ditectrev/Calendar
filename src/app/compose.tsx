import { View } from 'react-native';

import { ComposerForm } from '@/components/ComposerForm';
import { useTheme } from '@/theme/ThemeProvider';

export default function ComposeScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ComposerForm />
    </View>
  );
}
