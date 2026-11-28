# El pack «musica»: el oficio de aura Music

> Víctor, 28-nov-2026: *«que tenga un montón de skills de generación musical: sobre arreglos, sobre teoría
> musical, sobre estilos concretos, sobre creatividad»* · *«me he hecho un funk y de funk no tiene nada»* ·
> *«suenan súper IA»*.

Cada carpeta es una skill en el formato SKILL.md de aura Studio (`aura-project-2/skills-de-aura/COMO-SE-ESCRIBE.md`):
la misma cabecera, el mismo cuerpo, y lo de aura en `metadata:`. Así, el día que se suban al Cerebro de aura Studio
o al pack de aura-project-2 (plan, §4.c), entran tal cual.

Las lee un modelo que habla con alguien que **no sabe música** y que escribe un encargo **en inglés** para Lyria
(o para el motor que toque). Por eso son cortas, con decisiones y no adjetivos, y con los términos en inglés que
van al encargo.

## Cómo se usa

El código vive en `src/lib/bolsillo/oficio/` y es puro (sin React): vale en el servidor y en el navegador.

```ts
import { oficioParaElTurno } from '@/lib/bolsillo/oficio/oficio';

const { ids, bloque } = oficioParaElTurno(textoDeLaPersona, { estilo, conVoz, quiere });
// ids: 1-3 skills que encajan con el turno (o ninguna si solo saluda).
// bloque: lo esencial de cada una, ≤ 2.500 caracteres, listo para la charla.
```

El bloque va en la parte del turno, no en el texto fijo del sistema (así no rompe la caché del prompt): por ejemplo
pegado al último mensaje de la persona junto a «Lo que ya sabes», que es lo que hace `mensajesParaElModelo`
(`src/lib/bolsillo/crear/charla.ts`). **Todavía no está cableado**: lo conecta quien toca la charla.

Cómo elige (`oficio.ts`, con sus tests en `oficio.test.ts`):

1. Un saludo o una charla sin encargo no trae nada.
2. Como mucho **un estilo**: el género que se nombra primero manda, y un disparador débil («chill») solo elige
   estilo si no se nombra otro género. Si el turno no nombra ninguno, vale el estilo que ya lleva la receta.
3. Con encargo, **`musica-que-no-suene-a-ia`** casi siempre, salvo en un paisaje (dormir, concentrarse): ahí lo
   que tiene que pasar es que nada cambie.
4. Un encargo vago («Créame una canción») trae `musica-preguntar-sin-formulario`.
5. El resto, por cuántos disparadores tiene en el turno; con empate, por un orden fijo. Tres como mucho.

`cuerpoDeSkill(id)` (`cuerpos.ts`) da el cuerpo entero si algún día hace falta leer una completa.

## Cómo se añade una skill

1. Una carpeta `skills-musica/musica-<lo-que-hace>/` con su `SKILL.md`. El `name` es igual a la carpeta y empieza
   por `musica-`; los estilos, por `musica-estilo-`.
2. La cabecera:

   ```markdown
   ---
   name: musica-estilo-ejemplo
   description: "Cuando pidan …: lo que consigue, en una o dos frases (≤ 300 caracteres)."
   metadata:
     nombre: Nombre para personas
     pack: musica
     etiquetas: dos, a, seis, palabras, sueltas
     palabras: disparador, otro disparador, prefijo*, ~debil
     borrador: revisar con Víctor
     fuente: https://github.com/<owner>/<repo>/tree/main/<ruta de la skill original>
     licencia: MIT
   ---
   ```

   - `etiquetas`: 2-6 palabras en minúscula y sin tildes. Disparan la skill.
   - `palabras` (propio de aura Music, aura Studio lo ignora): más disparadores, sin tildes ni guiones (un guion se
     escribe como espacio: «lo fi»). `x*` = una palabra que empieza por x; una palabra sin asterisco vale también en
     plural; `~x` = débil (en un estilo, solo elige si no se nombra otro género).
   - `borrador`: obligatorio en los estilos hasta que Víctor los dé por buenos.
   - `fuente` y `licencia`: solo si sale de una skill pública con licencia **MIT, Apache-2.0 o CC-BY-4.0**
     comprobada en su `LICENSE`. Su texto va en `licencias/<owner>__<repo>.txt`. Se adapta, no se copia.
3. El cuerpo: `# Título`, una tesis de dos frases con su porqué, **`## Lo esencial`** (las viñetas que entran en
   el turno: ≤ 760 caracteres, porque tres tienen que caber en 2.500), los pasos, un prompt de ejemplo en inglés,
   cómo se comprueba, y al final `## Trampas` y `## Descartado`, en ese orden y con al menos una viñeta cada una.
   De 300 a 1.000 palabras. Sin emojis, sin nombres de artistas ni canciones reales, sin promesas de salud.
4. `npm run skills:indice`: comprueba las reglas y regenera `src/lib/bolsillo/oficio/indice.generado.ts` y
   `TERCEROS.md`. Si falla, dice qué y dónde.
5. `npm run check`. `indice.test.ts` se cae si el índice no está al día con las carpetas.

## Lo que no hay que olvidar

- **Ningún nombre de artista, grupo ni canción en lo esencial** (lo vigila `pareceImitacion` en el test): lo esencial
  va al modelo de la charla y de ahí podría pasar al encargo.
- **Ninguna promesa de salud** (lo vigila `PROMESAS_DE_SALUD`): se dice para qué está pensada, nunca qué cura.
- **Los datos de los motores, solo comprobados** (`musica-motores`): la guía de Google para Lyria, la ficha de cada
  modelo en fal y lo que manda de verdad aura Studio (`aura-project-2/api/fal.ts`, op `music`). Lo que circula sin
  probar no entra.
- Las skills de estilos suyas (si aparecen, plan §3.a) entran tal cual en su formato y, si son de estilo, mandan
  sobre las de la casa: se les pone `pack: musica` y se regenera.
