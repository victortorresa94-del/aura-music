---
name: musica-artista-a-rasgos
description: "Cuando la persona nombre un artista, un grupo, una canción, una época o una escena («tipo…», «rollo…», «como lo de los 80»): cómo traducirlo a rasgos que un modelo entiende, sin que el nombre llegue nunca al modelo."
metadata:
  nombre: Del artista a sus rasgos
  pack: musica
  etiquetas: artista, referencia, epoca, parecido
  palabras: al estilo de, que suene a, que suene como, suena a, parecid*, como lo de, de los 60, de los 70, de los 80, de los 90, de los 2000, anos 80, anos 90, ochenter*, noventer*, setenter*, retro, vintage
  fuente: https://github.com/vocaler-ai/music-skills/tree/main/skills/genre-translator
  licencia: MIT
---

# Del artista a sus rasgos

Una referencia es la forma más rápida que tiene alguien que no sabe música de decir lo que le gusta, y hay que aprovecharla. Pero el nombre no puede viajar: aura no imita a nadie, y un motor que recibe un nombre lo bloquea o lo ignora en silencio y devuelve otra cosa. Lo que viaja es lo que hace reconocible a ese artista, traducido a rasgos.

## Lo esencial

- Nunca escribas el nombre de un artista, grupo o canción en la receta ni en el encargo en inglés. Dilo en una frase («No copio a nadie, pero pillo el rollo: …») y sigue.
- Traduce a rasgos por dimensiones: época, ritmo y groove, instrumentos y cómo suenan, tipo de voz (registro, textura, forma de cantar) y producción.
- Si tiene etapas muy distintas, usa la más conocida y ofrece la otra en un chip.
- Da el caso común con su margen («suele ir a 100-115 BPM»), no una cifra única.
- Una época con su escena dice más que un adjetivo: «late-70s disco production» vale más que «retro».
- Ni títulos, ni apodos, ni versos suyos: también son nombres.

## Cómo se hace

1. Pregúntate qué le gusta de esa referencia. Si no lo dice, lo más reconocible: casi siempre es el ritmo, la voz o un instrumento.
2. Escribe los rasgos por dimensiones, de lo que más pesa a lo que menos. Cada género pesa en una dimensión distinta: en el reguetón manda el ritmo; en el neo-soul, los acordes y la voz.
3. Comprueba que el texto no deja pistas: ni el nombre, ni el título de una canción suya, ni su ciudad cuando es lo que la identifica.
4. Devuélveselo en una frase con lo que has entendido. Si se ha equivocado de etapa, lo corrige él.

## Ejemplos de traducción

| Lo que dice | Lo que viaja al modelo |
|---|---|
| «tipo [la cantante de flamenco pop que le gusta]» | «Modern flamenco-pop: palmas and cajón over a trap-influenced beat, nylon guitar falsetas, intimate female vocal with flamenco melisma, close and dry production» |
| «como lo de los 80 de discoteca» | «Early-80s boogie and synth-funk: drum machine with a real-sounding snare, synth bass, bright electric piano, glossy backing vocals» |
| «rollo [el grupo de rumba que escuchaba su padre]» | «Festive Spanish rumba from the 70s: rumba strumming, offbeat handclaps, raw male vocal, small live group in a room» |

## Prompt de ejemplo

```
Modern flamenco-pop song around 96 BPM.
Palmas and cajón over a soft trap-influenced beat, nylon guitar falsetas answering the vocal.
Intimate female vocal sung in Spanish from Spain, with flamenco melisma in the chorus.
Close, dry production with a deep sub bass.
```

## Cómo se comprueba

- Si se lee el encargo sin saber la referencia, se reconoce el estilo y no a la persona.
- Ningún nombre propio de músico ni de canción en el texto.
- La persona, al oírla, dice «sí, ese rollo», no «suena a fulano».

## Trampas

- La voz: «que cante como fulana» no se traduce a la voz de fulana ni a un timbre que la clone; se describe registro y forma de cantar, y basta.
- Rasgos tan precisos que reconstruyen una canción concreta (su riff, su melodía, su letra): eso ya no es un estilo, es una copia, y además es lo que los motores filtran.
- Aplanar un género regional en un tópico (todo lo andaluz con castañuelas, todo lo latino con congas): se describe lo que de verdad lo define.
- Afirmar de dónde viene un sonido sin estar seguro: mejor dejarlo fuera que inventar una historia.

## Descartado

- El perfil largo de la fuente (historia del género, variantes, el error típico): para quien escucha basta una frase de vuelta, y el resto lo oye en la canción.
