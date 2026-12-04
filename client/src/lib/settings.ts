import { profile } from "./profile";
import { site } from "./site";

// Editable content that lives in the database. When nothing is saved yet, the defaults in site.ts and profile.ts are used.
export interface RemoteSettings {
  site: {
    name: string;
    handle: string;
    role: string;
    description: string;
    email: string;
    location: string;
    availability: string;
    nowWorkingOn: string;
    resume: string;
  };
  socials: { label: string; href: string }[];
  profile: {
    bio: string[];
    skills: { group: string; items: string[] }[];
    experience: {
      role: string;
      company: string;
      period: string;
      summary: string;
      highlights: string[];
    }[];
    education: { school: string; degree: string; period: string }[];
    now: { updated: string; items: { title: string; body: string }[] };
  };
}

const CACHE_KEY = "site-settings-v1";
let applied = "null";

const looksValid = (d: unknown): d is RemoteSettings => {
  const x = d as RemoteSettings | null;
  return (
    !!x &&
    !!x.site &&
    Array.isArray(x.socials) &&
    !!x.profile &&
    Array.isArray(x.profile.bio) &&
    Array.isArray(x.profile.skills)
  );
};

/** Copies saved settings onto the built-in `site` and `profile` objects. Returns true if anything changed. */
export function applySettings(data: RemoteSettings | null): boolean {
  const json = JSON.stringify(data);
  if (json === applied) return false;
  if (data !== null && !looksValid(data)) return false;
  applied = json;

  if (data) {
    Object.assign(site, data.site);
    site.socials = data.socials;
    profile.bio = data.profile.bio;
    profile.skills = data.profile.skills;
    profile.experience = data.profile.experience;
    profile.education = data.profile.education;
    profile.now = data.profile.now;
  }
  return true;
}

/** Runs before the first render, so returning visitors never see the placeholder text. */
export function loadCachedSettings() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) applySettings(JSON.parse(raw));
  } catch {
    /* storage unavailable or corrupted: fall back to defaults */
  }
}

export function cacheSettings(data: RemoteSettings | null) {
  try {
    if (data) localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    else localStorage.removeItem(CACHE_KEY);
  } catch {
    /* ignore */
  }
}
