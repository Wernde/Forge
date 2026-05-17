export const Colors = {
  // Backgrounds
  background: '#0D0D0D',
  surface: '#1A1A1A',
  card: '#242424',
  border: '#2E2E2E',

  // Brand — forge orange
  primary: '#FF6B2B',
  primaryDark: '#CC4F18',
  primaryMuted: 'rgba(255, 107, 43, 0.15)',

  // Text
  text: '#FFFFFF',
  textSecondary: '#A0A0A0',
  textTertiary: '#606060',

  // Semantic
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  info: '#0A84FF',

  // Muscle group tag colors
  muscleColors: {
    chest: '#FF6B2B',
    back: '#0A84FF',
    shoulders: '#BF5AF2',
    biceps: '#32ADE6',
    triceps: '#5E5CE6',
    quads: '#34C759',
    hamstrings: '#30D158',
    glutes: '#FF9F0A',
    calves: '#AC8E68',
    core: '#FF375F',
    'full body': '#636366',
  } as Record<string, string>,
} as const;
