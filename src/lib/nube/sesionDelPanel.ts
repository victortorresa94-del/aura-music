/**
 * La sesión que trae el panel de aura (aura PC y aura Nube).
 *
 * El panel enseña aura Music dentro de un marco. Ahí dentro entrar con Google
 * suele fallar (la ventana emergente y el almacenamiento de un marco de otro
 * sitio están recortados, sobre todo en el iPhone), así que el panel, que ya
 * tiene la sesión de aura, la pasa por `postMessage`:
 *
 *   marco → panel   { tipo: 'aura-music:pide-sesion' }
 *   panel → marco   { tipo: 'aura-panel:sesion', uid, idToken, refreshToken, caduca }
 *
 * Solo se acepta de un panel conocido (`origenDelPanel`) y solo cuando la
 * página va dentro de un marco. Se guarda como la guarda Firebase en
 * localStorage, antes de montar la cuenta: Firebase la recoge al arrancar y la
 * pasa a IndexedDB. Si ya había una sesión en IndexedDB, manda esa.
 */

export const PIDE_SESION = 'aura-music:pide-sesion';
export const SESION_DEL_PANEL = 'aura-panel:sesion';

/** Lo que se espera al panel antes de arrancar sin él. */
export const ESPERA_PANEL_MS = 2500;

/** Los paneles que pueden pasar la sesión: aura PC en el propio PC, por Tailscale y aura Nube. */
const PANELES_FIJOS = new Set([
  'http://127.0.0.1:8790',
  'http://localhost:8790',
  'https://distinguished-nurturing-production-12a2.up.railway.app',
]);

export function origenDelPanel(origen: string): boolean {
  if (PANELES_FIJOS.has(origen)) return true;
  let url: URL;
  try {
    url = new URL(origen);
  } catch {
    return false;
  }
  // aura PC por Tailscale: https://<pc>.<tailnet>.ts.net (lo publica `tailscale serve`).
  return url.protocol === 'https:' && /^[a-z0-9-]+\.[a-z0-9-]+\.ts\.net$/i.test(url.hostname) && !url.port;
}

export interface SesionDelPanel {
  uid: string;
  idToken: string;
  refreshToken: string;
  /** Segundos desde 1970 en que caduca el idToken. */
  caduca: number;
}

/** Lee el mensaje del panel; null si no es una sesión entera. */
export function leerSesion(datos: unknown): SesionDelPanel | null {
  if (!datos || typeof datos !== 'object') return null;
  const d = datos as Record<string, unknown>;
  if (d.tipo !== SESION_DEL_PANEL) return null;
  const { uid, idToken, refreshToken, caduca } = d;
  if (typeof uid !== 'string' || !/^[A-Za-z0-9]{10,128}$/.test(uid)) return null;
  if (typeof idToken !== 'string' || idToken.split('.').length !== 3) return null;
  if (typeof refreshToken !== 'string' || refreshToken.length < 20) return null;
  if (typeof caduca !== 'number' || !Number.isFinite(caduca)) return null;
  return { uid, idToken, refreshToken, caduca };
}

/** La clave con la que Firebase guarda la sesión de la app `aura-music`. */
export function claveDeSesion(apiKey: string, app = 'aura-music'): string {
  return `firebase:authUser:${apiKey}:${app}`;
}

/** El usuario como lo guarda Firebase Auth (mismo formato que usa el panel con aura Main). */
export function usuarioPersistido(s: SesionDelPanel, apiKey: string, app = 'aura-music') {
  return {
    uid: s.uid,
    emailVerified: true,
    isAnonymous: false,
    providerData: [],
    stsTokenManager: { refreshToken: s.refreshToken, accessToken: s.idToken, expirationTime: s.caduca * 1000 },
    createdAt: String(Date.now()),
    lastLoginAt: String(Date.now()),
    apiKey,
    appName: app,
  };
}

interface Ventana {
  self: unknown;
  top: unknown;
  parent: { postMessage(m: unknown, origen: string): void };
  addEventListener(t: 'message', fn: (e: { origin: string; source: unknown; data: unknown }) => void): void;
  removeEventListener(t: 'message', fn: (e: { origin: string; source: unknown; data: unknown }) => void): void;
  setTimeout(fn: () => void, ms: number): number;
  clearTimeout(id: number): void;
  localStorage: { getItem(k: string): string | null; setItem(k: string, v: string): void };
}

/**
 * Si la página va dentro del panel, le pide la sesión y la deja guardada.
 * Devuelve true si la guardó. Nunca lanza: sin panel se arranca como siempre.
 */
export function recibirSesionDelPanel(apiKey: string, w?: Ventana, esperaMs = ESPERA_PANEL_MS): Promise<boolean> {
  const v = w ?? (typeof window === 'undefined' ? undefined : (window as unknown as Ventana));
  if (!v || v.self === v.top) return Promise.resolve(false);
  const clave = claveDeSesion(apiKey);
  try {
    if (v.localStorage.getItem(clave)) return Promise.resolve(false);
  } catch {
    return Promise.resolve(false);
  }
  return new Promise((resolver) => {
    let hecho = false;
    const acabar = (ok: boolean) => {
      if (hecho) return;
      hecho = true;
      v.removeEventListener('message', alMensaje);
      v.clearTimeout(reloj);
      resolver(ok);
    };
    const alMensaje = (e: { origin: string; source: unknown; data: unknown }) => {
      if (e.source !== v.parent || !origenDelPanel(e.origin)) return;
      const s = leerSesion(e.data);
      if (!s) return;
      try {
        v.localStorage.setItem(clave, JSON.stringify(usuarioPersistido(s, apiKey)));
        acabar(true);
      } catch {
        acabar(false);
      }
    };
    v.addEventListener('message', alMensaje);
    const reloj = v.setTimeout(() => acabar(false), esperaMs);
    try {
      // '*': aún no se sabe qué panel es; el mensaje no lleva nada, solo pide.
      v.parent.postMessage({ tipo: PIDE_SESION }, '*');
    } catch {
      acabar(false);
    }
  });
}
