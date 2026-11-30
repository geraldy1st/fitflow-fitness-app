import { useMemo, useState } from 'react';
import {
  CalendarDays, Check, ChevronLeft, ChevronRight,
  Clock3, Copy, Dumbbell, Edit3, ListPlus, Plus, Utensils, X, Trash2,
  Play, Sparkles, CalendarCheck, CircleDot
} from 'lucide-react';
import { generateWorkout } from '../services/workoutService.js';
import { localizeExercise, localizeMeal, localeTag, t } from '../i18n.js';
import './WeeklyAgenda.css';

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MEAL_TYPES = ['Petit-déjeuner', 'Déjeuner', 'Dîner', 'Collation'];

export function getDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

function fromDateKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

function addDays(key, amount) {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + amount);
  return getDateKey(date);
}

function mondayOf(date, offset = 0) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const weekday = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - weekday + offset * 7);
  return getDateKey(result);
}

function weekOffsetForDate(dateKey) {
  const baseMonday = fromDateKey(mondayOf(new Date()));
  const targetMonday = fromDateKey(mondayOf(fromDateKey(dateKey)));
  return Math.round((targetMonday.getTime() - baseMonday.getTime()) / (7 * 24 * 60 * 60 * 1000));
}

function shortDate(key, locale = 'fr') {
  return fromDateKey(key).toLocaleDateString(localeTag(locale), { day: 'numeric', month: 'short' }).replace('.', '');
}

function fullDate(key, locale = 'fr') {
  return fromDateKey(key).toLocaleDateString(localeTag(locale), { weekday: 'long', day: 'numeric', month: 'long' });
}

function makeId(prefix) {
  return prefix + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
}

function defaultMealSuggestion(meals, id) {
  return meals.find((meal) => meal.id === id) || meals[0];
}

