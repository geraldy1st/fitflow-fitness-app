import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, Play, Search, Dumbbell, ChevronRight, Target, Lightbulb, Plus } from 'lucide-react';
import { localizeExercise } from '../i18n.js';
import './WorkoutLibrary.css';

const muscleGroups = [
  { id: 'chest', label: 'Pectoraux', count: '32 exercices', icon: '♧', muscles: 'Grand et petit pectoral', description: 'Développe la force, le volume et la définition de tes pectoraux.', art: 'chest' },
  { id: 'back', label: 'Dos', count: '36 exercices', icon: '♧', muscles: 'Grand dorsal, trapèzes', description: 'Construis un dos puissant et améliore ta posture.', art: 'back' },
  { id: 'shoulders', label: 'Épaules', count: '28 exercices', icon: '♧', muscles: 'Deltoïdes', description: 'Travaille les trois faisceaux de tes épaules.', art: 'shoulders' },
  { id: 'arms', label: 'Bras', count: '30 exercices', icon: '♧', muscles: 'Biceps, triceps, avant-bras', description: 'Renforce tes bras avec des mouvements ciblés.', art: 'arms' },
  { id: 'legs', label: 'Jambes', count: '40 exercices', icon: '♧', muscles: 'Quadriceps, ischio-jambiers', description: 'Développe la puissance et la stabilité du bas du corps.', art: 'legs' },
  { id: 'glutes', label: 'Fessiers', count: '24 exercices', icon: '♧', muscles: 'Grand et moyen fessier', description: 'Renforce la chaîne postérieure et la stabilité des hanches.', art: 'glutes' },
  { id: 'abs', label: 'Abdominaux', count: '26 exercices', icon: '♧', muscles: 'Grand droit, obliques', description: 'Améliore le gainage et le contrôle du tronc.', art: 'abs' },
  { id: 'calves', label: 'Mollets', count: '14 exercices', icon: '♧', muscles: 'Gastrocnémien, soléaire', description: 'Cible les mollets avec des mouvements contrôlés.', art: 'calves' }
];

