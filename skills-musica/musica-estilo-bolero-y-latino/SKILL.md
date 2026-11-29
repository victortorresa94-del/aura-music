---
name: musica-estilo-bolero-y-latino
description: "Cuando pidan bolero, salsa, son, bachata, cumbia, bossa nova o «algo latino»: elegir primero la familia, porque no se mezclan, y los rasgos de cada una para que no salga un «latin» genérico con congas."
metadata:
  nombre: Bolero y latino
  pack: musica
  etiquetas: bolero, salsa, bachata, cumbia, bossa, latino
  palabras: latin*, son cubano, merengue, mambo, chachacha, guaracha, samba, tango, caribe*, clave, ~tropical
  borrador: revisar con Víctor
  fuente: https://github.com/jtydhr88/music-composition-skills/tree/main/plugins/music-composition/skills/mc-style-latin
  licencia: MIT
---

# Bolero y latino

«Latino» no es un estilo: son familias que no se mezclan. La fuente lo dice sin rodeos para el afrocubano, el brasileño y el caribeño, y aquí se añaden el bolero y la cumbia. Si el encargo dice «latin», el modelo hace una mezcla de todas con congas y no suena a ninguna; si dice la familia y sus rasgos, suena a ella.

## Lo esencial

- Elige la familia antes que nada; una sola por canción.
- Bolero: 70-85 BPM, guitarras de nailon con requinto, bongó suave y maracas, cuerdas; voz íntima: «romantic bolero, nylon guitars with requinto lead, soft bongos, strings».
- Salsa y son: manda la clave; piano en montuno, bajo tumbao, congas, timbales y metales; salsa 160-200 BPM: «salsa with piano montuno, tumbao bass, congas, timbales, brass section».
- Bachata 120-135 BPM, requinto punteado, bongó y güira. Cumbia 85-100, güira o guacharaca, acordeón o teclado y bajo, y sin clave.
- Bossa nova 120-140 BPM pero suave: nailon a la brasileña, escobillas, voz susurrada.
- El urbano latino (reguetón, dembow) es otra familia: no lleva nada de esto.

## Las familias

| Familia | Qué la define | Qué no lleva |
|---|---|---|
| Bolero | La voz y las guitarras, tempo lento, romántico | Metales de salsa, percusión fuerte |
| Afrocubana (son, salsa, mambo, chachachá) | La clave como gramática: todo encaja con ella | Bombo en los cuatro tiempos |
| Bachata y merengue | El requinto y la güira | Clave |
| Cumbia | El vaivén de la güira o la guacharaca, el acordeón | Clave |
| Brasileña (bossa, samba) | La guitarra de nailon y la ligereza, o la batucada en la samba | Congas y timbales |

La ligereza de la bossa tiene una causa concreta, según la fuente: los acordes cambian a veces medio tiempo antes de lo esperado, y eso la hace flotar.

## Cómo se escribe

1. La familia, con su nombre.
2. Sus instrumentos con su papel (el requinto puntea, el piano hace montuno).
3. La voz y el idioma: el bolero y la salsa, en castellano; la bossa suena a lo suyo en portugués, pero en castellano también vale, y se le dice al modelo.
4. Encima, la capa de `musica-que-no-suene-a-ia`: en la salsa, un tramo en que se quedan la percusión y el coro.

## Prompt de ejemplo

```
Romantic bolero at 78 BPM, small live group.
Two nylon guitars with a requinto playing short melodic lines, soft bongos and maracas, a light string section.
Intimate male vocal sung in Spanish from Spain, close to the microphone.
The strings drop out in the second verse and come back for the last chorus.
```

## Cómo se comprueba

- Se reconoce la familia en los primeros diez segundos.
- No hay instrumentos de otra familia colándose.
- En la salsa, la percusión y el piano encajan: no hay dos ritmos peleándose.

## Trampas

- Poner una clave en lo que no la lleva (cumbia, bachata, bolero): la fuente lo avisa, se pega una fórmula de dos compases que tuerce el ritmo.
- Congas, timbales y metales encima de un bolero: deja de ser bolero.
- La bossa con batería de pop: pierde la ligereza; escobillas o nada.

## Descartado

- Mezclar dos familias «para que sea más latino»: no suena más latino, suena a ninguna, porque cada una tiene su propia gramática de ritmo.
