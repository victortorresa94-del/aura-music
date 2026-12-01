import { describe, expect, it } from 'vitest';
import {
  PIDE_SESION,
  SESION_DEL_PANEL,
  claveDeSesion,
  leerSesion,
  origenDelPanel,
  recibirSesionDelPanel,
  usuarioPersistido,
} from './sesionDelPanel';

const SESION = {
  tipo: SESION_DEL_PANEL,
  uid: 'AbCdEf1234567890',
  idToken: 'a.b.c',
  refreshToken: 'r'.repeat(40),
  caduca: 2_000_000_000,
};

function ventanaFalsa(opciones: { enMarco?: boolean; guardado?: string } = {}) {
  const almacen = new Map<string, string>();
  if (opciones.guardado) almacen.set(claveDeSesion('KEY'), opciones.guardado);
  const oyentes = new Set<(e: { origin: string; source: unknown; data: unknown }) => void>();
  const enviados: { m: unknown; origen: string }[] = [];
  const parent = { postMessage: (m: unknown, origen: string) => enviados.push({ m, origen }) };
  const yo = {};
  const v = {
    self: yo,
    top: opciones.enMarco === false ? yo : {},
    parent,
    addEventListener: (_t: 'message', fn: (e: { origin: string; source: unknown; data: unknown }) => void) => oyentes.add(fn),
    removeEventListener: (_t: 'message', fn: (e: { origin: string; source: unknown; data: unknown }) => void) => oyentes.delete(fn),
    setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms) as unknown as number,
    clearTimeout: (id: number) => clearTimeout(id),
    localStorage: { getItem: (k: string) => almacen.get(k) ?? null, setItem: (k: string, val: string) => void almacen.set(k, val) },
  };
  const llega = (origin: string, data: unknown, source: unknown = parent) => oyentes.forEach((fn) => fn({ origin, source, data }));
  return { v, almacen, enviados, llega, oyentes };
}

describe('origenDelPanel', () => {
  it('acepta aura PC en el PC, por Tailscale y aura Nube', () => {
    expect(origenDelPanel('http://127.0.0.1:8790')).toBe(true);
    expect(origenDelPanel('http://localhost:8790')).toBe(true);
    expect(origenDelPanel('https://mipc.tail1234.ts.net')).toBe(true);
    expect(origenDelPanel('https://distinguished-nurturing-production-12a2.up.railway.app')).toBe(true);
  });
  it('rechaza cualquier otro sitio', () => {
    expect(origenDelPanel('https://malo.com')).toBe(false);
    expect(origenDelPanel('http://mipc.tail1234.ts.net')).toBe(false);
    expect(origenDelPanel('https://ts.net.malo.com')).toBe(false);
    expect(origenDelPanel('https://a.b.c.ts.net')).toBe(false);
    expect(origenDelPanel('http://localhost:3000')).toBe(false);
    expect(origenDelPanel('null')).toBe(false);
  });
});

describe('leerSesion', () => {
  it('lee una sesión entera y tira lo demás', () => {
    expect(leerSesion(SESION)?.uid).toBe(SESION.uid);
    expect(leerSesion({ ...SESION, tipo: 'otro' })).toBeNull();
    expect(leerSesion({ ...SESION, idToken: 'nojwt' })).toBeNull();
    expect(leerSesion({ ...SESION, uid: '../x' })).toBeNull();
    expect(leerSesion(null)).toBeNull();
  });
  it('se guarda como la guarda Firebase', () => {
    const u = usuarioPersistido(leerSesion(SESION)!, 'KEY');
    expect(u.stsTokenManager).toEqual({ refreshToken: SESION.refreshToken, accessToken: 'a.b.c', expirationTime: 2_000_000_000_000 });
    expect(u.appName).toBe('aura-music');
  });
});

describe('recibirSesionDelPanel', () => {
  it('fuera de un marco no pide nada', async () => {
    const f = ventanaFalsa({ enMarco: false });
    expect(await recibirSesionDelPanel('KEY', f.v)).toBe(false);
    expect(f.enviados).toHaveLength(0);
  });
  it('con sesión ya guardada no pide nada', async () => {
    const f = ventanaFalsa({ guardado: '{}' });
    expect(await recibirSesionDelPanel('KEY', f.v)).toBe(false);
    expect(f.enviados).toHaveLength(0);
  });
  it('pide la sesión al panel y la guarda', async () => {
    const f = ventanaFalsa();
    const p = recibirSesionDelPanel('KEY', f.v);
    expect(f.enviados[0].m).toEqual({ tipo: PIDE_SESION });
    f.llega('https://malo.com', SESION);
    f.llega('http://127.0.0.1:8790', SESION, {});
    expect(f.almacen.size).toBe(0);
    f.llega('http://127.0.0.1:8790', SESION);
    expect(await p).toBe(true);
    expect(JSON.parse(f.almacen.get(claveDeSesion('KEY'))!).uid).toBe(SESION.uid);
    expect(f.oyentes.size).toBe(0);
  });
  it('sin respuesta arranca sin ella', async () => {
    const f = ventanaFalsa();
    expect(await recibirSesionDelPanel('KEY', f.v, 20)).toBe(false);
    expect(f.oyentes.size).toBe(0);
  });
});
