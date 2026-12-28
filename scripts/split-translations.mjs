/**
 * Splits the translation files into one small file per language (data/i18n/<language>.json), so a
 * visitor downloads only the language they read instead of all seven.
 *
 * Edit data/en_translations.json and data/vth_translations.json, never data/i18n: this script runs
 * on every `npm run dev` and `npm run build` and rewrites those files when something changed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const LANGUAGES = ['en', 'hi', 'mr', 'bn', 'ta', 'te', 'kn'];

const read = (name) => JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8'));
const byText = read('en_translations.json');
const byId = read('vth_translations.json');

const only = (source, language) =>
  Object.fromEntries(Object.entries(source).flatMap(([key, value]) => (value[language] ? [[key, value[language]]] : [])));

fs.mkdirSync(path.join(DATA, 'i18n'), { recursive: true });
for (const language of LANGUAGES) {
  // vth: text by block ID. text: translation by its English text (English needs none).
  const messages = { vth: only(byId, language), text: language === 'en' ? {} : only(byText, language) };
  const file = path.join(DATA, 'i18n', `${language}.json`);
  const content = `${JSON.stringify(messages, null, 1)}\n`;
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : '';
  if (current !== content) {
    fs.writeFileSync(file, content);
    console.log(`Translations: data/i18n/${language}.json updated`);
  }
}
