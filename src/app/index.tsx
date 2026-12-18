import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BingoCell } from '@/components/bingo-cell';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BingoColors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  CELL_COUNT,
  FREE_INDEX,
  GRID_SIZE,
  createCard,
  findBingoLines,
  markedCount,
  toggleCell,
  winningCells,
  type Card,
} from '@/lib/bingo';
import { loadCard, saveCard } from '@/lib/storage';

const GAP = 6;
const MAX_GRID_WIDTH = 640;

export default function BingoScreen() {
  const colors = BingoColors[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const { width } = useWindowDimensions();
  const [card, setCard] = useState<Card | null>(null);
  const previousLineCount = useRef(0);

  // Restore the saved card on launch, or deal a new one.
  useEffect(() => {
    let cancelled = false;
    loadCard().then((saved) => {
      if (cancelled) return;
      const initial = saved ?? createCard();
      previousLineCount.current = findBingoLines(initial).length;
      setCard(initial);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (card) saveCard(card);
  }, [card]);

  const lines = useMemo(() => (card ? findBingoLines(card) : []), [card]);
  const highlighted = useMemo(() => (card ? winningCells(card) : new Set<number>()), [card]);

  // Celebrate only when a new line is completed, not on every render.
  useEffect(() => {
    if (lines.length > previousLineCount.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      AccessibilityInfo.announceForAccessibility(
        lines.length === 1 ? 'Bingo!' : `Bingo! ${lines.length} lines complete.`,
      );
    }
    previousLineCount.current = lines.length;
  }, [lines.length]);

  const gridWidth = Math.min(width - Spacing.three * 2, MAX_GRID_WIDTH);
  const cellSize = Math.floor((gridWidth - GAP * (GRID_SIZE - 1)) / GRID_SIZE);

  function handleCellPress(index: number) {
    if (!card) return;
    Haptics.selectionAsync().catch(() => {});
    setCard(toggleCell(card, index));
  }

  function dealNewCard() {
    previousLineCount.current = 0;
    setCard(createCard());
  }

  function handleNewCard() {
    if (!card || markedCount(card) === 0 || Platform.OS === 'web') {
      dealNewCard();
      return;
    }
    Alert.alert('Start a new card?', 'Your marked squares on this card will be cleared.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'New card', style: 'destructive', onPress: dealNewCard },
    ]);
  }

  if (!card) {
    return (
      <ThemedView style={styles.loading}>
        <ActivityIndicator accessibilityLabel="Loading your bingo card" />
      </ThemedView>
    );
  }

  const spotted = markedCount(card);
  const status =
    lines.length > 0
      ? lines.length === 1
        ? 'BINGO! 🎉'
        : `BINGO x${lines.length}! 🎉`
      : `${spotted} of ${CELL_COUNT - 1} spotted`;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={[styles.safeArea, { maxWidth: MAX_GRID_WIDTH + Spacing.three * 2 }]}>
        <View style={styles.header}>
          <ThemedText type="subtitle" accessibilityRole="header">
            Road Trip Bingo
          </ThemedText>
          <ThemedText
            type="default"
            themeColor={lines.length > 0 ? undefined : 'textSecondary'}
            style={lines.length > 0 ? [styles.bingo, { color: colors.winning }] : undefined}
            accessibilityLiveRegion="polite">
            {status}
          </ThemedText>
        </View>

        <View
          style={[styles.grid, { width: gridWidth, gap: GAP }]}>
          {card.map((cell, index) => (
            <BingoCell
              key={`${cell.item.id}-${index}`}
              cell={cell}
              size={cellSize}
              isFree={index === FREE_INDEX}
              isWinning={highlighted.has(index)}
              onPress={() => handleCellPress(index)}
            />
          ))}
        </View>

        <Pressable
          onPress={handleNewCard}
          accessibilityRole="button"
          accessibilityLabel="New card"
          accessibilityHint="Deals a fresh bingo card"
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: colors.accent, opacity: pressed ? 0.8 : 1 },
          ]}>
          <ThemedText style={[styles.buttonText, { color: colors.accentText }]}>New card</ThemedText>
        </Pressable>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    gap: Spacing.four,
  },
  header: {
    alignItems: 'center',
    gap: Spacing.one,
  },
  bingo: {
    fontSize: 22,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  button: {
    minHeight: 48,
    minWidth: 160,
    paddingHorizontal: Spacing.four,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: '700',
  },
});
