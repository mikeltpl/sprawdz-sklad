import { useState } from 'preact/hooks';
import type { Profile } from '../core/types';
import { PROFILES } from './labels';

const KEY = 'profile';

/** Zapisany tylko na tym urządzeniu; prywatne okno bez pamięci nie może psuć aplikacji. */
function load(): Profile[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? PROFILES.map(([id]) => id).filter((id) => saved.includes(id)) : [];
  } catch {
    return [];
  }
}

export function useProfile() {
  const [profile, setProfile] = useState(load);
  const toggle = (id: Profile) => {
    const next = profile.includes(id) ? profile.filter((p) => p !== id) : [...profile, id];
    setProfile(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // bez pamięci profil działa do zamknięcia aplikacji
    }
  };
  return [profile, toggle] as const;
}
