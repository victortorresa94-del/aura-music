---
name: musica-estilo-funk
description: "Cuando pidan funk, algo funky, groove o disco, aunque venga con un matiz («pero chill», «con rollo jazz», «para limpiar»): los rasgos que hacen que suene a funk de verdad y cómo se le escriben al modelo para que no salga una balada con bajo."
metadata:
  nombre: Funk de verdad
  pack: musica
  etiquetas: funk, funky, disco, groove
  palabras: funk*, slap, clavinet, wah, ~groov*, ~metales
  borrador: revisar con Víctor
---

# Funk de verdad

El funk es un ritmo antes que un sonido: todo gira alrededor del primer tiempo del compás, «el uno», y cada instrumento toca una frase corta y sincopada que encaja con las demás como un engranaje, con huecos entre medias. Si el encargo solo dice «funk» y un ánimo, el modelo hace pop con bajo eléctrico; hay que pedir el engranaje pieza a pieza.

## Lo esencial

- Groove en el uno: «heavy emphasis on the one», todo encaja alrededor del primer tiempo.
- Bajo sincopado, slap o con dedo y notas muertas: «syncopated slap bass with muted ghost notes».
- Guitarra limpia rasgada a contratiempo, en semicorcheas y corta: «choppy clean rhythm guitar, sixteenth-note scratches».
- Batería seca: charles a semicorcheas, notas fantasma en la caja, bombo sincopado: «tight dry drums, sixteenth-note hi-hats, ghost notes on the snare».
- Metales en golpes cortos y una frase que vuelve: «tight horn stabs, a short horn riff as the hook».
- 95-115 BPM. «Pero chill» es el mismo engranaje más lento (88-96), más hueco, Rhodes en vez de metales fuertes y voz suave; nunca «calm, gentle, ambient».

## Los matices sin perder el funk

| Matiz | Lo que cambia | Lo que no se toca |
|---|---|---|
| Chill, para desconectar | 88-96 BPM, piano eléctrico Rhodes, menos notas, voz susurrada | El uno, el bajo sincopado, la guitarra a contratiempo |
| Con rollo jazz | Acordes de séptima y novena, un solo corto de saxo o de Rhodes | El groove recto en semicorcheas |
| Para limpiar o bailar | 108-118 BPM, metales arriba, coros que responden | Nada: es el funk de fiesta |
| Disco | Bombo en los cuatro tiempos, bajo en octavas, cuerdas; 115-125 BPM | La guitarra funky |
| Más oscuro | Tonalidad menor, clavinet, menos brillo en los metales | El uno |

## Cómo se escribe

1. Primero el engranaje: bajo, guitarra, batería y metales, cada uno con su papel.
2. Luego el matiz, cambiando solo lo de la tabla.
3. Huecos: pide que algo se calle a ratos («the horns drop out in the verses»), porque el funk respira entre golpes.
4. Encima, la capa de `musica-que-no-suene-a-ia`: una bajada en el puente y un gancho que no sea la voz.

## Prompt de ejemplo

```
Laid-back funk song at 92 BPM, live band, heavy emphasis on the one.
Syncopated finger bass with ghost notes, choppy clean guitar on the offbeats, tight dry drums with sixteenth-note hi-hats.
Warm Rhodes chords instead of loud horns; one short muted-trumpet riff as the hook.
Relaxed female vocal sung in Spanish from Spain, breathy verses, a fuller chorus with backing vocals.
The energy drops to bass and voice in the bridge.
```

## Cómo se comprueba

- Sin la voz, sigue dando ganas de mover la cabeza.
- Se distingue el bajo, y la guitarra hace golpes cortos, no acordes largos.
- Hay huecos: no todo suena a la vez todo el rato.
- Si suena a balada o a pop con bajo, faltaba el engranaje.

## Trampas

- Dejar que el momento mande sobre el género: un funk «para desconectar» descrito como «calm, gentle» sale balada (pasó en aura Music el 28-nov-2026, y por eso el género manda).
- Pedir solo «funky»: el modelo lo lee como un adjetivo alegre, no como un ritmo.
- Todos rellenando a la vez: el funk es de huecos; si todo el mundo toca todo el rato se pierde el engranaje.
- Guitarra distorsionada: lo convierte en funk rock; solo si se pide.

## Descartado

- Pedir el funk por bandas o discos concretos: nunca. Se pide la época y la formación («70s funk band with a horn section», «modern neo-soul funk trio»).
