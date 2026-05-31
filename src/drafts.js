// Draft management utilities using localStorage
const STORAGE_KEY = 'foliocraft_drafts';
const ACTIVE_KEY = 'foliocraft_active_draft';

export const DEFAULT_DATA = () => ({
  profile: {
    name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    summary: '',
  },
  experiences: [],
  projects: [],
  skills: '',
});

export const loadDrafts = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveDrafts = (drafts) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
};

export const loadActiveDraftId = () => {
  return localStorage.getItem(ACTIVE_KEY) || null;
};

export const saveActiveDraftId = (id) => {
  localStorage.setItem(ACTIVE_KEY, id);
};

export const createDraft = (name = 'Untitled CV') => ({
  id: Date.now().toString(),
  name,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  data: DEFAULT_DATA(),
});
