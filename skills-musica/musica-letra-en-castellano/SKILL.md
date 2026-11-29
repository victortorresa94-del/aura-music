---
name: musica-letra-en-castellano
description: "Cuando la canción cante en castellano o haya que escribir, corregir o pedir su letra: la prosodia española (el acento del verso en la parte fuerte, la sinalefa, la rima asonante, versos de 6 a 10 sílabas) y cómo se le pide el tema al modelo."
metadata:
  nombre: Letra en castellano
  pack: musica
  etiquetas: letra, castellano, prosodia, rima, estribillo
  palabras: espanol, que diga, que cante, verso*, idioma, cantad*, rimas
  fuente: https://github.com/ace-step/ACE-Step-1.5/tree/main/.claude/skills/acestep-songwriting
  licencia: MIT
---

# Letra en castellano

En castellano una letra se canta bien cuando las sílabas tónicas caen en las partes fuertes de la música. Si caen en la débil, la palabra suena mal acentuada («cOrazon» en vez de «corazÓn»), y eso es lo primero que delata una letra hecha por máquina o traducida del inglés. No hay ninguna guía pública de prosodia española para modelos de música: esta es de la casa, con la regla de longitud de verso de la guía de letras de ACE-Step.

## Lo esencial

- El acento de cada verso cae en la parte fuerte del compás, y la última sílaba tónica del verso en un tiempo fuerte.
- Las sílabas se cuentan como se cantan: sinalefa entre vocales («la_ilusión» se canta junta), una aguda al final suma una y una esdrújula resta una.
- Versos de 6 a 10 sílabas, y los que ocupan el mismo sitio en estrofas distintas, con 1 o 2 de diferencia como mucho.
- Rima asonante en los pares, la natural del castellano cantado; la consonante forzada suena a tarjeta de felicitación.
- Imágenes concretas y de aquí (la ventana abierta, el metro de las ocho), no adjetivos amontonados («corazón de neón, sueños eternos»).
- Al modelo: «sung in Spanish from Spain» y el tema en una frase; la letra literal, solo si la quiere tal cual.

## Cómo se cuenta un verso

- «Me dejo la ventana» → me-de-jo-la-ven-ta-na: 7 sílabas, llana. «abierta por si vuelves» → a-bier-ta-por-si-vuel-ves: 7. Dos heptasílabos que se cantan igual.
- «Esperando que llegues» → 7, y «vuelves» con «llegues» riman en asonante (e-e). Ese es el par que hace estribillo.
- «Mi corazón está lleno de un amor infinito»: 15 sílabas, abstracto y sin escena. Se parte en dos y se cambia la idea por algo que se ve.

## Cómo se le pide al modelo

1. Si no hay letra literal, el modelo la escribe: dale el tema en una frase concreta («una canción para mi hermana, que se va a vivir a Lisboa») y el tono («con humor, sin drama»).
2. Si hay una frase o un nombre que tiene que salir, va literal y entre comillas; si es la letra entera, la canta tal cual un motor que la exige (ver `musica-motores`).
3. Un nombre propio se comprueba antes: dónde cae su acento («Lucía» es lu-CÍ-a, llana) y que encaje en el verso.
4. Para el estribillo, versos cortos y que se repiten; para las estrofas, la historia.

## Prompt de ejemplo

```
Warm acoustic pop song with a female vocal sung in Spanish from Spain.
The lyrics are about a sister moving to Lisbon: light-hearted, tender, a little funny.
Concrete everyday images, short repeated lines in the chorus.
```

## Cómo se comprueba

- Al cantar el estribillo no hay ninguna palabra con el acento cambiado.
- Los versos paralelos duran lo mismo y caen igual.
- Se ve una escena; no es una lista de sentimientos.

## Trampas

- Traducir una letra del inglés palabra por palabra: los acentos caen donde no toca y la frase sale larga; se reescribe la idea, no las palabras.
- Pedir al modelo que «rime mucho»: sale rima consonante a martillazos. Mejor el tema y el tono, y dejar que la rima sea asonante.
- Castellano de otro sitio sin quererlo: si no se dice «from Spain», el modelo elige acento y vocabulario por su cuenta.
- Catalán o italiano con Lyria: la guía de Google no los da entre las lenguas que canta; se avisa antes de gastar.

## Descartado

- Exigir una rima perfecta de dos en dos en todas las estrofas: suena a villancico. La canción española que funciona rima en los pares y en asonante.
- Escribir en mayúsculas los versos que se quieren más fuertes (truco de ACE-Step): no está comprobado en Lyria y en una letra para quien escucha se lee como un grito.
