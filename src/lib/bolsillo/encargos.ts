/**
 * Los ENCARGOS de música, en el SERVIDOR de aura Music: la respuesta de aura
 * Studio a «hazme esta canción» se guarda en la cuenta de quien la pide, para
 * poder recogerla aunque el móvil cortara la espera.
 *
 * Por qué (29-nov-2026): Lyria por Google contesta con el audio en la MISMA
 * petición, y tarda uno o dos minutos. Si en ese rato bloqueas el móvil,
 * cambias de app o se va la red, el navegador corta la espera; aura Studio
 * termina la canción y la cobra, pero la app nunca se enteraba de dónde estaba
 * y la daba por «No salió». Una canción pagada y perdida (regla 5).
 *
 * Ahora el puente, que sigue esperando en el servidor aunque el móvil se haya
 * ido, apunta la respuesta en `users/{uid}/musicaEncargos/{encargo}` con la
 * MISMA sesión de quien pide (el token de Firebase): Firestore comprueba que el
 * documento es suyo con sus reglas (el comodín del dueño). Aquí no hay ninguna
 * clave. El móvil pregunta por ese encargo hasta que aparece.
 */

/** Un encargo lo nombra el móvil: `enc_` y el id de la versión. */
export function encargoValido(v: unknown): string | null {
  return typeof v === 'string' && /^enc_[\w-]{6,80}$/.test(v) ? v : null;
}

/** El uid del token (sin comprobar: lo comprueba Firestore, y con otro uid la escritura se rechaza). */
export function uidDelToken(token: string): string | null {
  const partes = token.split('.');
  if (partes.length !== 3) return null;
  try {
    const carga = JSON.parse(Buffer.from(partes[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')) as {
      user_id?: unknown;
      sub?: unknown;
    };
    const uid = typeof carga.user_id === 'string' ? carga.user_id : typeof carga.sub === 'string' ? carga.sub : '';
    return /^[\w-]{6,128}$/.test(uid) ? uid : null;
  } catch {
    return null;
  }
}

function proyecto(): string | null {
  const p = process.env.FIREBASE_PROJECT_ID?.trim() || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  return p && /^[a-z0-9-]{4,40}$/.test(p) ? p : null;
}

function rutaDelEncargo(uid: string, encargo: string): string | null {
  const p = proyecto();
  if (!p) return null;
  return `https://firestore.googleapis.com/v1/projects/${p}/databases/(default)/documents/users/${uid}/musicaEncargos/${encargo}`;
}

/** Lo que cabe del cuerpo de aura Studio (un enlace, la letra y poco más). */
const TOPE_CUERPO = 60_000;

export interface Apunte {
  token: string;
  encargo: string;
  status: number;
  cuerpo: string;
  pedir?: typeof fetch;
}

/** Apunta la respuesta de aura Studio. Nunca lanza: si no se puede, la app sigue como antes. */
export async function apuntarEncargo(a: Apunte): Promise<boolean> {
  const uid = uidDelToken(a.token);
  const ruta = uid ? rutaDelEncargo(uid, a.encargo) : null;
  if (!ruta) return false;
  const pedir = a.pedir ?? fetch;
  try {
    const r = await pedir(ruta, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${a.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          status: { integerValue: String(a.status) },
          cuerpo: { stringValue: a.cuerpo.slice(0, TOPE_CUERPO) },
          en: { integerValue: String(Date.now()) },
        },
      }),
      cache: 'no-store',
    });
    if (!r.ok) console.warn(`[encargo] no se pudo apuntar: ${r.status}`);
    return r.ok;
  } catch {
    console.warn('[encargo] no se pudo apuntar: sin red con Firestore');
    return false;
  }
}

export type Lectura =
  | { encontrado: false }
  | { encontrado: true; status: number; datos: Record<string, unknown> };

/** Lo que aura Studio contestó a ese encargo, si ya contestó. */
export async function leerEncargo(token: string, encargo: string, pedir: typeof fetch = fetch): Promise<Lectura | null> {
  const uid = uidDelToken(token);
  const ruta = uid ? rutaDelEncargo(uid, encargo) : null;
  if (!ruta) return null;
  try {
    const r = await pedir(ruta, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (r.status === 404) return { encontrado: false };
    if (!r.ok) return null;
    const doc = (await r.json()) as { fields?: { status?: { integerValue?: string }; cuerpo?: { stringValue?: string } } };
    const status = Number(doc.fields?.status?.integerValue);
    let datos: Record<string, unknown> = {};
    try {
      const d = JSON.parse(doc.fields?.cuerpo?.stringValue ?? '{}') as unknown;
      if (d && typeof d === 'object') datos = d as Record<string, unknown>;
    } catch {
      /* un cuerpo que no es JSON: se queda vacío y se lee como «sin nada que escuchar» */
    }
    return Number.isFinite(status) ? { encontrado: true, status, datos } : { encontrado: false };
  } catch {
    return null;
  }
}