export default function WeeklyAgenda({
  profile,
  exercises,
  mealSuggestions,
  plannedItems,
  onSaveItem,
  onDeleteItem,
  onBulkAdd,
  workoutHistory,
  mealLog,
  onStartWorkout,
  onConsumeMeal,
  locale = 'fr'
}) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(getDateKey());
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(null);
  const [notice, setNotice] = useState('');

  const todayKey = getDateKey();
  const weekStart = mondayOf(new Date(), weekOffset);
  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart]
  );
  const weekEnd = weekDates[6];
  const isSelectedEditable = selectedDate >= todayKey;
  const isCurrentWeek = weekOffset === 0;
  const selectedPlans = plannedItems.filter((item) => item.dateKey === selectedDate)
    .sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
  const selectedWorkouts = workoutHistory.filter((item) => item.dateKey === selectedDate)
    .sort((a, b) => String(a.startedAt || '').localeCompare(String(b.startedAt || '')));
  const selectedMeals = mealLog.filter((item) => item.dateKey === selectedDate)
    .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
  const weekPlannedWorkouts = plannedItems.filter((item) => item.type === 'workout' && item.dateKey >= weekStart && item.dateKey <= weekEnd).length;
  const weekPlannedMeals = plannedItems.filter((item) => item.type === 'meal' && item.dateKey >= weekStart && item.dateKey <= weekEnd).length;
  const weekDoneWorkouts = workoutHistory.filter((item) => item.dateKey >= weekStart && item.dateKey <= weekEnd && item.status === 'completed').length;
  const weekConsumedMeals = mealLog.filter((item) => item.dateKey >= weekStart && item.dateKey <= weekEnd).length;

  const updateForm = (changes) => setForm((current) => ({ ...current, ...changes }));

  const openCreate = (type) => {
    if (!isSelectedEditable) return;
    const defaultTime = type === 'workout' ? '18:00' : '12:30';
    if (type === 'workout') {
      const routine = generateWorkout(profile, 'home');
      setForm({
        id: makeId('plan-workout'),
        type,
        dateKey: selectedDate,
        time: defaultTime,
        title: t('Séance full body', locale),
        notes: '',
        mode: 'home',
        exercises: routine
      });
    } else {
      const suggestion = defaultMealSuggestion(mealSuggestions, mealSuggestions[0]?.id);
      const displaySuggestion = suggestion ? localizeMeal(suggestion, locale) : null;
      setForm({
        id: makeId('plan-meal'),
        type,
        dateKey: selectedDate,
        time: defaultTime,
        mealType: 'Déjeuner',
        title: displaySuggestion?.name || '',
        kcal: suggestion?.kcal || 0,
        protein: suggestion?.protein || 0,
        carbs: suggestion?.carbs || 0,
        fat: suggestion?.fat || 0,
        ingredients: suggestion?.ingredients || []
      });
    }
    setModal(type);
    setNotice('');
  };

  const openEdit = (item) => {
    if (item.dateKey < todayKey) return;
    setForm({ ...item, exercises: item.exercises ? [...item.exercises] : undefined });
    setModal(item.type);
    setNotice('');
  };

  const regenerateWorkout = (mode) => {
    const routine = generateWorkout(profile, mode);
    updateForm({ mode, exercises: routine, title: t(mode === 'home' ? 'Séance à la maison' : 'Séance avec matériel', locale) });
  };

  const addExercise = (exerciseId) => {
    const exercise = exercises.find((item) => item.id === exerciseId);
    if (!exercise) return;
    if (form.exercises.some((item) => item.id === exercise.id)) {
      setNotice(t('Cet exercice est déjà dans la séance.', locale));
      return;
    }
    updateForm({ exercises: [...form.exercises, exercise] });
  };

  const chooseMeal = (mealId) => {
    const meal = defaultMealSuggestion(mealSuggestions, mealId);
    if (!meal) return;
    const displayMeal = localizeMeal(meal, locale);
    updateForm({
      suggestionId: meal.id,
      title: displayMeal.name,
      kcal: meal.kcal,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
      ingredients: meal.ingredients || []
    });
  };

  const saveForm = (event) => {
    event.preventDefault();
    if (!form || form.dateKey < todayKey) {
      setNotice(t('Tu peux planifier uniquement aujourd’hui ou une date future.', locale));
      return;
    }

    if (form.type === 'workout' && (!form.exercises || form.exercises.length === 0)) {
      setNotice(t('Ajoute au moins un exercice à cette séance.', locale));
      return;
    }
    if (form.type === 'meal' && !form.title.trim()) {
      setNotice(t('Donne un nom à ton repas.', locale));
      return;
    }

    const cleanItem = form.type === 'workout'
      ? { ...form, title: form.title.trim(), exercises: form.exercises, updatedAt: new Date().toISOString() }
      : {
          ...form,
          title: form.title.trim(),
          kcal: Math.max(0, Number(form.kcal) || 0),
          protein: Math.max(0, Number(form.protein) || 0),
          carbs: Math.max(0, Number(form.carbs) || 0),
          fat: Math.max(0, Number(form.fat) || 0),
          ingredients: Array.isArray(form.ingredients) ? form.ingredients : [],
          updatedAt: new Date().toISOString()
        };

    onSaveItem(cleanItem);
    setSelectedDate(cleanItem.dateKey);
    setModal(null);
    setForm(null);
    setNotice(t('Planning enregistré.', locale));
  };

  const copyPreviousWeek = () => {
    if (weekOffset < 0) return;
    const previousStart = addDays(weekStart, -7);
    const previousEnd = addDays(previousStart, 6);
    const source = plannedItems.filter((item) => item.dateKey >= previousStart && item.dateKey <= previousEnd);
    const copies = source.map((item) => {
      const targetDate = addDays(item.dateKey, 7);
      if (targetDate < todayKey) return null;
      return { ...item, id: makeId('copy'), dateKey: targetDate, copiedFrom: item.id, createdAt: new Date().toISOString() };
    }).filter(Boolean);

    const existingKeys = new Set(plannedItems.map((item) => [item.dateKey, item.type, item.time, item.title].join('|')));
    const uniqueCopies = copies.filter((item) => !existingKeys.has([item.dateKey, item.type, item.time, item.title].join('|')));
    if (!uniqueCopies.length) {
      setNotice(source.length ? t('Les événements de la semaine précédente sont déjà présents ou concernent des jours passés.', locale) : t('Aucun événement à copier depuis la semaine précédente.', locale));
      return;
    }
    onBulkAdd(uniqueCopies);
    setNotice(uniqueCopies.length + ' ' + t('événement(s) copié(s) dans cette semaine.', locale));
  };

  const weekLabel = weekStart.slice(0, 4) === weekEnd.slice(0, 4)
    ? shortDate(weekStart, locale) + ' – ' + fromDateKey(weekEnd).toLocaleDateString(localeTag(locale), { day: 'numeric', month: 'long', year: 'numeric' })
    : shortDate(weekStart, locale) + ' – ' + fromDateKey(weekEnd).toLocaleDateString(localeTag(locale), { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="page-content agenda-page" lang={locale}>
      <div className="agenda-page-heading">
        <div>
          <p className="eyebrow">{t('ORGANISATION PERSONNELLE', locale)}</p>
          <h1>{t('Mon agenda', locale)}</h1>
          <p>{t('Planifie tes entraînements et tes repas, puis retrouve ce que tu as réellement accompli.', locale)}</p>
        </div>
        <div className="agenda-heading-icon"><CalendarDays size={28} /></div>
      </div>

      <section className="agenda-week-card">
        <div className="agenda-week-top">
          <div>
            <p className="eyebrow">{t('VUE HEBDOMADAIRE', locale)}</p>
            <h2>{weekLabel}</h2>
          </div>
          <div className="agenda-week-actions">
            <button className="agenda-icon-btn" onClick={() => { setWeekOffset((value) => value - 1); setSelectedDate(addDays(weekStart, -7)); }} aria-label={t('Semaine précédente', locale)}><ChevronLeft size={18} /></button>
            <button className="agenda-today-btn" onClick={() => { setWeekOffset(0); setSelectedDate(todayKey); }}>{t('Aujourd’hui', locale)}</button>
            <button className="agenda-icon-btn" onClick={() => { setWeekOffset((value) => value + 1); setSelectedDate(addDays(weekStart, 7)); }} aria-label={t('Semaine suivante', locale)}><ChevronRight size={18} /></button>
          </div>
        </div>

        <div className="agenda-week-grid">
          {weekDates.map((dateKey, index) => {
            const plans = plannedItems.filter((item) => item.dateKey === dateKey);
            const workouts = workoutHistory.filter((item) => item.dateKey === dateKey);
            const meals = mealLog.filter((item) => item.dateKey === dateKey);
            const isToday = dateKey === todayKey;
            return (
              <button
                type="button"
                key={dateKey}
                onClick={() => setSelectedDate(dateKey)}
                className={'agenda-day-button ' + (selectedDate === dateKey ? 'selected ' : '') + (isToday ? 'today ' : '') + (dateKey < todayKey ? 'past' : '')}
              >
                <span>{t(DAYS[index], locale)}</span>
                <strong>{fromDateKey(dateKey).getDate()}</strong>
                <span className="agenda-day-dots">
                  {plans.some((item) => item.type === 'workout') || workouts.length > 0 ? <i className="workout-dot" /> : null}
                  {plans.some((item) => item.type === 'meal') || meals.length > 0 ? <i className="meal-dot" /> : null}
                </span>
              </button>
            );
          })}
        </div>

        <div className="agenda-legend">
          <span><i className="workout-dot" /> {t('Sport', locale)}</span>
          <span><i className="meal-dot" /> {t('Repas', locale)}</span>
          <span><i className="today-outline" /> {t('Aujourd’hui', locale)}</span>
        </div>

        <div className="agenda-week-stats">
          <div><strong>{weekPlannedWorkouts}</strong><span>{t('séances prévues', locale)}</span></div>
          <div><strong>{weekDoneWorkouts}</strong><span>{t('séances terminées', locale)}</span></div>
          <div><strong>{weekPlannedMeals}</strong><span>{t('repas prévus', locale)}</span></div>
          <div><strong>{weekConsumedMeals}</strong><span>{t('repas consommés', locale)}</span></div>
        </div>
      </section>

      <section className="agenda-day-section">
        <div className="agenda-day-heading">
          <div>
            <p className="eyebrow">{selectedDate === todayKey ? t('AUJOURD’HUI', locale) : selectedDate < todayKey ? t('JOUR PASSÉ', locale) : t('À VENIR', locale)}</p>
            <h2>{fullDate(selectedDate, locale)}</h2>
          </div>
          {isSelectedEditable && (
            <div className="agenda-add-actions">
              <button className="agenda-add-meal" onClick={() => openCreate('meal')}><Plus size={15} /> {t('Repas', locale)}</button>
              <button className="primary-btn agenda-add-workout" onClick={() => openCreate('workout')}><Plus size={15} /> {t('Séance', locale)}</button>
            </div>
          )}
        </div>

        {!isSelectedEditable && (
          <div className="agenda-readonly-note"><CalendarCheck size={16} /> {t('Les journées passées sont consultables. Le planning n’est pas modifiable rétroactivement.', locale)}</div>
        )}

        <div className="agenda-content-grid">
          <section className="agenda-column">
            <div className="agenda-column-title"><Dumbbell size={17} /><h3>{t('Planning prévu', locale)}</h3><span>{selectedPlans.length}</span></div>
            {selectedPlans.length === 0 ? (
              <div className="agenda-empty"><CircleDot size={18} /><p>{t('Aucune activité planifiée pour cette journée.', locale)}</p></div>
            ) : (
              <div className="agenda-event-list">
                {selectedPlans.map((item) => {
                  const linkedWorkouts = item.type === 'workout' ? workoutHistory.filter((entry) => entry.plannedItemId === item.id) : [];
                  const linkedWorkout = linkedWorkouts.find((entry) => entry.status === 'completed') || linkedWorkouts[linkedWorkouts.length - 1];
                  const linkedMeal = item.type === 'meal' && mealLog.find((entry) => entry.agendaPlanId === item.id);
                  const done = Boolean(linkedMeal || (linkedWorkout && linkedWorkout.status === 'completed'));
                  const partial = Boolean(linkedWorkout && linkedWorkout.status === 'partial' && !done);
                  return (
                    <article className={'agenda-event-card ' + (item.type === 'meal' ? 'meal-event' : 'workout-event')} key={item.id}>
                      <div className="agenda-event-top">
                        <span className="agenda-event-time"><Clock3 size={13} /> {item.time || t('Heure à définir', locale)}</span>
                        <span className={'agenda-event-status ' + (done ? 'done' : '')}>{done ? t('Réalisé', locale) : partial ? t('Partielle', locale) : item.dateKey < todayKey ? t('Non réalisé', locale) : t('Planifié', locale)}</span>
                      </div>
                      <div className="agenda-event-title">
                        {item.type === 'workout' ? <Dumbbell size={17} /> : <Utensils size={17} />}
                        <div><strong>{t(item.title, locale)}</strong><small>{item.type === 'workout' ? (item.exercises?.length || 0) + ' ' + t('exercices', locale) : t(item.mealType || 'Repas', locale)}</small></div>
                      </div>
                      {item.type === 'workout' && item.exercises?.length > 0 && (
                        <p className="agenda-event-description">{item.exercises.map((exercise) => localizeExercise(exercise, locale).name).join(' · ')}</p>
                      )}
                      {item.type === 'meal' && (
                        <div className="agenda-event-macros"><span>≈ {item.kcal} kcal</span><span>{item.protein} g {t('prot.', locale)}</span><span>{item.carbs} g {t('gluc.', locale)}</span><span>{item.fat} g {t('lip.', locale)}</span></div>
                      )}
                      {item.type === 'meal' && !done && item.dateKey === todayKey && (
                        <button className="agenda-mark-consumed" onClick={() => onConsumeMeal(item)}><Check size={14} /> {t('Marquer comme consommé', locale)}</button>
                      )}
                      <div className="agenda-event-actions">
                        {item.type === 'workout' && item.dateKey === todayKey && !done && (
                          <button className="agenda-start-btn" onClick={() => onStartWorkout(item)}><Play size={14} /> {t('Démarrer', locale)}</button>
                        )}
                        {isSelectedEditable && (
                          <>
                            <button onClick={() => openEdit(item)} aria-label={t('Modifier', locale)}><Edit3 size={14} /> {t('Modifier', locale)}</button>
                            <button className="delete" onClick={() => onDeleteItem(item.id)} aria-label={t('Supprimer', locale)}><Trash2 size={14} /> {t('Supprimer', locale)}</button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section className="agenda-column">
            <div className="agenda-column-title"><Check size={17} /><h3>{t('Réalisé / consommé', locale)}</h3><span>{selectedWorkouts.length + selectedMeals.length}</span></div>
            {selectedWorkouts.length === 0 && selectedMeals.length === 0 ? (
              <div className="agenda-empty"><CalendarCheck size={18} /><p>{t('Les séances terminées et les repas confirmés apparaîtront ici.', locale)}</p></div>
            ) : (
              <div className="agenda-event-list">
                {selectedWorkouts.map((entry) => (
                  <article className="agenda-event-card actual-workout" key={entry.id}>
                    <div className="agenda-event-top"><span className="agenda-event-time"><Dumbbell size={13} /> {entry.startedAt ? new Date(entry.startedAt).toLocaleTimeString(localeTag(locale), { hour: '2-digit', minute: '2-digit' }) : t('Séance', locale)}</span><span className={'agenda-event-status ' + (entry.status === 'completed' ? 'done' : '')}>{entry.status === 'completed' ? t('Terminée', locale) : t('Partielle', locale)}</span></div>
                    <strong className="agenda-actual-title">{t(entry.title, locale)}</strong>
                    <p className="agenda-event-description">{(entry.exercises || []).map((exercise) => localizeExercise(exercise, locale).name + ' (' + exercise.completedSets + '/' + exercise.totalSets + ')').join(' · ')}</p>
                  </article>
                ))}
                {selectedMeals.map((entry) => (
                  <article className="agenda-event-card actual-meal" key={entry.id}>
                    <div className="agenda-event-top"><span className="agenda-event-time"><Utensils size={13} /> {entry.createdAt ? new Date(entry.createdAt).toLocaleTimeString(localeTag(locale), { hour: '2-digit', minute: '2-digit' }) : t('Repas', locale)}</span><span className="agenda-event-status done">{t('Consommé', locale)}</span></div>
                    <strong className="agenda-actual-title">{entry.name}</strong>
                    <div className="agenda-event-macros"><span>{entry.totals?.calories || 0} kcal</span><span>{entry.totals?.protein || 0} g {t('prot.', locale)}</span><span>{entry.totals?.carbs || 0} g {t('gluc.', locale)}</span><span>{entry.totals?.fat || 0} g {t('lip.', locale)}</span></div>
                    <small className="agenda-estimate-note">{t('Valeurs nutritionnelles estimatives', locale)}</small>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {notice && <div className="agenda-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label={t('Fermer', locale)}><X size={14} /></button></div>}
        {!isSelectedEditable && <div className="agenda-future-hint">{t('Tu peux naviguer dans les semaines passées pour consulter ton historique et dans les semaines futures pour préparer ton programme.', locale)}</div>}
      </section>

      <div className="agenda-copy-footer">
        <button className="agenda-copy-btn" onClick={copyPreviousWeek} disabled={weekOffset < 0}>
          <Copy size={15} /> {t('Reprendre le planning de la semaine précédente', locale)}
        </button>
      </div>

      {modal && form && (
        <div className="agenda-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) { setModal(null); setForm(null); } }}>
          <form className="agenda-modal" onSubmit={saveForm}>
            <header className="agenda-modal-header">
              <div className="agenda-modal-icon">{modal === 'workout' ? <Dumbbell size={20} /> : <Utensils size={20} />}</div>
              <div><p className="eyebrow">{t(form.id.startsWith('plan-') ? 'NOUVEL ÉVÉNEMENT' : 'MODIFIER LE PLANNING', locale)}</p><h2>{modal === 'workout' ? t('Planifier une séance', locale) : t('Planifier un repas', locale)}</h2></div>
              <button type="button" className="agenda-icon-btn" onClick={() => { setModal(null); setForm(null); }} aria-label={t('Fermer', locale)}><X size={18} /></button>
            </header>

            <div className="agenda-modal-body">
              <div className="agenda-form-row">
                <label>{t('Date', locale)}
                  <input type="date" min={todayKey} value={form.dateKey} onChange={(event) => {
                    const nextDate = event.target.value;
                    if (!nextDate) return;
                    updateForm({ dateKey: nextDate });
                    setSelectedDate(nextDate);
                    setWeekOffset(weekOffsetForDate(nextDate));
                  }} required />
                </label>
                <label>{t('Heure', locale)}
                  <input type="time" value={form.time} onChange={(event) => updateForm({ time: event.target.value })} required />
                </label>
              </div>

              {modal === 'workout' ? (
                <>
                  <label className="agenda-form-label">{t('Nom de la séance', locale)}
                    <input value={form.title} onChange={(event) => updateForm({ title: event.target.value })} maxLength={80} required />
                  </label>
                  <div className="agenda-form-section">
                    <div className="agenda-form-section-heading"><strong>{t('Générer une routine', locale)}</strong><Sparkles size={15} /></div>
                    <div className="agenda-mode-switch">
                      <button type="button" className={form.mode === 'home' ? 'active' : ''} onClick={() => regenerateWorkout('home')} >{t('Sans matériel', locale)}</button>
                      <button type="button" className={form.mode === 'equipped' ? 'active' : ''} onClick={() => regenerateWorkout('equipped')} >{t('Avec matériel', locale)}</button>
                    </div>
                  </div>
                  <div className="agenda-form-section">
                    <div className="agenda-form-section-heading"><strong>{t('Exercices prévus', locale)} ({form.exercises.length})</strong></div>
                    <div className="agenda-exercise-chips">
                      {form.exercises.map((rawExercise) => {
                        const exercise = localizeExercise(rawExercise, locale);
                        return (
                        <div key={exercise.id}><span>{exercise.name}</span><button type="button" onClick={() => updateForm({ exercises: form.exercises.filter((item) => item.id !== exercise.id) })} aria-label={'Retirer ' + exercise.name}><X size={13} /></button></div>
                      ); })}
                    </div>
                    <div className="agenda-add-exercise-row">
                      <select defaultValue="" onChange={(event) => { addExercise(event.target.value); event.target.value = ''; }}>
                        <option value="" disabled>{t('Ajouter un exercice du catalogue…', locale)}</option>
                        {exercises.map((rawExercise) => { const exercise = localizeExercise(rawExercise, locale); return <option key={exercise.id} value={exercise.id}>{exercise.name}</option>; })}
                      </select>
                      <ListPlus size={17} />
                    </div>
                  </div>
                  <label className="agenda-form-label">{t('Notes (facultatif)', locale)}
                    <textarea value={form.notes || ''} onChange={(event) => updateForm({ notes: event.target.value })} rows={2} maxLength={300} placeholder={t('Ex. : séance légère, travailler la technique…', locale)} />
                  </label>
                </>
              ) : (
                <>
                  <label className="agenda-form-label">{t('Choisir une idée de repas', locale)}
                    <select value={form.suggestionId || ''} onChange={(event) => chooseMeal(event.target.value)}>
                      <option value="">{t('Repas personnalisé', locale)}</option>
                      {mealSuggestions.map((rawMeal) => { const meal = localizeMeal(rawMeal, locale); return <option key={meal.id} value={meal.id}>{t(meal.type, locale)} · {meal.name}</option>; })}
                    </select>
                  </label>
                  <label className="agenda-form-label">{t('Nom du repas', locale)}
                    <input value={form.title} onChange={(event) => updateForm({ title: event.target.value })} maxLength={90} required />
                  </label>
                  <label className="agenda-form-label">{t('Moment de la journée', locale)}
                    <select value={form.mealType} onChange={(event) => updateForm({ mealType: event.target.value })}>
                      {MEAL_TYPES.map((type) => <option key={type} value={type}>{t(type, locale)}</option>)}
                    </select>
                  </label>
                  <div className="agenda-form-macros">
                    <label>{t('Calories', locale)}<input type="number" min="0" max="5000" value={form.kcal} onChange={(event) => updateForm({ kcal: event.target.value })} /></label>
                    <label>{t('Protéines (g)', locale)}<input type="number" min="0" max="500" value={form.protein} onChange={(event) => updateForm({ protein: event.target.value })} /></label>
                    <label>{t('Glucides (g)', locale)}<input type="number" min="0" max="700" value={form.carbs} onChange={(event) => updateForm({ carbs: event.target.value })} /></label>
                    <label>{t('Lipides (g)', locale)}<input type="number" min="0" max="500" value={form.fat} onChange={(event) => updateForm({ fat: event.target.value })} /></label>
                  </div>
                  <p className="agenda-modal-helper">{t('Ces valeurs sont prévisionnelles et ne seront pas comptées comme consommées avant validation du repas.', locale)}</p>
                </>
              )}

              {notice && <p className="agenda-form-error" role="alert">{notice}</p>}
            </div>
            <footer className="agenda-modal-footer">
              <button type="button" className="agenda-cancel-button" onClick={() => { setModal(null); setForm(null); }}>{t('Annuler', locale)}</button>
              <button type="submit" className="primary-btn"><Check size={16} /> {t('Enregistrer', locale)}</button>
            </footer>
          </form>
        </div>
      )}
    </div>
  );
}
