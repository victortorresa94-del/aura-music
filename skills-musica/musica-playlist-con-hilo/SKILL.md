---
name: musica-playlist-con-hilo
description: "Cuando pida una playlist de canciones nuevas para un momento o un plan: una sola pregunta, el plan a la vista con el porqué de cada canción, variedad con un hilo común y una curva de energía de principio a fin."
metadata:
  nombre: Playlist con hilo
  pack: musica
  etiquetas: playlist, lista, plan, variedad
  palabras: playlist*, lista de, lista para, varias canciones, recopilatorio, mixtape, sesion
  fuente: https://github.com/minimax-ai/skills/tree/main/skills/minimax-music-playlist
  licencia: MIT
---

# Playlist con hilo

Una playlist buena no es un montón de canciones del mismo estilo ni un muestrario de ocho géneros: es una variación sobre algo que no cambia. La mecánica de la fuente funciona porque pregunta una sola cosa (el momento) y enseña el plan antes de gastar, con una línea de por qué está cada canción; así la persona ve que hay criterio y puede cambiar una sin rehacer la lista.

## Lo esencial

- Una sola pregunta: el momento o el plan. Si ya lo ha dicho, ninguna.
- El hilo es lo que no cambia (el momento, una época, un instrumento que vuelve); la variedad, lo que sí (género, voz, tempo dentro de un margen).
- Curva de energía: empieza a media altura, sube y se asienta al final; para dormir, solo baja.
- Cada canción con dos líneas: su título y por qué está ahí. El plan se enseña antes de gastar, con el total en el botón.
- Por defecto 8 canciones (4, 8 o 12): cada una se paga y se escucha entera.
- Dos seguidas nunca casi iguales: cambia al menos la voz o la instrumentación.
- Cada canción, con su propio encargo en inglés; si todas llevan la misma frase, salen la misma canción con ocho títulos.

## Cómo se hace

1. El momento decide el hilo y el margen de tempo (ver `musica-del-momento-al-sonido`).
2. Reparte la variedad: géneros vecinos, voces distintas (con y sin voz, femenina y masculina), alguna sorpresa en el medio y nunca al principio.
3. Dibuja la curva: posición 1 a media energía, el pico hacia los dos tercios, el final más tranquilo. Para dormir, de menos a nada.
4. Escribe el plan: título corto que suene a canción, y una línea de por qué está ahí.
5. Cada canción con su encargo propio, con los rasgos de su estilo y la capa de `musica-que-no-suene-a-ia`.

## Ejemplo de plan (noche de sofá, 4 canciones)

| # | Título | Por qué está |
|---|---|---|
| 1 | Luz de la tele | Soul lento con piano eléctrico para entrar en la noche |
| 2 | Manta y media | Bossa con voz susurrada: el punto más cálido |
| 3 | Nadie llama | Lo-fi instrumental con un saxo lejano, para hablar encima |
| 4 | Ya mañana | Folk de guitarra sola y voz baja, para apagar |

## Prompt de ejemplo (la canción 2 del plan)

```
Intimate bossa nova song, around 125 BPM but soft, for a quiet night on the sofa.
Nylon guitar with Brazilian strumming, brushed drums, upright bass.
Whispered female vocal sung in Spanish from Spain, about staying in on a rainy night.
```

## Cómo se comprueba

- Leyendo solo los títulos y los porqués, se entiende el plan.
- Puesta seguida, ninguna canción salta ni se repite.
- La primera y la última no son intercambiables.

## Trampas

- Variedad sin hilo: ocho géneros sueltos no son una playlist, son un muestrario, y se nota en la tercera canción.
- Hilo sin variedad: pasa cuando el encargo de todas es la misma frase con otro número.
- El idioma de cada canción: si la persona escucha en castellano, en castellano salvo que el género pida otro y le parezca bien.

## Descartado

- Leer el historial de otras apps para sacar el perfil de gusto, como hace la fuente: aquí el gusto sale de lo que la persona guarda y descarta en aura, y lo que no cuenta no se adivina.
- Ofrecer «otras diez» al acabar: cada canción cuesta; se renueva la lista con una petición nueva, sin automatismos.
