export function calculateBMR({ age, sex, weight, height }) {
  // Estimation Mifflin-St Jeor ; ne remplace pas une évaluation professionnelle.
  const base = 10 * Number(weight) + 6.25 * Number(height) - 5 * Number(age);
  const sexAdjustment = sex === 'male' ? 5 : sex === 'female' ? -161 : -78;
  return Math.round(base + sexAdjustment);
}

export function calculateNutritionTargets(profile) {
  const bmr = calculateBMR(profile);
  const activityFactors = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725
  };
  const maintenance = Math.round(
    bmr * (activityFactors[profile.activity] || activityFactors.light)
  );

  // Ajustements modérés à titre indicatif, jamais une prescription.
  const kcal = profile.goal === 'gain'
    ? maintenance + 200
    : profile.goal === 'loss'
      ? maintenance - 250
      : maintenance;

  const protein = Math.round(Number(profile.weight) * (profile.goal === 'gain' ? 1.7 : 1.5));
  const fat = Math.round((kcal * 0.28) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));

  return { bmr, maintenance, kcal, protein, carbs, fat };
}
