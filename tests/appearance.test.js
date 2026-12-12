import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const KEY = 'minecarte.appearance.v1';
const root = document.documentElement;
const field = (key) => document.querySelector(`[data-appearance="${key}"]`);
const saved = () => JSON.parse(localStorage.getItem(KEY));

async function load() {
  vi.resetModules();
  await import('../js/appearance.js');
}

function choose(key, value) {
  const el = field(key);
  if (el.type === 'checkbox') el.checked = value;
  else el.value = value;
  el.dispatchEvent(new Event('change'));
}

beforeEach(() => {
  localStorage.clear();
  for (const name of root.getAttributeNames()) root.removeAttribute(name);
  document.body.innerHTML = `
    <select data-appearance="theme"><option value="auto"></option><option value="light"></option><option value="dark"></option></select>
    <input type="checkbox" data-appearance="largeText">
    <input type="checkbox" data-appearance="highContrast">
    <input type="checkbox" data-appearance="reduceMotion">`;
});

afterEach(() => vi.restoreAllMocks());

describe('apparence', () => {
  test('par défaut : thème du système et aucun réglage', async () => {
    await load();
    expect(field('theme').value).toBe('auto');
    expect(field('largeText').checked).toBe(false);
    expect(root.getAttributeNames()).toEqual([]);
  });

  test.each(['illisible', 'null', '{"theme":"rose","largeText":"oui"}'])('ignore un contenu invalide : %s', async (raw) => {
    localStorage.setItem(KEY, raw);
    await load();
    expect(field('theme').value).toBe('auto');
    expect(root.getAttributeNames()).toEqual([]);
  });

  test.each(['light', 'dark'])('relit le thème %s et les réglages', async (theme) => {
    localStorage.setItem(KEY, JSON.stringify({ theme, largeText: true, highContrast: true, reduceMotion: true }));
    await load();
    expect(root.getAttribute('data-theme')).toBe(theme);
    expect(field('theme').value).toBe(theme);
    for (const key of ['largeText', 'highContrast', 'reduceMotion']) expect(field(key).checked).toBe(true);
    expect(root.hasAttribute('data-large-text')).toBe(true);
    expect(root.hasAttribute('data-high-contrast')).toBe(true);
    expect(root.hasAttribute('data-reduce-motion')).toBe(true);
  });

  test('applique et enregistre chaque choix, puis revient à Auto', async () => {
    await load();
    choose('theme', 'dark');
    choose('highContrast', true);
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(root.hasAttribute('data-high-contrast')).toBe(true);
    expect(root.hasAttribute('data-large-text')).toBe(false);
    expect(saved()).toEqual({ theme: 'dark', largeText: false, highContrast: true, reduceMotion: false });
    choose('theme', 'auto');
    choose('highContrast', false);
    expect(root.getAttributeNames()).toEqual([]);
    expect(saved().theme).toBe('auto');
  });

  test('fonctionne quand le stockage est refusé', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('refusé'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('refusé'); });
    await load();
    choose('largeText', true);
    expect(root.hasAttribute('data-large-text')).toBe(true);
  });
});

test('la page offre ces réglages et le monogramme', async () => {
  const { readFileSync } = await import('node:fs');
  const page = new DOMParser().parseFromString(readFileSync('index.html', 'utf8'), 'text/html');
  expect([...page.querySelectorAll('#settings-dialog [data-appearance]')].map((el) => el.getAttribute('data-appearance')))
    .toEqual(['theme', 'largeText', 'highContrast', 'reduceMotion']);
  const link = page.querySelector('a.monogram');
  expect(link.getAttribute('href')).toBe('https://www.douzeensemble.fr/');
  expect(link.querySelector('img').getAttribute('alt')).toBe('Site douzeEnsemble');
});
