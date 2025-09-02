import { openDB, DBSchema } from 'idb';
import type { GeneratedVideo } from '../types';

const DB_NAME = 'video-gallery-db';
const DB_VERSION = 1;
const STORE_NAME = 'videos';

interface VideoDB extends DBSchema {
  [STORE_NAME]: {
    key: number;
    value: GeneratedVideo;
    indexes: { 'storageKey': string };
  };
}

const dbPromise = openDB<VideoDB>(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      const store = db.createObjectStore(STORE_NAME, {
        keyPath: 'id',
      });
      store.createIndex('storageKey', 'storageKey');
    }
  },
});

export const addVideo = async (video: GeneratedVideo) => {
  return (await dbPromise).put(STORE_NAME, video);
};

export const getVideosByStorageKey = async (storageKey: string) => {
    return (await dbPromise).getAllFromIndex(STORE_NAME, 'storageKey', storageKey);
};

export const deleteVideo = async (id: number) => {
  return (await dbPromise).delete(STORE_NAME, id);
};

export const getAllVideos = async () => {
  return (await dbPromise).getAll(STORE_NAME);
};
