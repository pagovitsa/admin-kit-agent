// Everything the suite reads from the environment, in one place.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const QA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = process.env;

export const PORT = Number(env.PORT || 3340);
/** A project to serve with `next start` (it must be built already). */
export const PROJECT_DIR = env.PROJECT_DIR ? path.resolve(env.PROJECT_DIR) : null;
export const BASE_URL = (env.BASE_URL || `http://127.0.0.1:${PORT}`).replace(/\/$/, '');
export const RESULTS_DIR = path.resolve(env.RESULTS_DIR || path.join(QA_DIR, 'results'));

// The two conditions of the 0.2.0 audit: a phone in Greece that asks for less
// motion, and a desktop in New York. Locale and time zone are configurable.
export const MOBILE = {
  name: 'mobile',
  width: 375,
  height: 900,
  locale: env.QA_MOBILE_LOCALE || 'el-GR',
  timezoneId: env.QA_MOBILE_TZ || 'Europe/Athens',
  reducedMotion: 'reduce',
};
export const DESKTOP = {
  name: 'desktop',
  width: 1280,
  height: 900,
  locale: env.QA_DESKTOP_LOCALE || 'en-US',
  timezoneId: env.QA_DESKTOP_TZ || 'America/New_York',
  reducedMotion: 'no-preference',
};
export const THEMES = ['light', 'dark'];
export const CONDITIONS = [MOBILE, DESKTOP].flatMap((device) => THEMES.map((theme) => ({ ...device, theme })));

export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
