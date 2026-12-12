/*
 * Apparence : thème Auto / Clair / Sombre et trois réglages d'accessibilité,
 * gardés dans ce navigateur et reflétés par des attributs sur <html>, que lit
 * style.css. Les cases sont dans la fenêtre Réglages (attribut
 * data-appearance).
 */
(function () {
  'use strict';

  const KEY = 'minecarte.appearance.v1';
  const FLAGS = { largeText: 'data-large-text', highContrast: 'data-high-contrast', reduceMotion: 'data-reduce-motion' };

  function read() {
    let saved = null;
    try {
      saved = JSON.parse(/** @type {string} */ (localStorage.getItem(KEY)));
    } catch {
      // Contenu illisible ou stockage refusé : réglages par défaut.
    }
    const value = { theme: saved?.theme === 'light' || saved?.theme === 'dark' ? saved.theme : 'auto' };
    for (const key of Object.keys(FLAGS)) value[key] = saved?.[key] === true;
    return value;
  }

  function apply(value) {
    const root = document.documentElement;
    // « Auto » : aucun attribut, la préférence du système décide.
    if (value.theme === 'auto') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', value.theme);
    for (const [key, attribute] of Object.entries(FLAGS)) root.toggleAttribute(attribute, value[key]);
  }

  const value = read();
  apply(value);

  for (const control of document.querySelectorAll('[data-appearance]')) {
    // Case à cocher ou liste déroulante : la propriété lue diffère.
    const field = /** @type {any} */ (control);
    const key = field.getAttribute('data-appearance');
    const property = field.type === 'checkbox' ? 'checked' : 'value';
    field[property] = value[key];
    field.addEventListener('change', () => {
      value[key] = field[property];
      apply(value);
      try {
        localStorage.setItem(KEY, JSON.stringify(value));
      } catch {
        // Stockage refusé : le réglage vaut pour la visite.
      }
    });
  }
})();
