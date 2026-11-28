---
name: musica-receta-por-secciones
description: "Cuando la canción tenga que cambiar por el camino (una intro larga, que crezca, un puente, un final concreto) o haya que escribir su estructura: la hoja de arreglo ligera (secciones con tiempos, curva de energía, quién entra y sale) y cómo se le escribe a cada motor."
metadata:
  nombre: La receta por secciones
  pack: musica
  etiquetas: estructura, secciones, arreglo, intro, puente
  palabras: estribillo, estrofa, seccion*, outro, subid*, crescendo, de menos a mas, que vaya a mas, que crezca, drop, solo de, que empiece, que acabe, final con, tiempos
  fuente: https://github.com/jtydhr88/music-composition-skills/tree/main/plugins/music-composition/skills/mc-arrangement-arch
  licencia: MIT
---

# La receta por secciones

Una canción es una sucesión de cambios: lo que entra, lo que sale y cuándo sube o baja la energía. Si el encargo solo describe cómo suena, el modelo decide los cambios por su cuenta y elige los de siempre; si lleva una hoja ligera con los tramos, cada cambio es una decisión y la canción tiene forma.

## Lo esencial

- Antes de escribir, la hoja: tramos en orden con su tiempo aproximado, su energía (de 1 a 5) y qué entra o sale en cada cambio.
- La curva sube Y baja: un tramo más vacío antes del último estribillo.
- Cada tramo se diferencia del anterior en algo que se oye: entra un instrumento, cambia el ritmo o cambia la voz.
- A Lyria, marcas de tiempo al principio de cada tramo, como en la guía de Google: «[00:00] …», «[00:20] …», «[01:30] …», y la última dice cómo acaba. Si importa la duración, va escrita en el texto.
- En ACE-Step y MiniMax la estructura va en la letra, con [Verse], [Chorus], [Bridge] en líneas propias.

## La hoja

| Tramo | Tiempo | Energía | Qué pasa |
|---|---|---|---|
| Intro | 0:00-0:12 | 2 | La guitarra sola con el riff |
| Estrofa 1 | 0:12-0:40 | 3 | Entran bajo y batería; voz cercana |
| Estribillo | 0:40-1:05 | 4 | Entran metales y coros |
| Estrofa 2 | 1:05-1:30 | 3 | Como la primera, más percusión |
| Puente | 1:30-1:50 | 2 | Se quedan el bajo y la voz |
| Último estribillo | 1:50-2:20 | 5 | Todo, con armonías nuevas |
| Final | 2:20-2:30 | 2 | Vuelve el riff de la intro y un golpe seco |

Tres finales con forma, de la fuente: el espejo (vuelve la intro), quitar capas hasta dejar una, o un corte seco en el primer tiempo. El fundido es lo que sale cuando nadie decidió el final.

## Cómo se hace

1. Fija la duración y reparte los tramos para que sumen eso.
2. Pon la energía de cada tramo y comprueba que la curva baja al menos una vez.
3. Escribe en cada cambio quién entra o quién sale. Si no sabes cuándo sale un instrumento, ese es el que aplana la canción.
4. Pásalo al motor: con marcas de tiempo en prosa para Lyria; con etiquetas de sección en la letra para los que cantan una letra dada.
5. En una canción corta para escuchar, cuatro a siete tramos bastan.

## Prompt de ejemplo

```
Warm acoustic soul song, about two and a half minutes, live band feel.
[00:00] Clean guitar plays the main riff alone.
[00:12] Bass and brushed drums enter; close, intimate vocal.
[00:40] Chorus: horns and backing vocals join, fuller.
[01:30] Bridge: only bass and voice, very quiet.
[01:50] Last chorus with new harmonies, the fullest moment.
[02:20] The opening riff returns and the song ends on one hit.
```

## Cómo se comprueba

- Los cambios caen más o menos donde se pidieron.
- Hay una bajada que se nota y el último estribillo suena más grande que el primero.
- El final tiene la forma pedida y no se corta a mitad de frase.

## Trampas

- Tiempos que no suman la duración: el modelo comprime o estira y los cambios caen donde no tocaba.
- Una marca cada cinco segundos: se pierde la canción y sale un collage de trozos.
- Un paisaje no lleva hoja: se pide estable, sin principio ni final, porque lo alarga el móvil.
- Contradecir la hoja con el resto del texto (pedir «builds up throughout» y luego un puente vacío): el modelo no resuelve contradicciones, elige una al azar.

## Descartado

- La hoja completa de la fuente (compases exactos por sección, entradas y salidas al compás, política de rellenos): un modelo que hace la canción entera de una vez no obedece a esa precisión, y escribirla cuesta más de lo que mejora el resultado.
