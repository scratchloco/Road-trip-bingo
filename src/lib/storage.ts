import AsyncStorage from '@react-native-async-storage/async-storage';

import { isCard, type Card } from './bingo';

const CARD_KEY = 'road-trip-bingo/card/v1';

export async function loadCard(): Promise<Card | null> {
  try {
    const raw = await AsyncStorage.getItem(CARD_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isCard(parsed) ? parsed : null;
  } catch (error) {
    console.warn('Could not load saved bingo card, starting fresh.', error);
    return null;
  }
}

export async function saveCard(card: Card): Promise<void> {
  try {
    await AsyncStorage.setItem(CARD_KEY, JSON.stringify(card));
  } catch (error) {
    console.warn('Could not save bingo card.', error);
  }
}
