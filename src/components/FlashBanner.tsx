import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontSize, radius, spacing } from '../constants/theme';
import { useFlashMessage } from '../hooks/useFlashMessage';

const BOTTOM_OFFSET = 72;

export function FlashBanner() {
  const message = useFlashMessage();
  const insets = useSafeAreaInsets();

  if (message === null) return null;

  return (
    <View
      style={[styles.container, { bottom: insets.bottom + BOTTOM_OFFSET }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite">
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    padding: spacing.md,
    borderRadius: radius,
    backgroundColor: colors.text,
    pointerEvents: 'none',
  },
  text: { color: colors.onPrimary, fontSize: fontSize.md, textAlign: 'center' },
});
