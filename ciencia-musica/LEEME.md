# La ciencia de la música: lo que aura sabe de los estudios

> Víctor, 29-nov-2026: *«No solo skills: también quiero que esté dotado de miles de estudios neurocientíficos, por
> ejemplo de frecuencias que sirven para X, o cómo funciona el cerebro con la música»*.

Cada carpeta es una ficha (`FICHA.md`) sobre una pregunta que la gente hace de verdad (¿la música ayuda a dormir?, ¿los
432 Hz sirven de algo?, ¿por qué me dan escalofríos?), con lo que dicen los estudios, su nivel de evidencia y cómo se
lleva a una receta. La forma honesta de tener «miles de estudios» es apoyarse en revisiones y metaanálisis: cada una
agrupa decenas o cientos. Ninguna ficha cita un estudio que no se haya comprobado.

## Las cifras

- 29 fichas.
- 76 fuentes con DOI o PMID comprobado, más 2 normas técnicas sin DOI (NIOSH 1998 y OMS-UIT 2019), citadas como
  «Documento:».
- 28 revisiones y metaanálisis que, según lo que dice cada una, cubren en total 1.234 estudios. Se suman tal cual: una
  revisión de dolor y otra de cirugía pueden compartir ensayos, así que es un techo, no un recuento de estudios distintos.
  Solo se cuentan las revisiones que dicen su número (las que no, como la del efecto Mozart de 2010, «casi 40», no suman).

Las cifras salen del índice (`FUENTES_COMPROBADAS`, `REVISIONES_CITADAS` y `ESTUDIOS_EN_LAS_REVISIONES` en
`src/lib/bolsillo/ciencia/indice.generado.ts`), y `indice.test.ts` se cae si este texto no las dice.

## La escala de evidencia

| Nivel | Qué quiere decir | Cómo se dice |
|---|---|---|
| A | Metaanálisis o revisiones sistemáticas que coinciden | «lo miden muchos estudios» |
| B | Ensayos controlados con resultados razonables | «hay estudios que lo apoyan» |
| C | Pocos estudios, pequeños o contradictorios | «hay poco y no coincide» |
| D | Sin pruebas o refutado | «no hay pruebas» o «se ha desmentido», tal cual |

El nivel es de lo que la ficha dice que se puede decir, no del tema: el sueño es A porque la calidad del sueño percibida
mejora en una revisión Cochrane, aunque las medidas objetivas no cambien (y la ficha lo dice).

## Las fichas

| Ficha | Evidencia |
|---|---|
| `ciencia-tempo-y-activacion` · El tempo y el cuerpo | B |
| `ciencia-musica-y-sueno` · Música para dormir | A |
| `ciencia-musica-y-dolor` · Música y dolor | A |
| `ciencia-estres-y-ansiedad` · Música, estrés y nervios | A |
| `ciencia-efecto-mozart` · El «efecto Mozart» | D |
| `ciencia-musica-de-fondo-para-concentrarse` · Música de fondo para concentrarse | B |
| `ciencia-letra-y-tarea` · La letra y las tareas con palabras | A |
| `ciencia-modulacion-beta-y-atencion` · Modulación rápida y atención | C |
| `ciencia-pulsos-binaurales` · Pulsos binaurales | C |
| `ciencia-tonos-isocronicos` · Tonos isocrónicos y pulsos de volumen | C |
| `ciencia-40-hz-y-gamma` · 40 Hz y las ondas gamma | C |
| `ciencia-ruido-blanco-rosa-marron` · Ruido blanco, rosa y marrón | C |
| `ciencia-432-hz-y-solfeggio` · 432 Hz, 528 Hz y otras «frecuencias» | D |
| `ciencia-escalofrios-y-dopamina` · Escalofríos y dopamina | B |
| `ciencia-prediccion-y-placer` · Sorpresa, expectativa y placer | B |
| `ciencia-groove-y-sincopa` · Groove, o por qué dan ganas de moverse | B |
| `ciencia-correr-y-ejercicio` · Música para correr y entrenar | A |
| `ciencia-memoria-y-nostalgia` · Nostalgia y recuerdos | B |
| `ciencia-musica-y-demencia` · Música y personas con demencia | B |
| `ciencia-modo-mayor-menor-y-cultura` · Mayor, menor y lo que es cultural | B |
| `ciencia-volumen-y-oido` · Volumen y oído | A |
| `ciencia-musica-y-migrana` · Música y migraña | C |
| `ciencia-bebes-y-nanas` · Bebés y nanas | B |
| `ciencia-musica-y-tdah` · Música y TDAH | C |
| `ciencia-musica-y-depresion` · Música y depresión | B |
| `ciencia-repeticion-y-familiaridad` · Repetir, o por qué gusta y cuándo cansa | B |
| `ciencia-hora-del-dia` · La hora del día y la estación | C |
| `ciencia-musica-triste` · Por qué gusta la música triste | C |
| `ciencia-aprender-musica-e-inteligencia` · Aprender música e inteligencia | D |

