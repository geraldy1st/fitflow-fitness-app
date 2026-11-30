const DATABASE_NAME = 'fitflow-media';
const STORE_NAME = 'audio';
const SOUND_KEY = 'workout-signal';

function openDatabase() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Le stockage audio local n’est pas disponible dans ce navigateur.'));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Impossible d’ouvrir le stockage audio local.'));
    request.onblocked = () => reject(new Error('Le stockage audio est bloqué par un autre onglet FitFlow.'));
  });
}

export async function saveWorkoutSound(blob, name) {
  const database = await openDatabase();

  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put({
        id: SOUND_KEY,
        blob,
        name: String(name || 'Mon son').slice(0, 120),
        type: blob.type || 'audio/mpeg',
        updatedAt: new Date().toISOString()
      });
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error('Impossible d’enregistrer ce son.'));
      transaction.onabort = () => reject(transaction.error || new Error('Enregistrement audio interrompu.'));
    });
  } finally {
    database.close();
  }
}

export async function loadWorkoutSound() {
  const database = await openDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readonly');
      const request = transaction.objectStore(STORE_NAME).get(SOUND_KEY);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error('Impossible de lire le son enregistré.'));
    });
  } finally {
    database.close();
  }
}

export async function deleteWorkoutSound() {
  const database = await openDatabase();

  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).delete(SOUND_KEY);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error('Impossible de supprimer le son personnalisé.'));
      transaction.onabort = () => reject(transaction.error || new Error('Suppression audio interrompue.'));
    });
  } finally {
    database.close();
  }
}