const extraExercises = [
  { id:'bench-press', name:'Développé couché', muscleGroup:'Pectoraux', category:'chest', equipment:['barbell'], level:'intermediate', reps:'8–12', sets:3, restSeconds:90, instructions:['Allonge-toi sur un banc plat, les pieds bien ancrés au sol.','Saisis la barre avec une prise légèrement plus large que les épaules.','Descends la barre de façon contrôlée vers la poitrine.','Pousse vers le haut en gardant le contrôle du mouvement.'], tips:'Garde les omoplates serrées et contrôle la descente. Ne verrouille pas brutalement les coudes.', description:'Un mouvement de base pour développer la force et la masse des pectoraux.', primaryMuscles:['Grand pectoral'], secondaryMuscles:['Triceps','Deltoïde antérieur'] },
  { id:'incline-press', name:'Développé incliné', muscleGroup:'Pectoraux', category:'chest', equipment:['dumbbells'], level:'intermediate', reps:'8–12', sets:3, restSeconds:75, instructions:['Installe le banc sur une inclinaison modérée.','Tiens les haltères au-dessus du haut de la poitrine.','Descends lentement les haltères de chaque côté.','Pousse vers le haut sans perdre la stabilité.'], tips:'Évite une inclinaison trop élevée pour garder l’accent sur les pectoraux.', description:'Accentue le travail de la partie supérieure des pectoraux.', primaryMuscles:['Grand pectoral supérieur'], secondaryMuscles:['Triceps','Deltoïde antérieur'] },
  { id:'dumbbell-fly', name:'Écarté couché', muscleGroup:'Pectoraux', category:'chest', equipment:['dumbbells'], level:'beginner', reps:'10–15', sets:3, restSeconds:60, instructions:['Allonge-toi sur un banc avec un haltère dans chaque main.','Garde les coudes légèrement fléchis.','Ouvre les bras jusqu’à une amplitude confortable.','Ramène les haltères au-dessus de la poitrine.'], tips:'Choisis une charge légère et évite d’étirer excessivement les épaules.', description:'Un exercice d’isolation pour les pectoraux avec une amplitude contrôlée.', primaryMuscles:['Grand pectoral'], secondaryMuscles:['Deltoïde antérieur'] },
  { id:'pull-up', name:'Tractions', muscleGroup:'Dos', category:'back', equipment:['bodyweight'], level:'advanced', reps:'6–10', sets:3, restSeconds:90, instructions:['Saisis la barre avec les mains un peu plus larges que les épaules.','Engage les épaules et le tronc avant de tirer.','Amène le haut de la poitrine vers la barre.','Redescends lentement jusqu’à une position maîtrisée.'], tips:'Utilise une assistance si nécessaire et évite de balancer le corps.', description:'Un mouvement au poids du corps pour renforcer le dos et les bras.', primaryMuscles:['Grand dorsal'], secondaryMuscles:['Biceps','Trapèzes'] },
  { id:'shoulder-press', name:'Développé épaules', muscleGroup:'Épaules', category:'shoulders', equipment:['dumbbells'], level:'intermediate', reps:'8–12', sets:3, restSeconds:75, instructions:['Assieds-toi ou tiens-toi debout, haltères à hauteur des épaules.','Garde le tronc gainé et les poignets alignés.','Pousse les haltères au-dessus de la tête.','Redescends lentement à la position de départ.'], tips:'Évite de cambrer le dos pour compenser la charge.', description:'Renforce les épaules et la stabilité du haut du corps.', primaryMuscles:['Deltoïdes'], secondaryMuscles:['Triceps'] },
  { id:'biceps-curl', name:'Curl biceps', muscleGroup:'Bras', category:'arms', equipment:['dumbbells'], level:'beginner', reps:'10–12', sets:3, restSeconds:60, instructions:['Tiens les haltères le long du corps, paumes vers l’avant.','Garde les coudes près du buste.','Fléchis les bras sans balancer le corps.','Redescends lentement en contrôlant la charge.'], tips:'Privilégie une amplitude confortable et un mouvement sans élan.', description:'Un exercice classique pour cibler les biceps.', primaryMuscles:['Biceps brachial'], secondaryMuscles:['Brachial','Avant-bras'] },
  { id:'squat-barbell', name:'Squat', muscleGroup:'Jambes', category:'legs', equipment:['barbell'], level:'intermediate', reps:'8–12', sets:3, restSeconds:90, instructions:['Place la barre confortablement sur le haut du dos.','Adopte une position stable, pieds à largeur adaptée.','Descends en pliant hanches et genoux, dos neutre.','Pousse dans les pieds pour revenir debout.'], tips:'Garde les genoux dans l’axe des pieds et adapte la profondeur à ta mobilité.', description:'Un mouvement polyarticulaire majeur pour le bas du corps.', primaryMuscles:['Quadriceps'], secondaryMuscles:['Fessiers','Ischio-jambiers'] },
  { id:'hip-thrust', name:'Hip thrust', muscleGroup:'Fessiers', category:'glutes', equipment:['barbell'], level:'intermediate', reps:'10–12', sets:3, restSeconds:75, instructions:['Place le haut du dos contre un banc stable.','Positionne les pieds à plat et la charge sur les hanches.','Pousse les hanches vers le haut en contractant les fessiers.','Redescends avec contrôle sans rebond.'], tips:'Évite de compenser en hypercambrant le bas du dos.', description:'Cible les fessiers avec une extension de hanche contrôlée.', primaryMuscles:['Grand fessier'], secondaryMuscles:['Ischio-jambiers'] },
  { id:'crunch', name:'Crunch au sol', muscleGroup:'Abdominaux', category:'abs', equipment:['bodyweight'], level:'beginner', reps:'12–15', sets:3, restSeconds:45, instructions:['Allonge-toi sur le dos, genoux fléchis et pieds au sol.','Place les mains près des tempes sans tirer sur la nuque.','Enroule doucement le haut du buste vers les genoux.','Redescends lentement en gardant le contrôle.'], tips:'Lève les épaules, pas tout le dos, et souffle pendant la contraction.', description:'Un mouvement simple pour travailler la sangle abdominale.', primaryMuscles:['Grand droit'], secondaryMuscles:['Obliques'] },
  { id:'calf-raise', name:'Extensions mollets', muscleGroup:'Mollets', category:'calves', equipment:['bodyweight'], level:'beginner', reps:'15–20', sets:3, restSeconds:45, instructions:['Tiens-toi debout, pieds parallèles et appui stable.','Monte lentement sur la pointe des pieds.','Marque une courte pause en haut.','Redescends progressivement les talons.'], tips:'Utilise un support pour garder l’équilibre et réalise toute l’amplitude confortable.', description:'Un exercice ciblé pour renforcer les mollets.', primaryMuscles:['Gastrocnémien','Soléaire'], secondaryMuscles:[] }
];

