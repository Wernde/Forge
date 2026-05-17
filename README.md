# Forge — Workout Tracker

A minimal, dark-mode React Native app for tracking strength training.

## Stack

- **Framework**: React Native + Expo SDK 52
- **Navigation**: Expo Router (file-based)
- **Storage**: AsyncStorage (local, no backend required)
- **Styling**: StyleSheet (dark theme, orange accent)

## Features

| Screen | What it does |
|--------|-------------|
| **Home** | Today's workout from active program, weekly stats, recent history |
| **Workout** | Preview today's session and launch it |
| **Session** | Log sets/reps/weight, rest timer, add exercises |
| **Programs** | Browse 4 built-in programs, start/stop |
| **Library** | Search 35+ exercises, filter by muscle group, view form guides |
| **Progress** | Streak, volume chart, PRs, workout history |

## Getting Started

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** (iOS/Android) or press `i`/`a` for simulator.

## Built-in Programs

- **Starting Strength** — 3-day beginner barbell linear progression
- **Push / Pull / Legs** — 6-day intermediate hypertrophy split
- **Upper / Lower Split** — 4-day balanced strength + size
- **5/3/1 for Beginners** — 3-day wave-loading strength program

## Next Steps

- [ ] Add assets (`assets/icon.png`, `assets/splash-icon.png`)
- [ ] Wire up real YouTube video IDs for form guides
- [ ] Add custom program builder
- [ ] iCloud / Google Drive backup
- [ ] Apple Health / Google Fit integration