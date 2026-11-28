import { describe, expect, it } from 'vitest';
import { crearDictado, motivoDelError, reconocedorDelNavegador, textoReconocido, type ReconocedorDeVoz } from './dictado';

const resultado = (t: string, isFinal: boolean) => Object.assign([{ transcript: t }], { isFinal });

class Falso implements ReconocedorDeVoz {
  static ultimo: Falso | null = null;
  lang = '';
  continuous = true;
  interimResults = false;
  maxAlternatives = 3;
  onresult: ReconocedorDeVoz['onresult'] = null;
  onerror: ReconocedorDeVoz['onerror'] = null;
  onend: ReconocedorDeVoz['onend'] = null;
  empezado = false;
  constructor() {
    Falso.ultimo = this;
  }
  start() {
    this.empezado = true;
  }
  stop() {
    this.onend?.();
  }
  abort() {
    this.onerror?.({ error: 'aborted' });
    this.onend?.();
  }
}

describe('pedir la canción hablando (dictado)', () => {
  it('sin reconocimiento de voz en el navegador no hay botón', () => {
    expect(reconocedorDelNavegador({})).toBeNull();
    expect(reconocedorDelNavegador(undefined)).toBeNull();
    expect(reconocedorDelNavegador({ webkitSpeechRecognition: Falso })).toBe(Falso);
  });

  it('junta lo definitivo y lo que aún se está oyendo', () => {
    expect(textoReconocido([resultado('quiero algo ', true), resultado(' funky', false)])).toEqual({ definitivo: 'quiero algo', provisional: 'funky' });
  });

  it('en castellano de España, una frase, y entrega el texto al terminar', () => {
    const oido: string[] = [];
    let final = '';
    const d = crearDictado(Falso, { alOir: (t) => oido.push(t), alTerminar: (t) => (final = t), alFallar: () => undefined });
    d.empezar();
    const r = Falso.ultimo!;
    expect(r.lang).toBe('es-ES');
    expect(r.continuous).toBe(false);
    expect(r.interimResults).toBe(true);
    expect(r.empezado).toBe(true);
    r.onresult?.({ resultIndex: 0, results: [resultado('una rumba', false)] });
    r.onresult?.({ resultIndex: 0, results: [resultado('una rumba para el sábado', true)] });
    d.parar();
    expect(oido).toEqual(['una rumba', 'una rumba para el sábado']);
    expect(final).toBe('una rumba para el sábado');
  });

  it('cancelar no entrega nada: ni doble envío con Enter a mitad, ni desde una pantalla cerrada', () => {
    const entregado: string[] = [];
    const d = crearDictado(Falso, { alOir: () => undefined, alTerminar: (t) => entregado.push(t), alFallar: () => undefined });
    d.empezar();
    Falso.ultimo!.onresult?.({ resultIndex: 0, results: [resultado('un funk para currar', false)] });
    d.cancelar();
    expect(entregado).toEqual([]);
  });

  it('los errores se dicen en castellano; cancelar no es un error', () => {
    expect(motivoDelError('not-allowed')).toMatch(/permiso/);
    expect(motivoDelError('no-speech')).toMatch(/No te he oído/);
    expect(motivoDelError('aborted')).toBeNull();
    const fallos: string[] = [];
    const d = crearDictado(Falso, { alOir: () => undefined, alTerminar: () => undefined, alFallar: (m) => fallos.push(m) });
    const entregado: string[] = [];
    const d2 = crearDictado(Falso, { alOir: () => undefined, alTerminar: (t) => entregado.push(t), alFallar: () => undefined });
    d.empezar();
    d.empezar(); // el segundo cancela el primero sin decir nada
    expect(fallos).toEqual([]);
    d2.empezar();
    Falso.ultimo!.onresult?.({ resultIndex: 0, results: [resultado('lo de antes', false)] });
    d2.empezar(); // empezar otra vez no entrega lo que oyó el anterior
    expect(entregado).toEqual([]);
  });
});
