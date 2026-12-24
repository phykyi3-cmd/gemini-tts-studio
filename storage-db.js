/**
 * Gemini TTS Studio — IndexedDB Persistent History Storage
 * Database: gemini_tts_studio_db | Store: items (keyPath: id)
 * Exposes window.HistoryDB.
 */
(function (global) {
  'use strict';

  const DB_NAME = 'gemini_tts_studio_db';
  const DB_VERSION = 1;
  const STORE_NAME = 'items';

  let dbPromise = null;

  /**
   * Opens (or returns cached) IndexedDB connection.
   * @returns {Promise<IDBDatabase>}
   */
  function openDb() {
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve, reject) => {
      if (typeof global.indexedDB === 'undefined') {
        reject(new Error('IndexedDB is not supported in this browser.'));
        return;
      }

      const request = global.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        } else {
          const tx = event.target.transaction;
          const store = tx.objectStore(STORE_NAME);
          if (!store.indexNames.contains('createdAt')) {
            store.createIndex('createdAt', 'createdAt', { unique: false });
          }
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };

      request.onerror = () => {
        dbPromise = null;
        reject(request.error || new Error('Failed to open IndexedDB.'));
      };
    });

    return dbPromise;
  }

  /**
   * Saves or updates a history item in IndexedDB.
   * Expected shape:
   * { id, createdAt, title, voice, mode, durationSec, sizeMB, sampleRate, peaks, wavBlob, srtText, snippet }
   *
   * @param {Object} item
   * @returns {Promise<void>}
   */
  async function saveItem(item) {
    if (!item || typeof item !== 'object') {
      throw new Error('HistoryDB.saveItem requires an item object.');
    }

    const db = await openDb();
    const record = {
      id: item.id !== undefined && item.id !== null ? item.id : Date.now(),
      createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
      title: item.title || '',
      voice: item.voice || '',
      mode: item.mode || 'single',
      durationSec: Number(item.durationSec) || 0,
      sizeMB: item.sizeMB !== undefined ? item.sizeMB : 0,
      sampleRate: Number(item.sampleRate) || 24000,
      peaks: Array.isArray(item.peaks) ? item.peaks : [],
      wavBlob: item.wavBlob || null,
      srtText: typeof item.srtText === 'string' ? item.srtText : '',
      snippet: typeof item.snippet === 'string' ? item.snippet : '',
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(record);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to save item to HistoryDB.'));
      tx.onabort = () => reject(tx.error || new Error('HistoryDB save transaction aborted.'));
    });
  }

  /**
   * Lists saved history items sorted newest first by createdAt descending.
   *
   * @param {number} [limit=20]
   * @returns {Promise<Array<Object>>}
   */
  async function listItems(limit = 20) {
    const maxItems = Math.max(0, Number(limit) || 0);
    if (maxItems === 0) return [];

    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const results = [];

      if (store.indexNames.contains('createdAt')) {
        const index = store.index('createdAt');
        const req = index.openCursor(null, 'prev');

        req.onsuccess = (event) => {
          const cursor = event.target.result;
          if (cursor && results.length < maxItems) {
            results.push(cursor.value);
            cursor.continue();
          } else {
            resolve(results);
          }
        };

        req.onerror = () => reject(req.error || new Error('Failed to list HistoryDB items.'));
      } else {
        const req = store.getAll();
        req.onsuccess = () => {
          const all = Array.isArray(req.result) ? req.result : [];
          all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          resolve(all.slice(0, maxItems));
        };
        req.onerror = () => reject(req.error || new Error('Failed to list HistoryDB items.'));
      }
    });
  }

  /**
   * Deletes a single history item by id.
   *
   * @param {string|number} id
   * @returns {Promise<void>}
   */
  async function deleteItem(id) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to delete item from HistoryDB.'));
      tx.onabort = () => reject(tx.error || new Error('HistoryDB delete transaction aborted.'));
    });
  }

  /**
   * Clears all history items from IndexedDB.
   *
   * @returns {Promise<void>}
   */
  async function clearAll() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to clear HistoryDB.'));
      tx.onabort = () => reject(tx.error || new Error('HistoryDB clear transaction aborted.'));
    });
  }

  global.HistoryDB = {
    saveItem,
    listItems,
    deleteItem,
    clearAll,
  };
})(typeof window !== 'undefined' ? window : globalThis);
