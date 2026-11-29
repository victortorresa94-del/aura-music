---
name: musica-motores
description: "Cuando haya que elegir motor, cambiar de motor o escribirle el encargo a uno concreto (Lyria 3.5, Lyria 3 Pro, Lyria 3, MiniMax Music 3, ACE-Step): qué hace cada uno, qué le llega de verdad desde aura y cómo se le habla, solo con lo comprobado."
metadata:
  nombre: Los motores de música
  pack: musica
  etiquetas: motor, lyria, minimax, acestep, modelo
  palabras: ace step, stable audio, sonilo, diffrhythm, motores, modelos, boceto
---

# Los motores de música

Cada motor recibe cosas distintas y entiende cosas distintas, y lo que importa no es lo que dice su página sino lo que le llega de verdad desde aura Studio. Aquí solo va lo comprobado: la guía de Google para Lyria, la entrada de cada modelo leída en su ficha de fal y en el código de aura Studio (lo que se manda), y la guía de letras del propio ACE-Step. Lo que circula sin comprobar no se usa.

## Lo esencial

- A Lyria, por aura Studio, solo le llega el texto: ni duración, ni semilla, ni negativo, ni la letra en un campo aparte. Lo que importe (duración aproximada, marcas [00:00], idioma de la voz, letra literal tras «Lyrics:») va dentro.
- Lyria escribe la letra si se le da el tema; para sin voz se escribe «Instrumental.». Lo que no quieres se dice en positivo: describe lo que sí suena.
- Lyria canta en inglés, alemán, castellano, francés, hindi, japonés, coreano y portugués (guía de Google). Catalán e italiano no están: avisa antes de gastar.
- MiniMax Music 3 exige letra y la canta tal cual: el de una letra literal, con [Verse] y [Chorus] en líneas propias.
- ACE-Step, por aura Studio, recibe texto, duración e instrumental: el tempo va en el texto.

## Qué motor para qué

| Motor | Para qué | Lo que hay que saber |
|---|---|---|
| Lyria 3.5 | El de por defecto: canciones enteras, con voz o sin ella | Lo último de Google; hasta unos 3 minutos |
| Lyria 3 Pro | Canciones enteras, sigue bien lo que se pide | Hasta unos 3 minutos |
| Lyria 3 | El boceto: 30 segundos a mitad de precio | Siempre 30 s, para ver si va por ahí |
| MiniMax Music 3 | Cantar una letra palabra por palabra | Sin letra no arranca |
| MiniMax 2.6 | Canción con letra; si no se le da, la escribe | |
| Stable Audio 3, Sonilo | Instrumental estable; Sonilo con licencia comercial | No cantan |
| ACE-Step | Barato y rápido, para probar ideas | Más flojo siguiendo matices |
| DiffRhythm | Una letra con estrofa y estribillo | Exige las dos secciones |
| Eleven Music | Apagado | Sus condiciones piden el plan Enterprise para dárselo a usuarios |

## Cómo se le habla a cada uno

- **Lyria** (guía de Google para Lyria 3 Pro): una frase o un párrafo en prosa, en este orden: género y época, ánimo, instrumentos, tempo y ritmo, voz e idioma, y la letra. Las marcas de tiempo `[00:00]` al principio de cada tramo ordenan la estructura. El tempo se describe con palabras («a slow, swaying tempo»); un número de BPM se puede añadir, pero la guía no lo documenta.
- **MiniMax Music 3**: el estilo en el texto y la letra entera en su campo, con las etiquetas de sección cada una en su línea.
- **ACE-Step** (su propia guía de letras): el texto con género, ánimo, instrumentos, timbre y producción, sin estilos que se contradigan; si hay contradicción, conviértela en evolución («starts with soft strings, becomes heavy rock»). Las secciones, como etiquetas en la letra.

## Prompt de ejemplo (Lyria, con letra literal)

```
Warm acoustic pop song, about two minutes, gentle mid tempo.
Fingerpicked nylon guitar, soft piano, light percussion.
Female vocal sung in Spanish from Spain, close and tender.
Lyrics: "Me dejo la ventana abierta por si vuelves"
```

## Cómo se comprueba

- Si el motor no canta y la receta lleva voz, no se lanza.
- Para comparar dos motores, el mismo encargo en los dos: con textos distintos no se sabe qué cambió.
- Lo que pedía el encargo (idioma, estructura) está en lo que vuelve.

## Trampas

- Mandar la letra en su campo a Lyria creyendo que la canta: por aura Studio ese campo no le llega. O va dentro del texto tras «Lyrics:», o se usa MiniMax Music 3.
- Escribir «no drums, no vocals» a un motor sin campo negativo: nombrar algo lo mete en la escena. Se describe lo que suena («beatless, only piano and pad») y, para la voz, «Instrumental.».
- Usar trucos que circulan sin comprobar (como poner «##» antes de cada subida en MiniMax): no se usan hasta probarlos con una tirada.
- Pedir una duración en un campo que el motor no lee: la canción sale del largo que el motor decide.

## Descartado

- Eleven Music para usuarios: sus condiciones piden el plan Enterprise; queda apagado hasta su sí.
- Lyria 2 para canciones: es instrumental de 30 segundos.
- Cambiar de motor para arreglar un encargo flojo: con el mismo texto malo, otro motor devuelve otra canción floja. Primero se mejora el encargo; el cambio de motor es un retoque para comparar.