## Cómo se usa

El código vive en `src/lib/bolsillo/ciencia/` y es puro (sin React): vale en el servidor y en el navegador.

```ts
import { cienciaParaElTurno } from '@/lib/bolsillo/ciencia/ciencia';

const { ids, bloque } = cienciaParaElTurno(textoDeLaPersona);
// ids: 0-2 fichas que encajan con el turno (ninguna si solo saluda).
// bloque: su título con la evidencia, lo que puede decir, lo que no dice nunca y la receta, ≤ 1.500 caracteres.
```

Está cableado en la charla: `conOficio` (`src/lib/bolsillo/charlaServidor.ts`) pega el bloque detrás del oficio, en el
último mensaje de la persona y no en el sistema (así el sistema sigue en caché), y lo elige con lo que ella escribió
(`loQueEscribio`), nunca con lo que el navegador le pega detrás. Y una línea del sistema (`SISTEMA_DE_LA_CHARLA`, en
`src/lib/bolsillo/crear/charla.ts`) dice cómo usarlo: si pregunta por frecuencias o por qué funciona algo, contestar con
lo que dice la ciencia y su nivel de evidencia, en una o dos frases y sin prometer efectos de salud, y usar la ficha para
elegir la receta.

Cómo elige (`ciencia.ts`, con sus tests en `ciencia.test.ts`):

1. Una ficha entra solo si el turno tiene al menos un disparador fuerte suyo. Los débiles (`~noche`, `~bpm`) suman pero
   solos no bastan: un saludo o un «hazla más lenta» no traen nada.
2. Como mucho dos fichas: las de más puntos (fuerte 2, débil 1); con empate, la que se nombra antes y después un orden
   fijo.
3. Si la segunda no cabe entera, entra sin su receta; si ni su «Nunca» cabe, no entra.

⚠️ **En el servidor la frase llega sin palabras de salud.** El navegador las cambia antes de mandarla
(`sinDatosDeSalud`): «migraña» llega como «desconectar», «ansiedad» también, y «TDAH» como «concentrarme». Es a propósito
(un dato de salud no sale del móvil, RGPD art. 9). Por eso, en la charla, las fichas de migraña, depresión o TDAH solo
entran si la persona usa otras palabras; en su lugar entran las de estrés, frecuencias o concentración, que dicen lo mismo
de lo que no se promete. Las fichas siguen ahí para quien las llame desde el navegador o las lea enteras
(`cuerpoDeFicha(id)` en `cuerpos.ts`).

## Cómo se escribe una ficha

1. Una carpeta `ciencia-musica/ciencia-<tema>/` con su `FICHA.md`. El `id` es igual a la carpeta y empieza por
   `ciencia-`. Es una clave: no se renombra.
2. La cabecera:

   ```markdown
   ---
   id: ciencia-ejemplo
   titulo: Nombre para personas (hasta 70 caracteres)
   evidencia: B
   etiquetas: temas, sin, tildes
   palabras: disparador, prefijo*, ~debil
   actualizado: 2026-11-29
   ---
   ```

   - `etiquetas`: 1-6 temas en minúscula y sin tildes. No disparan nada.
   - `palabras`: los disparadores, sin tildes ni guiones. `x*` = una palabra que empieza por x; sin asterisco vale
     también en plural; `~x` = débil. Hace falta al menos uno fuerte. Que no sean palabras que salen en cualquier encargo
     («letra», «bpm», «volumen» van como débiles).
