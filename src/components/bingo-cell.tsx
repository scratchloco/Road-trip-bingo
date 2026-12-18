import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BingoColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Cell } from '@/lib/bingo';

type Props = {
  cell: Cell;
  size: number;
  isFree: boolean;
  isWinning: boolean;
  onPress: () => void;
};

export function BingoCell({ cell, size, isFree, isWinning, onPress }: Props) {
  const colors = BingoColors[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const background = isWinning
    ? colors.winning
    : cell.marked
      ? colors.marked
      : colors.cell;
  const textColor = cell.marked || isWinning ? colors.markedText : colors.cellText;
  const emojiSize = Math.round(size * 0.36);
  const labelSize = Math.max(10, Math.round(size * 0.13));

  return (
    <Pressable
      onPress={onPress}
      disabled={isFree}
      accessibilityRole="checkbox"
      accessibilityLabel={cell.item.label}
      accessibilityState={{ checked: cell.marked, disabled: isFree }}
      accessibilityHint={isFree ? undefined : cell.marked ? 'Double tap to unmark' : 'Double tap when you spot it'}
      style={({ pressed }) => [
        styles.cell,
        {
          width: size,
          height: size,
          backgroundColor: background,
          borderColor: cell.marked ? colors.markedBorder : colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}>
      <Text style={{ fontSize: emojiSize }} importantForAccessibility="no" accessible={false}>
        {cell.item.emoji}
      </Text>
      <Text
        numberOfLines={2}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[styles.label, { fontSize: labelSize, lineHeight: labelSize * 1.15, color: textColor }]}>
        {cell.item.label}
      </Text>
      {cell.marked && !isFree ? (
        <View style={[styles.check, { backgroundColor: colors.markedBorder }]} accessible={false}>
          <Text style={styles.checkText} importantForAccessibility="no">
            ✓
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cell: {
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    gap: 2,
  },
  label: {
    textAlign: 'center',
    fontWeight: '600',
  },
  check: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 14,
  },
});
