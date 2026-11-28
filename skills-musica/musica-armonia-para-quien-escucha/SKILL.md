---
name: musica-armonia-para-quien-escucha
description: "Cuando la persona hable de tonalidad, acordes o modo, pida que no sea «el típico bucle», o el ánimo dependa de la armonía (nostalgia, luz, misterio): progresiones por emoción y cómo pedir un puente que salga del bucle."
metadata:
  nombre: Armonía para quien escucha
  pack: musica
  etiquetas: armonia, acordes, tonalidad, progresion, modo
  palabras: acorde*, armoni*, progresion*, en menor, en mayor, modo menor, modo mayor, menor, dorico, frigio, mixolidio, lidio, cadencia, bucle
  fuente: https://github.com/jtydhr88/music-composition-skills/tree/main/plugins/music-composition/skills/mc-progressions
  licencia: MIT
---

# Armonía para quien escucha

Quien escucha no habla de acordes, pero los oye: la diferencia entre «alegre», «nostálgica» y «misteriosa» suele estar en la armonía. Y los modelos tienen una progresión por defecto, la más gastada del pop (I–V–vi–IV y sus vueltas), que es parte de lo que hace que todo suene igual. La fuente lo resume bien: lo que más diferencia no es qué acordes, sino cuándo cambian.

## Lo esencial

- Por defecto los modelos caen en I–V–vi–IV y sus vueltas. Para que tenga carácter, pide otro color o que los acordes cambien en otro momento (a mitad de compás, o dos compases el mismo): es lo que el modelo controla peor y más se nota.
- Por emoción: luminosa y firme, I–IV–V; cálida, con séptimas; melancolía dulce, menor con un acorde mayor que entra (dórico); nostalgia, el IV que se vuelve menor; misterio o aire del sur, la cadencia andaluza.
- Un puente que empieza en un acorde aún no usado saca del bucle.
- Al modelo, palabras de oído: «minor key with a bittersweet major lift in the chorus», «jazzy seventh chords», «Andalusian cadence», mejor que una lista de acordes.
- A la persona, nunca grados: «más luminosa».

## Progresiones por emoción

| Lo que quiere sentir | Qué pasa en la armonía | Cómo se escribe en inglés |
|---|---|---|
| Luminosa, con fuerza | Acordes mayores básicos que vuelven a casa | «bright major key, strong resolving chords» |
| Cálida, cercana | Mayor con séptimas y novenas | «warm major seventh chords» |
| Melancolía dulce | Menor, con un acorde mayor que asoma | «minor key, Dorian colour, bittersweet» |
| Nostalgia | Un acorde mayor que se vuelve menor antes de volver | «the major chord turns minor before resolving, nostalgic» |
| Misterio, aire del sur | Bajada de cuatro acordes hasta uno mayor tenso | «Andalusian cadence, descending, tense» |
| Urbana, sofisticada | Séptimas encadenadas, acordes que no terminan de cerrar | «jazzy extended chords, unresolved, smooth» |

## Cómo se hace

1. Saca la emoción de lo que pide (o de `musica-del-momento-al-sonido`) y elige el color de la tabla.
2. Decide si el estribillo cambia de color respecto a la estrofa: una estrofa en menor y un estribillo que se abre es el contraste más fácil de oír.
3. Si la canción va a durar, pide un puente que empiece en otro sitio.
4. Escríbelo en palabras de oído, una frase.

## Prompt de ejemplo

```
Bittersweet indie-folk song in a minor key with a Dorian colour.
The chorus opens into a major lift; the bridge starts on a chord the song has not used yet.
Warm nylon guitar, soft upright bass, brushed drums.
```

## Cómo se comprueba

- La emoción que se oye es la pedida, también sin letra.
- El puente suena a otro sitio y la vuelta al estribillo se siente como llegar.
- No es el mismo bucle de cuatro acordes de principio a fin.

## Trampas

- Pedir los acordes exactos (C–G–Am–F) a Lyria: no hay garantía de que los toque; lo fiable es pedir el carácter.
- Subir un tono en el último estribillo porque sí: es el truco más reconocible del pop de los 80 y hoy suena a parodia, salvo que se quiera ese efecto.
- La cadencia andaluza sola no es flamenco: sin el ritmo y la guitarra suena a banda sonora de película.
- Rellenar todo de acordes complejos: la fuente lo avisa, el último paso es preguntarse si se ha hecho demasiado.

## Descartado

- El catálogo de progresiones con nombre de la fuente: está hecho sobre pop japonés, y los nombres y la mitad de los giros no son los de la música que se escucha aquí.
