// Leaflet (UMD) exécuté comme par une balise <script> : il définit window.L.
// (Un import passerait par Vite, qui cherche une source map absente du paquet.)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInThisContext } from 'node:vm';

export function loadLeaflet() {
  // Depuis jsdom 31.2, window.WebKitCSSMatrix existe : Leaflet croirait alors à un
  // navigateur capable de 3D CSS, activerait les fondus et fermerait les popups après
  // 200 ms. On garde le comportement sans animation, synchrone, que les tests attendent.
  window.L_DISABLE_3D = true;
  if (!window.L) runInThisContext(readFileSync(join(import.meta.dirname, '../../vendor/leaflet/leaflet.js'), 'utf8'));
}
