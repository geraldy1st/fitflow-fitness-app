import { useEffect, useMemo, useRef, useState } from 'react';
import './MealScanner.css';
import { t } from '../i18n.js';
import {
  AlertCircle, Camera, Check, ChevronDown, ImagePlus, LoaderCircle,
  Minus, Plus, ScanLine, Sparkles, Trash2, Upload, X
} from 'lucide-react';

const ANALYSIS_URL = import.meta.env.VITE_MEAL_ANALYSIS_URL;
const mealTypes = ['Petit-déjeuner', 'Déjeuner', 'Dîner', 'Collation'];

function round(value) {
  return Math.max(0, Math.round(Number(value) || 0));
}

function calculateTotals(items) {
  return items.reduce((totals, item) => ({
    calories: totals.calories + (Number(item.calories) || 0),
    protein: totals.protein + (Number(item.protein) || 0),
    carbs: totals.carbs + (Number(item.carbs) || 0),
    fat: totals.fat + (Number(item.fat) || 0)
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

function makeEditableItem(item, index, locale = 'fr') {
  const quantity = Math.max(1, Number(item.quantityGrams) || 100);
  const macros = {
    calories: round(item.calories),
    protein: round(item.protein),
    carbs: round(item.carbs),
    fat: round(item.fat)
  };

  return {
    id: ['food-', Date.now(), '-', index].join(''),
    name: String(item.name || t('Aliment', locale)).slice(0, 90),
    quantityGrams: quantity,
    baseQuantityGrams: quantity,
    ...macros,
    baseMacros: macros
  };
}

function compressImage(file, locale = 'fr') {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const maxSide = 1500;
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');

      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error(t('Impossible de préparer cette image sur cet appareil.', locale)));
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error(t('La compression de la photo a échoué. Essaie une autre image.', locale)));
          return;
        }

        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(t('Impossible de lire la photo.', locale)));
        reader.readAsDataURL(blob);
      }, 'image/jpeg', 0.82);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(t('Cette photo ne peut pas être lue. Essaie un fichier JPG, PNG ou WEBP.', locale)));
    };
    image.src = objectUrl;
  });
}

