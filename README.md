# Road Trip Bingo

A family bingo game for car trips. Each card has 24 things to spot on the road plus a free space. Tap a square when you see it, get five in a row for a bingo, and deal a new card any time.

Built with Expo (React Native) as a test of building apps from an iPad with Claude and GitHub.

## Features (MVP)

- 5x5 card dealt from 40 road-trip items, free space in the center
- Tap to mark or unmark, with haptic feedback
- Bingo detection for rows, columns, and diagonals, with winning squares highlighted
- Card is saved on the device and restored on launch
- Works offline, light and dark mode, iPhone and iPad layouts
- VoiceOver: squares read as checkboxes, bingo is announced

## Develop

```bash
npm install
npx expo start      # scan the QR code with Expo Go
npm test            # bingo logic unit tests
npm run typecheck
npm run lint
```

## Project layout

- `src/app/index.tsx` - the bingo screen
- `src/components/bingo-cell.tsx` - one square
- `src/lib/bingo.ts` - card creation, marking, and bingo detection (pure, unit tested)
- `src/lib/storage.ts` - saves the current card with AsyncStorage
