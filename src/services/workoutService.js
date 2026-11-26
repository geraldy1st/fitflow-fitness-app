import exercises from '../data/exercises.json';

export function generateWorkout(profile, mode = 'home') {
  let available = ['none'];

  if (mode === 'equipped') {
    available = profile.equipment?.filter((item) => item !== 'none') || [];
    if (available.includes('gym')) {
      available = [...new Set([...available, 'dumbbells', 'bands', 'pullup-bar'])];
    }
    if (available.length === 0) available = ['dumbbells', 'bands', 'gym'];
  }

  const compatible = exercises.filter((exercise) => {
    const hasEquipment = exercise.equipment.some((item) => available.includes(item));
    const levelAllowed = profile.level !== 'beginner' || exercise.level === 'beginner';
    return hasEquipment && levelAllowed;
  });

  const shuffled = [...compatible].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(5, shuffled.length));
}
