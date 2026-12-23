import { Progress } from './progress.js';

const SAVE_KEY = 'football-shirt-star-skillz.save.v1';

export function loadProgress(storage) {
  const saved = storage.getItem(SAVE_KEY);
  return new Progress(saved ? JSON.parse(saved) : {});
}

export function saveProgress(storage, progress) {
  storage.setItem(SAVE_KEY, JSON.stringify(progress));
}