const filters = ['Tout','Poids du corps','Haltères','Barre','Machines'];
const equipmentLabel = (equipment) => equipment?.includes('bodyweight') || equipment?.includes('none') ? 'Poids du corps' : equipment?.includes('barbell') ? 'Barre' : equipment?.includes('dumbbells') ? 'Haltères' : 'Machines';
const levelLabel = (level) => level === 'beginner' ? 'Débutant' : level === 'advanced' ? 'Avancé' : 'Intermédiaire';

export default function WorkoutLibrary({ exercises = [], locale = 'fr', onStart }) {
  const [category, setCategory] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Tout');
  const [saved, setSaved] = useState([]);
  const [media, setMedia] = useState(null);
  useEffect(() => {
    if (!selected) { setMedia(null); return; }
    let active = true;
    const aliases = { 'bench-press':'barbell bench press', 'incline-press':'incline dumbbell press', 'dumbbell-fly':'dumbbell fly', 'pull-up':'pull up', 'shoulder-press':'dumbbell shoulder press', 'biceps-curl':'dumbbell curl', 'squat-barbell':'barbell squat', 'hip-thrust':'hip thrust', 'crunch':'crunch', 'calf-raise':'standing calf raise' };
    fetch('https://exercise-database.zenithfits.com/api/v1/search?q=' + encodeURIComponent(aliases[selected.id] || selected.name))
      .then((response) => response.ok ? response.json() : null)
      .then((payload) => { const match = payload?.data?.[0]; if (active && match) setMedia(match); })
      .catch(() => {});
    return () => { active = false; };
  }, [selected]);
  const baseExercises = useMemo(() => exercises.map((raw) => ({ ...localizeExercise(raw, locale), category: raw.id === 'squat' ? 'legs' : raw.id === 'plank' ? 'abs' : raw.id === 'dumbbell-row' ? 'back' : raw.id === 'band-pull-apart' ? 'shoulders' : raw.id === 'push-up' ? 'chest' : 'arms' })), [exercises, locale]);
  const allExercises = [...baseExercises, ...extraExercises];
  const visible = allExercises.filter((item) => (!category || item.category === category.id || item.muscleGroup?.toLowerCase().includes(category.label.toLowerCase())) && (item.name.toLowerCase().includes(search.toLowerCase()) || item.muscleGroup.toLowerCase().includes(search.toLowerCase())) && (filter === 'Tout' || equipmentLabel(item.equipment) === filter));
  const popular = allExercises.slice(0, 3);

  const addToSession = (exercise) => {
    const compatible = { ...exercise, equipment: exercise.equipment || ['none'], type: exercise.type || 'strength', sets: exercise.sets || 3, reps: exercise.reps || '8–12', restSeconds: exercise.restSeconds || 60, muscleGroup: exercise.muscleGroup || 'Corps entier' };
    onStart?.(compatible);
  };

  return (
    <div className="fit-library">
      {selected ? (
        <div className="fit-exercise-detail">
          <div className="fit-detail-top"><button className="fit-back" onClick={() => setSelected(null)}><ArrowLeft size={18}/> Retour à {category?.label || 'Workout'}</button><button className={'fit-save ' + (saved.includes(selected.id) ? 'is-saved' : '')} onClick={() => setSaved((s) => s.includes(selected.id) ? s.filter((id) => id !== selected.id) : [...s, selected.id])} aria-label="Favori"><Bookmark size={19}/></button></div>
          <div className="fit-detail-media"><img className="fit-anatomy-image" src={'https://api.anatome.dev/generateImage?gender=male&view=front&layers=DC2626:' + (selected.category === 'back' ? 'latissimus' : selected.category === 'legs' ? 'quadriceps' : selected.category === 'glutes' ? 'gluteal' : selected.category === 'abs' ? 'abs' : selected.category === 'shoulders' ? 'deltoids' : selected.category === 'arms' ? 'biceps' : selected.category === 'calves' ? 'calves' : 'chest') + '&output=raw'} alt={'Schéma anatomique des muscles sollicités : ' + selected.muscleGroup} loading="lazy"/>{media?.videos?.male ? <video className="fit-demo-video" controls playsInline preload="metadata" poster={media?.thumbnails?.male}><source src={media.videos.male} type="video/mp4"/>La vidéo ne peut pas être lue.</video> : <a className="fit-video-fallback" href={'https://www.youtube.com/results?search_query=' + encodeURIComponent(selected.name + ' démonstration exercice')} target="_blank" rel="noreferrer"><Play size={20}/> Voir une démonstration vidéo</a>}<span className="fit-media-caption">{media?.videos?.male ? 'Vidéo HD · démonstration' : 'Illustration anatomique · vidéo en recherche'}</span></div>
          <h1>{selected.name}</h1><p className="fit-target"><Target size={17}/> {selected.muscleGroup}</p>
          <div className="fit-tags"><span>▥ {levelLabel(selected.level)}</span><span>⌘ {equipmentLabel(selected.equipment)}</span><span>⚡ Force / Masse</span></div>
          <p className="fit-description">{selected.description || `Un mouvement ciblé pour renforcer ${selected.muscleGroup.toLowerCase()} avec une exécution contrôlée.`}</p>
          <section className="fit-detail-section"><h2><i/>Muscles sollicités</h2><div className="fit-muscles"><div className={`fit-muscle-map fit-${selected.category}`}><span/></div><div><p><b/> {selected.primaryMuscles?.join(', ') || selected.muscleGroup} <small>(principal)</small></p>{selected.secondaryMuscles?.length > 0 && <p><b className="secondary"/> {selected.secondaryMuscles.join(', ')} <small>(secondaire)</small></p>}</div></div></section>
          <section className="fit-detail-section"><h2><i/>Exécution</h2><ol className="fit-steps">{selected.instructions?.map((step, i) => <li key={i}><span>{i + 1}</span>{step}</li>)}</ol></section>
          <section className="fit-tips"><h2><Lightbulb size={18}/> Conseils</h2><p>{selected.tips || 'Garde un mouvement contrôlé et adapte la charge à ton niveau.'}</p></section>
          <button className="fit-add-session" onClick={() => addToSession(selected)}><Plus size={18}/> Ajouter à ma séance</button>
        </div>
      ) : (
        <>
          <div className="fit-library-title"><div><span className="fit-eyebrow">FITFLOW · EXERCICES</span><h1>{category?.label || 'Workout'}</h1><p>{category ? category.description : 'Bibliothèque d’exercices'}</p></div>{category && <button className="fit-back" onClick={() => {setCategory(null);setSearch('');setFilter('Tout')}}><ArrowLeft size={17}/> Toutes catégories</button>}</div>
          {!category && <div className="fit-search"><Search size={19}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un exercice…"/></div>}
          <div className="fit-filters">{filters.map((item) => <button key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div>
          {!category && <section className="fit-category-section"><h2><i/>Groupes musculaires</h2><div className="fit-category-grid">{muscleGroups.map((group) => <button key={group.id} className="fit-category-card" onClick={() => {setCategory(group);setFilter('Tout')}}><div className={`fit-category-art fit-${group.art}`}/><div className="fit-category-copy"><span className="fit-category-icon"><Dumbbell size={17}/></span><strong>{group.label}</strong><small>{allExercises.filter((item) => item.category === group.id).length} exercices</small></div><ChevronRight className="fit-category-arrow" size={18}/></button>)}</div></section>}
          <section className="fit-exercise-section"><h2><i/>{category ? 'Exercices ' + category.label : 'Exercices populaires'} <span>{visible.length}</span></h2><div className="fit-exercise-list">{visible.map((exercise) => <article className="fit-exercise-card" key={exercise.id}><button className={`fit-exercise-thumb fit-${exercise.category}`} onClick={() => setSelected(exercise)} aria-label={`Voir ${exercise.name}`}><span className="fit-thumb-play"><Play size={16} fill="currentColor"/></span></button><button className="fit-exercise-copy" onClick={() => setSelected(exercise)}><strong>{exercise.name}</strong><small><span className="fit-lime-dot"/> {exercise.muscleGroup}</small><div className="fit-exercise-meta"><span>▥ {levelLabel(exercise.level)}</span><span>⌘ {equipmentLabel(exercise.equipment)}</span></div></button><button className={'fit-save ' + (saved.includes(exercise.id) ? 'is-saved' : '')} onClick={() => setSaved((s) => s.includes(exercise.id) ? s.filter((id) => id !== exercise.id) : [...s, exercise.id])} aria-label="Favori"><Bookmark size={18}/></button></article>)}</div></section>
        </>
      )}
    </div>
  );
}