export default function MealScanner({ onClose, onConfirm, locale = 'fr' }) {
  const cameraInput = useRef(null);
  const galleryInput = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [items, setItems] = useState([]);
  const [mealName, setMealName] = useState('');
  const [mealType, setMealType] = useState('Déjeuner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [newFood, setNewFood] = useState(null);

  useEffect(() => {
    if (!preview) return undefined;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const totals = useMemo(() => calculateTotals(items), [items]);

  const chooseFile = (event) => {
    const nextFile = event.target.files?.[0];
    event.target.value = '';
    if (!nextFile) return;

    if (!nextFile.type.startsWith('image/')) {
      setError(t('Choisis un fichier image.', locale));
      return;
    }
    if (nextFile.size > 12 * 1024 * 1024) {
      setError(t('La photo est trop volumineuse. Choisis une image de moins de 12 Mo.', locale));
      return;
    }

    setFile(nextFile);
    setPreview(URL.createObjectURL(nextFile));
    setAnalysis(null);
    setItems([]);
    setError('');
  };

  const analyze = async () => {
    if (!file || loading) return;
    if (!ANALYSIS_URL) {
      setError(t('Le service IA n’est pas encore configuré. La connexion Supabase doit être activée avant de lancer une analyse.', locale));
      return;
    }

    setLoading(true);
    setError('');
    try {
      const imageDataUrl = await compressImage(file, locale);
      const response = await fetch(ANALYSIS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl, locale })
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.error ? t(payload.error, locale) : t('L’analyse n’a pas abouti. Réessaie dans quelques instants.', locale));
      }

      if (!Array.isArray(payload.items) || payload.items.length === 0) {
        throw new Error(t('Aucun aliment n’a pu être identifié. Essaie une photo plus nette, prise au-dessus de l’assiette.', locale));
      }

      const editableItems = payload.items.slice(0, 15).map((item, index) => makeEditableItem(item, index, locale));
      setItems(editableItems);
      setMealName(String(payload.mealName || t('Mon repas', locale)).slice(0, 90));
      setAnalysis({
        uncertainties: Array.isArray(payload.uncertainties)
          ? payload.uncertainties.map((value) => String(value).slice(0, 180)).slice(0, 6)
          : []
      });
    } catch (analysisError) {
      setError(analysisError.message || t('Une erreur est survenue pendant l’analyse.', locale));
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (id, field, value) => {
    setItems((current) => current.map((item) => {
      if (item.id !== id) return item;
      if (field === 'name') return { ...item, name: value };
      if (field !== 'quantityGrams') return item;

      const quantity = Math.max(1, Math.min(3000, Number(value) || 1));
      const factor = quantity / item.baseQuantityGrams;
      return {
        ...item,
        quantityGrams: quantity,
        calories: round(item.baseMacros.calories * factor),
        protein: round(item.baseMacros.protein * factor),
        carbs: round(item.baseMacros.carbs * factor),
        fat: round(item.baseMacros.fat * factor)
      };
    }));
  };

  const removeItem = (id) => setItems((current) => current.filter((item) => item.id !== id));

  const addManualFood = () => {
    if (!newFood?.name.trim()) return;
    const quantity = Math.max(1, Number(newFood.quantityGrams) || 100);
    const macros = {
      calories: round(newFood.calories),
      protein: round(newFood.protein),
      carbs: round(newFood.carbs),
      fat: round(newFood.fat)
    };
    setItems((current) => [...current, {
      id: ['manual-', Date.now()].join(''),
      name: newFood.name.trim().slice(0, 90),
      quantityGrams: quantity,
      baseQuantityGrams: quantity,
      ...macros,
      baseMacros: macros
    }]);
    setNewFood(null);
  };

  const confirmMeal = () => {
    if (!items.length) return;
    onConfirm({
      id: ['meal-', Date.now()].join(''),
      name: mealName.trim() || t('Mon repas', locale),
      type: mealType,
      createdAt: new Date().toISOString(),
      items: items.map(({ id, baseMacros, baseQuantityGrams, ...item }) => ({
        ...item,
        calories: round(item.calories),
        protein: round(item.protein),
        carbs: round(item.carbs),
        fat: round(item.fat)
      })),
      totals: {
        calories: round(totals.calories),
        protein: round(totals.protein),
        carbs: round(totals.carbs),
        fat: round(totals.fat)
      }
    });
  };

  return (
    <div className="scanner-overlay" lang={locale} role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !loading) onClose();
    }}>
      <section className="scanner-modal" role="dialog" aria-modal="true" aria-labelledby="scanner-title">
        <header className="scanner-header">
          <div className="scanner-heading-icon"><ScanLine size={20} /></div>
          <div>
            <p className="eyebrow">{t('NUTRITION INTELLIGENTE', locale)}</p>
            <h2 id="scanner-title">{t('Scanner un repas', locale)}</h2>
          </div>
          <button className="icon-btn scanner-close" onClick={onClose} disabled={loading} aria-label={t('Fermer', locale)}>
            <X />
          </button>
        </header>

        <div className="scanner-body">
          <p className="scanner-intro">{t('Photographie ton assiette : l’IA identifie les aliments et estime les portions et les macronutriments.', locale)}</p>

          <input ref={cameraInput} type="file" accept="image/*" capture="environment" onChange={chooseFile} hidden />
          <input ref={galleryInput} type="file" accept="image/*" onChange={chooseFile} hidden />

          {!preview ? (
            <div className="scanner-upload">
              <div className="scanner-camera-icon"><Camera size={28} /></div>
              <strong>{t('Ajoute une photo de ton plat', locale)}</strong>
              <span>{t('Pour de meilleurs résultats, prends la photo au-dessus de l’assiette, avec une bonne lumière.', locale)}</span>
              <button className="primary-btn scanner-action" onClick={() => cameraInput.current?.click()}>
                <Camera size={17} /> {t('Prendre une photo', locale)}
              </button>
              <button className="scanner-gallery-btn" onClick={() => galleryInput.current?.click()}>
                <ImagePlus size={16} /> {t('Choisir dans ma galerie', locale)}
              </button>
              <small>{t('JPG, PNG ou WEBP · 12 Mo maximum', locale)}</small>
            </div>
          ) : (
            <div className="scanner-photo-wrap">
              <img src={preview} alt={t('Aperçu du repas à analyser', locale)} className="scanner-photo" />
              <button className="scanner-change-photo" onClick={() => galleryInput.current?.click()} disabled={loading}>
                <Upload size={14} /> {t('Changer la photo', locale)}
              </button>
            </div>
          )}

          {!analysis && (
            <div className="scanner-disclaimer">
              <AlertCircle size={17} />
              <p><strong>{t('Estimation indicative.', locale)}</strong> {t('Une photo ne révèle pas toujours le poids exact, l’huile, les sauces ou les ingrédients cachés. Les résultats seront à vérifier et à corriger avant l’ajout.', locale)}</p>
            </div>
          )}

          {error && <div className="scanner-error" role="alert"><AlertCircle size={17} />{error}</div>}

          {preview && !analysis && (
            <>
              {!ANALYSIS_URL && (
                <p className="scanner-config-note">{t('Le scanner photo est intégré, mais l’analyse IA attend la configuration du service sécurisé Supabase.', locale)}</p>
              )}
              <button className="primary-btn scanner-action scanner-analyze" onClick={analyze} disabled={loading || !ANALYSIS_URL}>
                {loading ? <><LoaderCircle className="spin" size={18} /> {t('Analyse en cours…', locale)}</> : <><Sparkles size={18} /> {t('Analyser mon plat', locale)}</>}
              </button>
            </>
          )}

          {loading && <p className="scanner-loading-note">{t('L’analyse peut prendre quelques secondes. Garde cette fenêtre ouverte.', locale)}</p>}

          {analysis && (
            <div className="scanner-results">
              <div className="scanner-result-title">
                <div>
                  <p className="eyebrow">{t('RÉSULTAT DE L’ANALYSE', locale)}</p>
                  <h3>{t('Vérifie ton repas', locale)}</h3>
                </div>
                <span className="approx-pill">{t('≈ Estimation', locale)}</span>
              </div>

              <label className="scanner-field-label">{t('Nom du repas', locale)}
                <input value={mealName} onChange={(event) => setMealName(event.target.value)} maxLength={90} />
              </label>
              <label className="scanner-field-label">{t('Type de repas', locale)}
                <span className="scanner-select-wrap">
                  <select value={mealType} onChange={(event) => setMealType(event.target.value)}>
                    {mealTypes.map((type) => <option key={type} value={type}>{t(type, locale)}</option>)}
                  </select>
                  <ChevronDown size={16} />
                </span>
              </label>

              <div className="scanner-food-heading">
                <strong>{t('Aliments détectés', locale)}</strong>
                <span>{items.length} {items.length > 1 ? t('éléments', locale) : t('élément', locale)}</span>
              </div>
              <div className="scanner-food-list">
                {items.map((item) => (
                  <article className="scanner-food-card" key={item.id}>
                    <div className="scanner-food-top">
                      <input aria-label={t('Nom de l’aliment', locale)} value={item.name} onChange={(event) => updateItem(item.id, 'name', event.target.value)} />
                      <button className="scanner-remove-food" onClick={() => removeItem(item.id)} aria-label={t('Supprimer', locale) + ' ' + item.name}><Trash2 size={15} /></button>
                    </div>
                    <label className="scanner-quantity">{t('Quantité estimée', locale)}
                      <span><input type="number" min="1" max="3000" value={item.quantityGrams} onChange={(event) => updateItem(item.id, 'quantityGrams', event.target.value)} /> g</span>
                    </label>
                    <div className="scanner-food-macros">
                      <span>{item.calories} kcal</span>
                      <span>{item.protein} g {t('Protéines', locale).toLowerCase()}</span>
                      <span>{item.carbs} g {t('Glucides', locale).toLowerCase()}</span>
                      <span>{item.fat} g {t('Lipides', locale).toLowerCase()}</span>
                    </div>
                  </article>
                ))}
              </div>

              <button className="scanner-add-food" onClick={() => setNewFood({ name: '', quantityGrams: 100, calories: 0, protein: 0, carbs: 0, fat: 0 })}>
                <Plus size={16} /> {t('Ajouter un ingrédient manuellement', locale)}
              </button>

              {newFood && (
                <div className="scanner-manual-food">
                  <div className="scanner-food-top">
                    <strong>{t('Nouvel ingrédient', locale)}</strong>
                    <button className="scanner-remove-food" onClick={() => setNewFood(null)} aria-label={t('Annuler', locale)}><X size={15} /></button>
                  </div>
                  <input className="scanner-manual-name" placeholder={t('Nom de l’aliment', locale)} value={newFood.name} onChange={(event) => setNewFood({ ...newFood, name: event.target.value })} />
                  <div className="scanner-manual-grid">
                    {[
                      ['quantityGrams', t('Quantité (g)', locale)],
                      ['calories', t('Calories', locale)],
                      ['protein', t('Protéines (g)', locale)],
                      ['carbs', t('Glucides (g)', locale)],
                      ['fat', t('Lipides (g)', locale)]
                    ].map(([field, label]) => (
                      <label key={field}>{label}<input type="number" min="0" value={newFood[field]} onChange={(event) => setNewFood({ ...newFood, [field]: event.target.value })} /></label>
                    ))}
                  </div>
                  <button className="scanner-add-food confirm-manual" onClick={addManualFood} disabled={!newFood.name.trim()}>{t('Ajouter cet aliment', locale)}</button>
                </div>
              )}

              {analysis.uncertainties.length > 0 && (
                <div className="scanner-uncertainties">
                  <strong>{t('À vérifier', locale)}</strong>
                  <ul>{analysis.uncertainties.map((item, index) => <li key={index}>{item}</li>)}</ul>
                </div>
              )}

              <div className="scanner-totals">
                <div className="scanner-total-kcal"><small>{t('TOTAL ESTIMÉ DU REPAS', locale)}</small><strong>≈ {round(totals.calories)} <span>kcal</span></strong></div>
                <div className="scanner-total-macros">
                  <span><strong>{round(totals.protein)} g</strong>{t('Protéines', locale)}</span>
                  <span><strong>{round(totals.carbs)} g</strong>{t('Glucides', locale)}</span>
                  <span><strong>{round(totals.fat)} g</strong>{t('Lipides', locale)}</span>
                </div>
              </div>
              <div className="scanner-disclaimer result-disclaimer">
                <AlertCircle size={17} />
                <p>{t('Ces chiffres restent approximatifs, même après correction des portions. Vérifie les aliments, les quantités et les matières grasses avant de confirmer.', locale)}</p>
              </div>
              <div className="scanner-confirm-actions">
                <button className="scanner-cancel-btn" onClick={() => { setAnalysis(null); setItems([]); }}><Minus size={15} /> {t('Reprendre', locale)}</button>
                <button className="primary-btn" onClick={confirmMeal} disabled={!items.length}><Check size={17} /> {t('Confirmer et ajouter', locale)}</button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
