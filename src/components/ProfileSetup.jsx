import { useState } from 'react';
import { Activity, Check, Dumbbell, Ruler, Target, UserRound, Weight } from 'lucide-react';

const equipmentOptions = [
  { id: 'none', label: 'Sans matériel' },
  { id: 'dumbbells', label: 'Haltères' },
  { id: 'bands', label: 'Élastiques' },
  { id: 'pullup-bar', label: 'Barre de traction' },
  { id: 'gym', label: 'Salle complète' }
];

const goalOptions = [
  { id: 'loss', label: 'Perte de poids', desc: 'Progression douce et durable' },
  { id: 'gain', label: 'Prise de muscle', desc: 'Force et développement musculaire' },
  { id: 'maintain', label: 'Maintien & forme', desc: 'Équilibre et forme générale' },
  { id: 'endurance', label: 'Endurance', desc: 'Cardio et capacité physique' }
];

export default function ProfileSetup({ initialProfile, onSave }) {
  const [profile, setProfile] = useState(initialProfile || {
    name: '',
    age: 25,
    sex: 'female',
    weight: 65,
    height: 165,
    level: 'beginner',
    goal: 'maintain',
    activity: 'light',
    equipment: ['none']
  });

  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }));
  const toggleEquipment = (id) => {
    const current = profile.equipment || [];
    if (id === 'none') {
      update('equipment', current.includes('none') ? [] : ['none']);
      return;
    }
    const next = current.filter((item) => item !== 'none');
    update('equipment', next.includes(id) ? next.filter((item) => item !== id) : [...next, id]);
  };

  const submit = (event) => {
    event.preventDefault();
    if (!profile.equipment?.length) {
      update('equipment', ['none']);
      onSave({ ...profile, age: Number(profile.age), weight: Number(profile.weight), height: Number(profile.height), equipment: ['none'] });
      return;
    }
    onSave({
      ...profile,
      age: Number(profile.age),
      weight: Number(profile.weight),
      height: Number(profile.height)
    });
  };

  return (
    <div className="setup-wrap">
      <form className="setup-card" onSubmit={submit}>
        <div className="eyebrow">PERSONNALISATION</div>
        <h1>Construisons ton<br /><span>plan de départ.</span></h1>
        <p className="muted">Quelques informations pour adapter tes séances et tes recommandations.</p>

        <section className="form-section">
          <h3><UserRound size={18} /> Profil</h3>
          <div className="form-grid">
            <label>Prénom ou pseudo
              <input value={profile.name || ''} onChange={(e) => update('name', e.target.value)} placeholder="Comment t'appeler ?" maxLength="40" />
            </label>
            <label>Âge
              <input type="number" min="16" max="100" required value={profile.age} onChange={(e) => update('age', e.target.value)} />
            </label>
            <label>Sexe utilisé pour l'estimation BMR
              <select value={profile.sex} onChange={(e) => update('sex', e.target.value)}>
                <option value="female">Femme</option>
                <option value="male">Homme</option>
                <option value="other">Autre / non spécifié</option>
              </select>
            </label>
            <label><Weight size={14} /> Poids (kg)
              <input type="number" min="30" max="300" required value={profile.weight} onChange={(e) => update('weight', e.target.value)} />
            </label>
            <label><Ruler size={14} /> Taille (cm)
              <input type="number" min="100" max="240" required value={profile.height} onChange={(e) => update('height', e.target.value)} />
            </label>
            <label><Activity size={14} /> Niveau
              <select value={profile.level} onChange={(e) => update('level', e.target.value)}>
                <option value="beginner">Débutant</option>
                <option value="intermediate">Intermédiaire</option>
                <option value="advanced">Avancé</option>
              </select>
            </label>
          </div>
        </section>

        <section className="form-section">
          <h3><Target size={18} /> Objectif principal</h3>
          <div className="goal-grid">
            {goalOptions.map((goal) => (
              <button type="button" key={goal.id} className={'goal-option ' + (profile.goal === goal.id ? 'selected' : '')} onClick={() => update('goal', goal.id)}>
                <strong>{goal.label}</strong><small>{goal.desc}</small>
                {profile.goal === goal.id && <Check size={17} />}
              </button>
            ))}
          </div>
        </section>

        <section className="form-section">
          <h3><Dumbbell size={18} /> Matériel disponible</h3>
          <div className="equipment-grid">
            {equipmentOptions.map((item) => (
              <button type="button" key={item.id} className={'equip-option ' + (profile.equipment?.includes(item.id) ? 'selected' : '')} onClick={() => toggleEquipment(item.id)}>
                {profile.equipment?.includes(item.id) && <Check size={15} />} {item.label}
              </button>
            ))}
          </div>
        </section>

        <section className="form-section">
          <h3><Activity size={18} /> Activité quotidienne</h3>
          <select value={profile.activity} onChange={(e) => update('activity', e.target.value)}>
            <option value="sedentary">Sédentaire</option>
            <option value="light">Légèrement actif</option>
            <option value="moderate">Modérément actif</option>
            <option value="active">Très actif</option>
          </select>
        </section>

        <button className="primary-btn wide" type="submit">{initialProfile ? 'Enregistrer mon profil' : 'Créer mon profil'} <span>→</span></button>
        <p className="fineprint">Estimations générales, non médicales. Elles ne remplacent pas les conseils d'un professionnel.</p>
      </form>
    </div>
  );
}