3. El cuerpo: `# Título`, una tesis de dos frases y, en este orden, **`## Qué dice la ciencia`** (3-6 viñetas, con
   cifras), **`## Fuentes`**, **`## Lo que aura puede decir`**, **`## Lo que aura NO dice nunca`** y **`## Cómo se lleva a
   la receta`**.
4. Las fuentes, una por viñeta: `Autores (año). Título. Revista volumen(número):páginas. DOI: … · PMID: …`. Si es una
   revisión que dice cuántos estudios reúne, al final `[revisión: N estudios]` (es lo que se suma arriba). Una norma sin
   DOI va con `Documento:` y su identificador. Lo que no se ha podido comprobar no se pone; si hace falta nombrarlo, con
   «sin comprobar», y no cuenta.
5. **La primera viñeta** de «puede decir», de «NO dice nunca» y de «receta» es la que entra en el turno: cortas (hasta
   230 caracteres cada una, y la ficha entera en el turno hasta 630), para que dos quepan en 1.500.
6. `npm run ciencia:indice`: comprueba las reglas y regenera `src/lib/bolsillo/ciencia/indice.generado.ts`. Si falla,
   dice qué y dónde. Después, `npm run check`.

## Lo que no hay que olvidar

- **Nada inventado.** Cada fuente se comprueba abriendo su registro (PubMed, Cochrane, la revista o su DOI) antes de
  ponerla, y con ella las cifras que se citan. Si una cifra no aparece en la fuente, no va.
- **Ninguna promesa de salud** en «puede decir» ni en «receta» (lo vigila `PROMESAS_DE_SALUD` en `indice.test.ts`): se
  dice para qué está pensada, nunca qué cura. En «NO dice nunca» sí se nombra lo prohibido, para prohibirlo.
- **Sin nombres a los que imitar** en lo que entra en el turno (`pareceImitacion`), y en la receta los rasgos, no los
  autores.
- **Lo que es de una empresa se dice**: el estudio de la modulación en beta es del director científico de Brain.fm, y una
  autora de la revisión de 2008 sobre estimulación rítmica trabajaba en una empresa del sector.
- Sin emojis y sin rayas largas.

## Cómo se comprobó (29-nov-2026)

Cada fuente se buscó por su título y sus autores y se comprobó contra su registro en PubMed, Cochrane, la revista o la
página de su DOI: autores, año, revista, DOI o PMID y las cifras que se citan. Desde esta sesión no se podía abrir PubMed
ni Europe PMC directamente (la red del entorno no los deja), así que la comprobación se hizo con el buscador sobre esos
mismos registros. Cuando el buscador no confirmaba un dato (las iniciales de un autor, un volumen, un DOI), se quitó: por
eso algunas fuentes van con «et al.» o sin páginas.

Se descartaron, por no poder confirmar su DOI o PMID o por datos que no casaban entre fuentes:

- Salamé y Baddeley (1989), sobre música vocal y memoria a corto plazo: existe, pero no se pudo confirmar su DOI.
- Schwarz y Taylor (2005), sobre respuestas a pulsos binaurales y monoaurales: sin DOI ni PMID confirmados.
- Calamassi y Pomponi (2019), el piloto de 432 frente a 440 Hz: sin DOI ni PMID confirmados y con tamaños de muestra
  distintos según quién lo cite.
- Karageorghis y Jones (2014), sobre el tempo preferido en cinta y bicicleta: solo citado de segunda mano.
- Una tesis de máster con una revisión de 13 trabajos sobre 432 Hz y un metaanálisis de un repositorio universitario sobre
  musicoterapia y migraña: no están publicados con revisión por pares.
- La cifra de «7 veces más concentración» de Endel (un estudio no publicado, ya descartado en el dossier del equipo).

Y dos cifras se quitaron aunque la fuente sí está: el número de estudios de la revisión de música de fondo de 2011 y el de
la revisión de 2022 sobre escucha peligrosa, porque no se pudieron leer en la fuente.
