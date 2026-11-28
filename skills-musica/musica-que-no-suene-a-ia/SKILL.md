---
name: musica-que-no-suene-a-ia
description: "Cuando haya que escribir o rehacer el encargo en inglés de una canción, o la persona diga que suena a IA, plástica o genérica: los vicios por defecto de los modelos de música y cómo pedir lo contrario en el texto."
metadata:
  nombre: Que no suene a IA
  pack: musica
  etiquetas: ia, plastico, generico, humano, arreglo
  palabras: suena a ia, artificial, robotic*, enlatad*, sin alma, de stock, sin gracia
  fuente: https://github.com/jtydhr88/music-composition-skills/tree/main/plugins/music-composition/skills/mc-ai-tell-audit
  licencia: MIT
---

# Que no suene a IA

Un modelo de música al que no se le da una decisión toma la de por defecto, y esas decisiones son pocas y siempre las mismas: secciones iguales, una energía que solo sube, la misma instrumentación de principio a fin, un solo bucle de acordes y todo clavado a la rejilla. Por eso «suena a IA» no es un misterio: es la lista de lo que nadie decidió, y se arregla pidiendo en el texto lo contrario de cada vicio, uno por uno.

## Lo esencial

- Una curva de energía con al menos una BAJADA (un puente o un estribillo que se queda en voz y un instrumento): «the energy drops in the bridge».
- Que la instrumentación cambie: quién entra y quién sale en cada sección («the horns enter only in the chorus»).
- Un gancho que no sea la voz: un riff, una frase de metales, un silbido que vuelve.
- Interpretación con detalles de músico: «slightly behind the beat», «ghost notes», «breaths between lines», «the last chorus sung differently».
- Instrumentos con nombre y técnica, y un final con forma (vuelve la intro, se quitan capas o un golpe seco), no un fundido.
- Fuera «generic», «modern mix», «catchy», «epic»: piden la media.

## Los vicios, uno por uno

Adaptado de la auditoría de catorce vicios de Terry Jia; aquí van los que se corrigen desde el texto, antes de gastar.

| Vicio por defecto | Lo que se pide en su lugar |
|---|---|
| La energía solo sube | Una bajada antes del último estribillo |
| La misma instrumentación de principio a fin | Quién entra y quién sale, por secciones |
| Un solo bucle de acordes | Un puente que empieza en otro acorde |
| Rellenos de batería siempre en el mismo sitio | «drum fills only into the chorus» |
| Ningún gancho fuera de la voz | Un riff o una frase instrumental que vuelve |
| Dinámica aplastada | «quiet verses, a full chorus» |
| Todo clavado a la rejilla | «played by a live band, a little loose» |
| La voz igual en cada frase | «breathy in the verse, open and strong in the chorus» |
| El segundo estribillo calcado del primero | «the last chorus adds harmonies» |

El autor de la fuente midió 62 canciones a partir de sus multipistas y en las 62 la energía bajaba en algún momento. Es la regla con más evidencia de la lista y la que más delata a una canción hecha por máquina.

## Cómo se escribe

1. Primero el género con sus rasgos (la skill de estilo que toque, por ejemplo `musica-estilo-funk`); después esta capa.
2. Elige como mucho tres vicios para corregir en esa canción: la curva, quién entra y sale, y un gancho. Diez correcciones a la vez se contradicen y el modelo obedece a la mitad.
3. Escribe cada corrección como algo que pasa, en positivo: «the bass drops out for four bars», no «no boring bass».
4. Relee el texto buscando palabras de relleno y quítalas.

## Prompt de ejemplo

```
Laid-back funk song, live band feel, slightly behind the beat.
Verse: bass, clean rhythm guitar and drums with ghost notes; horns enter only in the chorus.
The energy drops in the bridge to bass and voice alone, then the last chorus adds harmonies.
A short horn riff opens the song and comes back at the very end.
```

## Cómo se comprueba

- Hay un momento en que la canción baja y se nota.
- Entre la primera estrofa y el último estribillo ha cambiado lo que suena.
- Se recuerda algo que no es la letra.
- La segunda vez que suena el estribillo no es una copia de la primera.

## Trampas

- Corregir los vicios con números raros porque sí (secciones de siete compases sin motivo): la fuente lo avisa, una regla aplicada como casilla vuelve a sonar a máquina, porque sigue sin haber una decisión detrás.
- Aplicarla a un paisaje para dormir o concentrarse: ahí lo que tiene que pasar es justo que nada cambie, y una bajada o un gancho despiertan.
- Pedir «human» u «organic» a secas: el modelo lo lee como un adjetivo de ambiente y no cambia la interpretación. Hay que decir QUÉ hace el músico.

## Descartado

- La auditoría completa de la fuente después de generar (separar pistas y medir dinámica, afinación y respiraciones): en bolsillo no se separan pistas y quien escucha no va a medir nada. Se queda lo que se puede pedir antes.
