import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const KEY = 'minecarte.appearance.v1';
const root = document.documentElement;
const field = (key) => document.querySelector(`[data-appearance="${key}"]`);
const saved = () => JSON.parse(localStorage.getItem(KEY));

async function load() {
  vi.resetModules();
  await import('../js/appearance.js');
}

const theme = () => document.querySelector('[data-appearance="theme"]:checked').value;
const dialog = () => document.getElementById('appearance-dialog');

function choose(key, value) {
  const el = key === 'theme' ? document.querySelector(`[data-appearance="theme"][value="${value}"]`) : field(key);
  el.checked = key === 'theme' ? true : value;
  el.dispatchEvent(new Event('change'));
}

beforeEach(() => {
  localStorage.clear();
  for (const name of root.getAttributeNames()) root.removeAttribute(name);
  document.body.innerHTML = `
    <button data-appearance-open></button>
    <dialog id="appearance-dialog">
      <p></p>
      <button data-appearance-close></button>
      <input type="radio" name="theme" value="auto" data-appearance="theme">
      <input type="radio" name="theme" value="light" data-appearance="theme">
      <input type="radio" name="theme" value="dark" data-appearance="theme">
      <input type="checkbox" data-appearance="largeText">
      <input type="checkbox" data-appearance="highContrast">
      <input type="checkbox" data-appearance="reduceMotion">
    </dialog>`;
  // jsdom n'implémente pas l'ouverture des boîtes de dialogue.
  HTMLDialogElement.prototype.showModal = vi.fn();
  HTMLDialogElement.prototype.close = vi.fn();
});

afterEach(() => vi.restoreAllMocks());

describe('apparence', () => {
  test('le bouton ouvre la fenêtre ; la croix et le fond la ferment, pas un clic dedans', async () => {
    await load();
    document.querySelector('[data-appearance-open]').click();
    expect(dialog().showModal).toHaveBeenCalledTimes(1);
    dialog().querySelector('p').click();
    expect(dialog().close).not.toHaveBeenCalled();
    document.querySelector('[data-appearance-close]').click();
    dialog().click();
    expect(dialog().close).toHaveBeenCalledTimes(2);
  });

  test('par défaut : thème du système et aucun réglage', async () => {
    await load();
    expect(theme()).toBe('auto');
    expect(field('largeText').checked).toBe(false);
    expect(root.getAttributeNames()).toEqual([]);
  });

  test.each(['illisible', 'null', '{"theme":"rose","largeText":"oui"}'])('ignore un contenu invalide : %s', async (raw) => {
    localStorage.setItem(KEY, raw);
    await load();
    expect(theme()).toBe('auto');
    expect(root.getAttributeNames()).toEqual([]);
  });

  test.each(['light', 'dark'])('relit le thème %s et les réglages', async (choice) => {
    localStorage.setItem(KEY, JSON.stringify({ theme: choice, largeText: true, highContrast: true, reduceMotion: true }));
    await load();
    expect(root.getAttribute('data-theme')).toBe(choice);
    expect(theme()).toBe(choice);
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
  expect([...page.querySelectorAll('#appearance-dialog [data-appearance]')].map((el) => el.getAttribute('data-appearance')))
    .toEqual(['theme', 'theme', 'theme', 'largeText', 'highContrast', 'reduceMotion']);
  expect(page.querySelector('.topbar [data-appearance-open]').getAttribute('aria-label')).toBe('Apparence et accessibilité');
  const link = page.querySelector('a.monogram');
  expect(link.getAttribute('href')).toBe('https://www.douzeensemble.fr/');
  expect(link.querySelector('img').getAttribute('alt')).toBe('Site douzeEnsemble');
});
