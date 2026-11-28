import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { OBJETOS, fotoDeOcasion, objetoDeMomento, objetoDeOcasion } from './marca';
import { OCASIONES } from '@/lib/bolsillo/crear/conversacion';
import { MOMENTOS } from '@/lib/bolsillo/tipos';

describe('la marca de aura en bolsillo', () => {
  it('cada objeto 3D tiene su fichero', () => {
    for (const o of OBJETOS) expect(existsSync(join(process.cwd(), 'public/ilustraciones/music', `${o}.webp`)), o).toBe(true);
  });

  it('cada ocasión y cada momento tienen un objeto que existe, y las ocasiones no se repiten', () => {
    const deOcasiones = OCASIONES.map((o) => objetoDeOcasion(o.id));
    for (const o of deOcasiones) expect(OBJETOS).toContain(o);
    expect(new Set(deOcasiones).size).toBe(deOcasiones.length);
    for (const m of MOMENTOS) expect(OBJETOS).toContain(objetoDeMomento(m));
  });

  it('la barra lleva objeto y nombre, y sus objetos no salen en las ocasiones', () => {
    const app = readFileSync(join(process.cwd(), 'src/components/bolsillo/BolsilloApp.tsx'), 'utf8');
    const barra = [...app.matchAll(/objeto: '([a-z-]+)'/g)].map((m) => m[1]);
    expect(barra).toEqual(['auriculares', 'mesa-de-mezclas', 'vinilo']);
    for (const o of OCASIONES) expect(barra).not.toContain(objetoDeOcasion(o.id));
  });

  it('lo desplegado no crea canciones de prueba: el motor falso solo en next dev o si se pide', () => {
    const motores = readFileSync(join(process.cwd(), 'src/lib/bolsillo/motor/motores.ts'), 'utf8');
    expect(motores).toMatch(/return !e\.nube && e\.entorno === 'development';/);
  });

  it('cada ocasión de Crear tiene su foto, y la foto existe', () => {
    for (const o of OCASIONES) {
      const foto = fotoDeOcasion(o.id);
      expect(foto, o.id).toBe(`/ilustraciones/music/ocasiones/${o.id}.webp`);
      expect(existsSync(join(process.cwd(), 'public', foto!)), o.id).toBe(true);
    }
  });

  it('una foto que está en la carpeta de ocasiones está también en el mapa (si no, nunca se vería)', () => {
    const carpeta = join(process.cwd(), 'public/ilustraciones/music/ocasiones');
    for (const f of readdirSync(carpeta).filter((x) => x.endsWith('.webp'))) {
      const id = f.replace(/\.webp$/, '');
      expect(fotoDeOcasion(id), f).toBe(`/ilustraciones/music/ocasiones/${f}`);
    }
  });

  it('sin foto, null: la tarjeta enseña su objeto 3D y no pide una imagen que no existe', () => {
    expect(fotoDeOcasion('no-existe')).toBeNull();
    expect(fotoDeOcasion('constructor')).toBeNull();
    expect(fotoDeOcasion('')).toBeNull();
  });
});
