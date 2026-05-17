// Always store kg in the DB. Convert for display only.

export function kgToLbs(kg) {
  return Math.round(kg * 2.20462 * 4) / 4; // rounded to nearest 0.25 lbs
}

export function lbsToKg(lbs) {
  return Math.round((lbs / 2.20462) * 10) / 10;
}

export function displayWeight(weightKg, unit = 'kg') {
  if (unit === 'lbs') return `${kgToLbs(weightKg)} lbs`;
  return `${weightKg} kg`;
}
