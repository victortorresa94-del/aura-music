# aura Music · el siguiente nivel

28 de noviembre de 2026. Solo plan: no toca código. Sigue a `docs/PLAN-BOLSILLO.md` (27-nov) y a las decisiones
0029, 0030 y 0031, y no repite lo que ya está allí. Lo revisa la skill `equipo-spotify` antes de construir nada.

> **El encargo, con sus palabras (de un audio).** *«Lo que busco es superar en experiencia a Suno y Udio, que he
> usado bastante, pero siento que están hechos para el creador; esta es para el público, para que se quede sus
> canciones, y luego se pueda combinar e importar con Compás: si me gusta una, grabarle cosas, separar las
> pistas, añadirle instrumentos con IA.»* · *«La GPU que desplegamos me salía muy cara: pagué 10 € y me duró un
> minuto encendida; hay que hacerlo de otra forma.»* · *«No pretendo que sea Spotify; inspiración musical en
> artistas, estilos, grupos… pensar más allá.»* · *«En esta primera versión quiero crearme mis playlists para
> dormir, trabajar, limpiar la casa… conectado al Brain para que sepa sobre mí y mis gustos; que tenga su propio
> Brain de música y aproveche todas las auras; que me recomiende canciones según mi mood; luego un widget
> flotante en aura PC que te diga si te apetece esta música.»* · *«Que sea la MISMA aura que tenemos en aura PC,
> enfocada, con un montón de skills de generación musical. Yo tengo mis propias skills de estilos: hay que
> añadirlas. Y aura debe ir creando skills y aprendizajes sobre mis gustos.»* · Y hablar con aura por voz.

**La apuesta en una frase.** Los que generan música están hechos para crear a montones y los que ponen música
no la hacen: aura Music es **tu aura, la que ya te conoce, haciéndote la música de tus momentos, dejándotela
tener y, si tocas, llevándotela al estudio**.

---

## 1. El mercado, mirado desde quien escucha

Leído el 28-nov-2026 con búsquedas web. Lo que solo dice un tercero va marcado *(tercero)*; lo que se
contradice entre fuentes, *(sin confirmar)*. Fuentes al final, por número.

| Quién | Qué le da al OYENTE (no al creador) | Precio | Lo que le falta para quien escucha |
|---|---|---|---|
| **Suno** | App con «Explore» y «Hooks» (vídeos cortos con canciones, para reaccionar y remezclar). Modelos v6 desde el 9-sep-2026, los primeros entrenados con catálogo licenciado de Warner, BMG y Believe [1][2] | Pro 10 $/mes con 2.500 créditos (≈ 500 canciones, unos 5 créditos cada una) y **20 descargas al mes** desde el 3-sep-2026; Premier 30 $ con 10.000 créditos y 60 descargas; el gratis no descarga *(sin confirmar: o 0 o 7 en total)* [3][4] | Tu biblioteca por momentos, memoria de lo que te gusta, piezas largas para un fin. Y retiene mal: el 44,8 % de quien la usó hace 30-60 días no la abrió el último mes [5]. Sus descargas, con tope |
| **Udio** | Escuchar dentro de Udio. Desde el acuerdo con Universal (29-oct-2025) no se descarga nada en ningún plan [6][7] | Suscripción; la plataforma licenciada «cerrada» se anunció para 2026 y no he encontrado que haya salido [6] | Que la canción sea tuya: no sale de su web |
| **ElevenLabs · ElevenMusic** | App de iOS desde el 1-abr-2026 para hacer canciones; separar pistas es de pago (0,5× del coste de generar para 2 pistas, 1× para 4) [8][9][10] | Gratis 5 canciones al día; Pro 400 al mes (oficial) [9]; Pro a 9,99 $/mes *(tercero)* | Playlists, momentos, memoria. Y para nosotros su API pide plan Enterprise si se le da a usuarios finales (`PLAN-MAESTRO.md`, C7) |
| **Mureka** (Kunlun) | Generador de canciones con modelos V9.5 y O2; dice tener casi 10 millones de usuarios [11] | API O2 a 0,05 $ por canción en WaveSpeed *(tercero)* [12]; planes de la app sin confirmar | Es una herramienta de creación, sin capa de escucha |
| **Producer.ai** (antes Riffusion) | Un agente de chat, «Producer», que hace la canción contigo. **Google lo compró en febrero de 2026 y desde octubre redirige a Flow Music** [13][14] | Ver Flow Music | Lo mismo que Flow Music |
| **Google · Flow Music, Lyria 3.5, Lyria RealTime** | Lyria 3.5 en Flow Music desde el 29-jul-2026 y en la app de Gemini y su API desde el 4-sep-2026 [15][16]. Lo básico de Flow Music, gratis para mayores de 18 en sus países, y créditos de pago *(tercero)*. Lyria RealTime (música que se va generando en directo) sigue experimental y **sin precio** [17] | API: Lyria 3.5 0,08-0,10 $ por canción, Lyria 3 Clip 0,04 $ por 30 s [17] | **Es el competidor más cerca de lo que pedimos** (chat que entiende + buen modelo), pero sigue siendo crear: no hay biblioteca de tus momentos, ni memoria entre apps, ni estudio |
| **Spotify** | DJ con peticiones por voz y texto, también en castellano, en más de 75 países (may-2026) [18]; Prompted Playlist en beta (EE. UU. y Canadá en enero de 2026, Reino Unido y otros en febrero) [dossier]; daylist. Y **anunció en su Investor Day (21-may-2026) remezclas y versiones con IA de canciones de artistas que se apunten, con Universal y Kobalt, como extra de Premium de unos 4-5 $ al mes** [19][20] | El extra, previsto para principios de 2027 según el FT *(sin confirmar si ya salió)* [21] | Ordena y remezcla catálogo ajeno: no hace la canción que no existía para tu momento, y no es tuya |
| **Endel** | Paisajes que se adaptan para concentrarte, relajarte o dormir | ≈ 119,99 $/año o 19,99 $/mes en EE. UU. *(tercero, jul-2026)* [22] | Tu gusto: suena a Endel, no a ti. No hace canciones |
| **Brain.fm** | Música para concentrarse y dormir con modulación rítmica; un estudio de 2024 (Communications Biology, financiado por la propia empresa) [23] | 14,99 $/mes o 99,99 $/año según su blog [23] | Lo mismo que Endel. Y su ciencia la paga la marca |
| **BandLab SongStarter** | Ideas de canción gratis dentro de un estudio [24] | Gratis, con fichas para lo generativo *(tercero)* | Es para quien produce, y la pista no es tuya: la usas, pero no te pertenece [24] |
| **Napster** (Infinite Reality) | Desde el 28-ene-2026, una app solo de música hecha con IA, con «colaboradores» por género y audio de bienestar [25][26] | Sin dato | Es el intento más parecido a «app para oyentes con música generada», y una sola fuente dice que en septiembre ya se había ido a agentes para empresas *(tercero)* [26]. Aviso: el producto sin memoria ni momentos no engancha |

### El hueco, en cinco líneas

1. Todos los que generan (Suno, Udio, ElevenMusic, Mureka, Flow Music) miden generaciones: su unidad es la tirada, no tu biblioteca.
2. Los que ponen música (Spotify, Endel, Brain.fm) no hacen la canción que no existía: ordenan catálogo o ponen un paisaje que suena igual para todos.
3. Nadie junta las tres cosas: **una memoria de tu gusto que aprende**, **música hecha para tus momentos** (canción, playlist y paisaje de una hora) y **que sea tuya** (descarga sin tope, suena sin red).
4. Spotify llegará en 2027 con remezclas de canciones de otros, Suno pone tope a las descargas y Udio no deja sacar nada: el «es tuya» es hoy una ventaja real.
5. Y solo aura tiene detrás un Brain que ya sabe de ti (tus proyectos, tu repertorio, tu agenda) y un estudio (Compás) para quien un día quiere tocar encima.

### Lo que esto cambia del plan del 27-nov

- **La conversación ya no diferencia sola.** Flow Music tiene un agente que charla contigo para hacer la canción.
  Lo que nos separa es lo que la charla SABE (el Brain de música y el de aura) y lo que pasa DESPUÉS (biblioteca,
  momentos, versiones, estudio). Si la charla de aura no recuerda, es Flow Music con peor modelo.
- **«Superar en experiencia a Suno» se mide en lo que Suno no hace**, no en su terreno: la segunda vez pregunta
  menos, la playlist de limpiar la casa está ahí el sábado, la canción suena en el metro y la puedes llevar al
  estudio. Competir en número de canciones o en precio por canción sigue descartado (0029).
- **El riesgo de Napster**: una app solo de música generada, sin memoria y sin momentos, se cae. Lo que retiene
  es el hábito (daylist, Discover Weekly), y eso sale del Brain, no del modelo.

---

## 2. La GPU: dejar de pagar por tenerla encendida

### Qué pasó

El estudio usa un pod de RunPod con ACE-Step 1.5 que se enciende desde la app y se apaga tras 15 minutos sin uso
(decisión 0015). Un pod se cobra **mientras existe**, se use o no, más su disco. Un minuto de GPU cuesta céntimos
(una A100 ronda 2,10 $ la hora en Modal [28]), así que los 10 € no se fueron en un minuto de trabajo: lo más
probable es que fueran la recarga mínima y que el saldo se fuera en horas de pod encendido sin generar y en el
volumen. **No tengo la factura: hay que mirarlo en el panel de RunPod** antes de dar la causa por buena. La
lección no depende de eso: **ni un pod más; todo por segundo de trabajo y a cero cuando no se usa.**

### Lo que hace falta de verdad

| Tarea | Para qué en aura Music | Motor |
|---|---|---|
| Canción entera | Crear (hoy Lyria por aura Studio) | Lyria 3 Pro / 3.5 (se queda) |
| Retocar un trozo (`repaint`) | «Cambia solo el final» | ACE-Step 1.5 |
| Versión en otro estilo (`cover`) | «Esta, en rumba» | ACE-Step 1.5 |
| Añadir un instrumento (`lego`) | El puente a Compás | ACE-Step 1.5 **base** (los turbo no saben hacer `lego`, `src/lib/ia/acestep.ts`) |
| Completar (`complete`) | Cantas o tocas y sale la banda | ACE-Step 1.5 |
| Separar pistas | Llevar una canción al estudio | HTDemucs (MIT) o `extract` de ACE-Step |
| Entrenar tu artista (LoRA) | Que suene siempre igual (F5 del plan anterior) | ACE-Step 1.5, ~5 min de GPU de 16 GB o más |

### Las alternativas, con su coste

Números de la web del 28-nov; los de fal no los he podido abrir desde aquí (fal.ai no está en la red de esta
sesión), así que vienen de búsquedas y hay que comprobarlos en su página antes de cobrar nada.

| Vía | Canción de 3 min | Separar una canción de 3 min | Latencia | Lo bueno | Lo malo |
|---|---|---|---|---|---|
| **fal · ACE-Step 1.5** (texto a música) | 0,0003 $/s → **0,054 $**; con «thinking», el doble [27] | · | Segundos, sin arranque en frío visible | Cero infraestructura; aura Studio ya habla con fal | No he confirmado que tenga `repaint`, `cover`, `lego` ni `extract` en la 1.5; las de la versión 1 (audio a audio, alargar) van a 0,0002 $/s [27] |
| **fal · Demucs** | · | 0,0007 $/s → **0,13 $** [29] | Segundos | Sin infraestructura | Caro a volumen: 20-40 veces lo que costaría en GPU propia |
| **fal · separación de Mureka** | · | **0,06 a 0,70 $** por canción según el modelo [29] | · | Calidad alta en el caro | Caro |
| **ElevenLabs** | (Enterprise para usuarios finales) | En su app, 0,5× o 1× del coste de generar [10]; precio de la API **no publicado** que yo encuentre | · | Calidad | Condiciones y precio |
| **Scenario** (plataforma con API) | ACE-Step 1.5 partido en nueve modelos: texto a música, `cover` y `repaint` en turbo y calidad, añadir capa, completar y separar [30] | Sí (`stem extract`) | · | **Es la única vía alojada que he visto con todas las tareas** | Precio sin comprobar; otro proveedor |
| **Otros alojados** | EmpirioLabs 0,00025-0,0003 $/s, RunComfy 0,0004 $/s, WaveSpeed y DeepInfra (precio sin ver) [31] | · | · | Competencia de precio | Lo mismo: casi todos solo texto a música |
| **Modal (serverless, por segundo)** | L4 0,000222 $/s · A10 0,000306 $/s · A100 40 GB 0,000583 $/s [28]. ACE-Step 1.5 hace una canción en menos de 10 s en una 3090 y en menos de 2 s en una A100 según su artículo [32]: **≈ 0,002-0,007 $ en caliente** (estimación) | HTDemucs en la misma máquina: **< 0,01 $** (estimación) | Arranque en frío: cargar los pesos, **a medir** (calculo 20-60 s la primera de la tanda) | Todas las tareas (`lego` con el modelo base, `repaint`, `cover`, `extract`), el LoRA de tu artista y **0 € parado** | Hay que montar una imagen y un servicio; el frío se nota en la primera |
| **RunPod Serverless (flex)** | Por segundo desde que arranca hasta que para; desde 0,58 $/h en 16 GB [33] | Igual | Dice arrancar en menos de 200 ms con FlashBoot (de la marca, sin medir) [33] | Ya tenemos cuenta y el script | Lo mismo que Modal; su arranque, sin prueba independiente |
| ~~Pod encendido~~ | · | · | · | · | **Descartado**: paga por existir |

En créditos de aura (coste × 0,92 × 3, a 0,05 € el crédito, `src/lib/bolsillo/precios.ts`): un retoque o una
separación en GPU propia sale a **1 crédito** (el mínimo); la separación por Demucs de fal, a unos **7**.

### Recomendación

1. **Ya:** retoques de un trozo y versiones por un alojado que cobre por segundo (fal si confirma las tareas de
   la 1.5; si no, Scenario), entrando como un `ProveedorDePistas` más (regla 6 de `CLAUDE.md`). Con poco volumen,
   cero infraestructura gana.
2. **Antes de abrir el puente a Compás:** un servicio propio en **Modal** con ACE-Step 1.5 (base y turbo) y
   HTDemucs en el mismo contenedor, a cero cuando no se usa, **una sola máquina como máximo** y un tope de gasto
   al mes en su panel. Es lo único que da `lego`, separar barato y el LoRA del artista. Prueba de entrada: 20
   canciones y 20 separaciones medidas (coste, segundos en frío y en caliente); calculo que cuesta menos de 1 €.
3. **RunPod Serverless** solo si Modal falla en algo concreto: hace lo mismo y ya tenemos cuenta.
4. **El pod de hoy se apaga y se borra** (con su disco) cuando el servicio nuevo pase la prueba.

---

## 3. Las skills de música

### 3.a Las de Víctor (aura Storage, buscado el 28-nov)

Busqué por contenido y por nombre: estilos, géneros, Bonito Sound, Jaleo Sound, Lady Jarana, Cataleya, rumba,
flamenco, Lyria, Suno, prompts de música y las skills suyas (`aura_skill_list` con `soloSuyas`: 46, ninguna de
música). Y en Drive, por si acaso. **No aparece ninguna skill de estilos musicales escrita por él.** Ojo: aura
Storage avisa de que pasa de 800 fichas y las más viejas no salen en los listados, y una de sus cuentas de Claude
se cerró el 25-nov (`report-traspaso-personal-sesion-claude-31-oct-a-25-nov-2026-cuenta-info`): pudieron vivir
ahí. **Hay que preguntarle dónde están** (decisión 4).

Lo que sí hay y sirve para el Brain de música:

| Id | Qué es | Para qué sirve aquí |
|---|---|---|
| `context-lady-jarana-ficha-de-la-banda-que-es-formaciones-material-y-dond` | Su banda: rumba y rock desde Barcelona; él a la voz y la guitarra española | Semilla de su gusto (rumba, guitarra española, trompeta, cajón) |
| `context-cataleya-ficha-del-proyecto-quien-es-formato-material-y-marca-pe` | El proyecto con Mafe: rumba, latino, flamenco, bolero, pop y clásicos en inglés, más de 180 temas | Semilla de gusto y de idiomas |
| `context-repertorio-y-tonos-la-fuente-es-la-bbdd-canciones-master-de-driv` | Su repertorio con tonos, en la «BBDD Canciones Master» de Drive | **La mejor fuente de su gusto real** (y el repertorio clasificado de Notion «Música / ordenar / Mis canciones») |
| `context-donde-vive-el-repertorio-11-nov-2026` | Dónde trabaja el repertorio (Musikeeo) | Ídem |
| `context-musicos-habituales-que-toca-cada-uno-y-que-pide-en-el-rider` | Con quién toca | Instrumentos de su mundo |
| `decision-musikeeo-colores-logos-y-columnas-propias-del-cancionero-en-un-d` | El cancionero guarda el estilo de cada canción | Un catálogo de estilos ya etiquetado por él |
| `decision-firma-sonora-y-cierre-fijo-de-los-videos-de-aura-studio-la-firma` | La firma de aura Studio: rock espacial a 127 BPM; descartó las campanas de cristal («no dice nada») | Un gusto suyo dicho con sus palabras |
| `decision-musica-de-los-videos-de-artiverse-instrumentos-grabados-no-sinte` | Música sintetizada en código: «un truño»; con instrumentos grabados, «mucho mejor» | Un rasgo: instrumentos de verdad, nada de síntesis plana |
| `context-paule-ficha-de-artista-y-material` · `context-sa-pena-ficha-de-artista` | Artistas reales de Bonito Sound | **Solo como límite**: no se imitan (0029) |
| `audio-musica-para-video` · `cine-sonido` · `audio-mezcla-para-redes` · `reels-tendencias-y-audios` · `playbook-videoclip` | Skills de la casa (aura-project-2) | Oficio general de describir música; base del pack nuevo |
| `skill-audio-mixing-mastering` · `skill-mobile-native-emil-kowalski` · `skill-equipo-spotify-el-equipo-de-aura-music-de-bolsillo` | Las de aura Music | Ya en uso |
| `skill-buscar-skills-el-buscador-de-skills-de-la-casa` · `skill-find-skills-vercel-labs-skills` | El buscador | El método de 3.b |
| `report-skills-para-aura-music-de-bolsillo-busqueda-del-27-nov-2026` | La búsqueda del 27-nov | No se repite: se amplía abajo |

### 3.b Las públicas (skills.sh, 28-nov), ampliando la del 27-nov

Consultas: music theory, harmony, songwriting, lyrics, music production, chord, arrangement, genre, music prompt,
music composition, flamenco, rumba, latin, jazz, lofi, ambient, sleep music, recommendation, playlist, stem
separation, demucs, creativity, mood. Licencia leída en el `LICENSE` de cada repo (raw.githubusercontent).
Instalaciones de skills.sh ese día.

| Skill | Instalaciones | Licencia | Qué se coge | Veredicto |
|---|---|---|---|---|
| **`jtydhr88/music-composition-skills`** (29 skills; Terry Jia; sacadas de 50 libros de orquestación, armonía, forma y estilo y de 62 arreglos medidos) | 43-74 cada una | **MIT** | `mc-ai-tell-audit`: **los 14 vicios por defecto que hacen que una canción suene a IA** (secciones todas de 8 compases, energía que solo sube, la misma instrumentación de principio a fin, un solo bucle de acordes, rellenos siempre cada 4, ningún gancho que no sea la voz, dinámica aplastada…), cuáles se miden con la máquina y cuáles con el oído. La idea de **una hoja de arreglo** (tono, tempo, mapa de secciones, quién entra y sale, curva de energía) que se compila al modelo y contra la que se juzga lo que vuelve. `mc-style-latin` (la clave como gramática; afrocubano, brasileño y caribeño no se mezclan) | **Adaptar**: es la respuesta a «suenan super IA». El cuerpo está en chino; se reescribe en castellano con su crédito |
| **`jtydhr88/lyric-writing-skills`** (17 skills) | `lw-rap` 37 | **MIT** | La hoja de letra: qué dice la canción, a quién, en qué momento, el objeto que la atraviesa, sílabas y acento de cada verso | **Leer y adaptar la idea**: su capa de idioma no tiene castellano; esa la escribimos nosotros |
| **`vocaler-ai/music-skills`** (≈ 30: `mood-to-music`, `genre-translator`, `music-prompt-engineer`, `prosody-checker`, `chord-progression-builder`, `instrument-selector`…) | 9-13 cada una | **MIT** | `mood-to-music`: de un sentimiento o una escena a tempo, modo, instrumentos y textura **sin interrogar a nadie**. `genre-translator`: de «como tal artista» a rasgos que un modelo entiende sin nombrar al artista. Su `references/models.md` (revisado el 17-nov-2026) dice qué espera cada modelo: Lyria 3 Pro y 3.5 siguen marcas de tiempo `[00:00]`, Lyria no tiene campo negativo, Eleven usa planes por secciones, MiniMax Music 3 pide `##` antes de cada subida | **Adaptar** `mood-to-music` y `genre-translator`; `models.md` solo como referencia y comprobando cada dato (pocas instalaciones) |
| **`nunaught/suno-songwriting-skill`** | 197 | **Apache-2.0** | El bucle de preguntas: un registro de lo que ya se sabe, una puerta de «ya hay bastante» y la excepción de boceto rápido. Es lo que la charla de Crear no hacía (el traspaso del 28-nov: «no acumula») | **Adaptar la mecánica**, sin lo de Suno |
| **`scenario-labs/skills` · `scenario-ace-step`** | 1.079 | **MIT** | El mapa de las tareas de ACE-Step 1.5: fuerza del `cover`, `repaint` de una sección, añadir capa, completar, separar, turbo frente a calidad | **Leer** para el motor de F3 (y como proveedor posible) |
| `nousresearch/hermes-agent` · `songwriting-and-ai-music` | 699 | MIT | Estructuras de canción, rima y prosodia básica | Leer (ya estaba «sin leer» el 27-nov: leída, es correcta y general) |
| `altshiftstudio/skills` · `creativity` | 162 | MIT | Descartar lo obvio antes de proponer (muestreo verbalizado) | Adaptar la idea para «Sorpréndeme» |
| `cnemri/programmatic-music-skill` | 27 | MIT | Componer y reestilizar en notas con music21 (sale con «flamenco») | Leer para Compás, no para bolsillo |
| `kennethreitz/pytheory-skill` | 12 | MIT | Teoría en código | Leer para Compás |
| `sjy051/music-composition` | 422 | CC BY 4.0 (textos) | Composición | Sin leer el cuerpo; usable con crédito |
| `calesthio/generative-media-skills` · `audioshake-stem-separation` | 165 | MIT | Separar con AudioShake (de pago) | Leer si se mira AudioShake |
| `ace-step/ace-step-1.5` · `acestep-songwriting` | 232 | MIT | Ya en el informe del 27-nov | Se mantiene: adaptar |
| `openmontageinc/openmontage` (`lyria`, `acestep`) | 1.505 / 1.800 | **AGPL-3.0** | · | **Descartada** por licencia |
| `ace-step/ace-step-daw` · `music-theory-engine` | 14 | **AGPL-3.0** | · | **Descartada** por licencia |
| `jwynia/agent-skills` · `lyric-diagnostic` | 556 | sin LICENSE | · | **Descartada** |
| `danielrosehill/claude-audio-production-plugin`, `ace-step/ace-step-skills`, `endo-ly/harmonic-orbit`, `frankxai/agentic-music-producer-os`, `minimax-ai/minimax-music3` | · | sin LICENSE | · | **Descartadas** (la de MiniMax, solo leer) |
| `adamos486/skills` · `song-lyrics` | 337 | MIT | Casi solo citas de letras ajenas | **Descartada** |
| `prime-skills/.../elevenlabs-music-generation`, `layerai/skills/layer-audio`, `skyworkai/.../skywork-music-maker` | 390.949 / 5.679 / 350 | sin mirar / MIT / MIT | Envoltorios de la API de otro | Descartadas: no traen oficio |

**No hay ninguna skill pública seria de rumba, flamenco ni bolero, ni de letra en castellano.** Esa es la parte
que tiene que ser de la casa, y la que mejor puede escribir Víctor, que toca esa música.

### 3.c El pack «musica» que se propone (skills de la casa)

En `aura-project-2/skills-de-aura/musica/<name>/SKILL.md`, con el formato de `COMO-SE-ESCRIBE.md` (tesis, decisiones,
pasos, un prompt corto, `## Trampas`, `## Descartado`) y crédito a las de 3.b de donde salga algo.

| Skill | Sale de |
|---|---|
| `musica-kit-cancion` · el kit (las guías en orden, como `web-kit-landing`) | La casa |
| `musica-que-no-suene-a-ia` · los vicios por defecto y cómo pedir lo contrario en cada motor | `mc-ai-tell-audit` (MIT) |
| `musica-del-momento-al-sonido` · de «para limpiar la casa» o «rayado» a tempo, modo, instrumentos y energía | `mood-to-music` (MIT) |
| `musica-artista-a-rasgos` · de «como X» a rasgos, sin que el nombre llegue nunca al modelo | `genre-translator` (MIT) + la regla de 0029 |
| `musica-receta-por-secciones` · la hoja de arreglo ligera: secciones con tiempos, curva de energía, quién entra y sale; compilada a marcas `[00:00]` de Lyria, al plan de Eleven y a las etiquetas de ACE-Step | `mc-arrangement-arch` + `models.md` |
| `musica-preguntar-sin-formulario` · lo que ya se sabe, una pregunta cada vez, cuándo dejar de preguntar | `suno-songwriting` (Apache-2.0) |
| `musica-letra-en-castellano` · prosodia española: el acento del verso en la fuerte, sinalefa, rima asonante, 6-10 sílabas | La casa (no hay pública) |
| `musica-estilo-rumba-catalana` · `musica-estilo-flamenco-y-rumba-flamenca` · `musica-estilo-bolero-y-latino` · `musica-estilo-funk-con-jazz` · `musica-estilo-lofi-y-chill` | La casa **con Víctor** (y `mc-style-latin` para la clave) |
| `musica-paisaje-para-dormir` · `musica-paisaje-para-concentrarse` · `musica-para-limpiar-la-casa` | La casa + asiento 9 del equipo (lo que se puede decir y lo que no) |
| `musica-playlist-con-hilo` · el plan con porqué por canción | `minimax-music-playlist` (MIT, 27-nov) |
| `musica-armonia-para-quien-escucha` · progresiones por emoción y un puente que salga del bucle | `mc-harmony`, `mc-progressions` |
| `musica-sorprendeme` · tirar lo obvio antes de proponer | `creativity` (MIT) |
| `musica-motores` · qué motor para qué y cómo se le habla a cada uno | `models.md` comprobado + `src/lib/bolsillo/motores.ts` |

---

## 4. Cómo se monta (en prosa, sin código)

### 4.a El Brain de música

**Qué guarda.** Cinco cajones, todos con su origen escrito (lo dijiste tú, lo dedujo aura, lo trajo otra aura):

1. **Gustos**: estilos, épocas, instrumentos, voces, idiomas y lo que no quieres nunca («sin trompeta», «nada de
   autotune»). Los artistas que te gustan se guardan **traducidos a rasgos** («rumba de guitarra con ventilador,
   palmas a contratiempo, voz masculina rota»): el nombre se queda en tu ficha para que lo reconozcas, pero nunca
   viaja al modelo de música.
2. **Lo que haces**: lo que te quedas, lo que descartas, cada retoque y su motivo, lo que escuchas entero, lo que
   saltas y lo que repites. Es la señal más fiable: lo que haces pesa más que lo que dices.
3. **Momentos**: dormir, currar, limpiar la casa, concentrarte, correr, cenar con amigos… con la hora a la que
   sueles pedirlos y la receta que te funcionó en cada uno («los sábados a las 11, funk para limpiar a 118 BPM»).
4. **Tus artistas** (el ADN que ya existe en `src/lib/bolsillo/artistas/`).
5. **Lecciones**: frases que aura saca de todo lo anterior («cuando pides chill te quedas con bossa, no con
   lo-fi»), con la regla de aura Studio para que aprender no sea adivinar (`api/_aprendeRegla.ts`): lo repetido o
   dicho como regla queda **activo**, lo de una vez es una **propuesta**, si choca con otra **eliges tú**, a los 90
   días sin uso **se duerme**, nada se borra y lo que deshaces no vuelve. Se usa la misma regla, copiada y vigilada
   por un test, como ya hace el MCP.

**Dónde.** Primero en el móvil (IndexedDB, como la biblioteca) y una copia en tu cuenta en
`users/{uid}/auraMusic/cerebro`, que cae en el comodín del dueño de las reglas de aura (nada que desplegar). Se ve
y se borra en una pantalla («Lo que aura sabe de tu música»), como el cerebro del productor de Compás.

**La regla de salud (no se discute).** «Migraña», «ansiedad» o «no duermo» son datos de salud (RGPD, art. 9).
Aura **no deduce ni etiqueta** ninguna condición: si tú llamas a un momento «la de la migraña», ese es su nombre y
solo vive en el móvil y en tu copia privada; al modelo de música le llega «lenta, sin voz, piano y pad cálido»,
nunca el porqué; no se sube al Brain general de aura; y aura Music no lee nada de aura Health. Borrar una canción
borra lo que el cerebro sacó de ella.

**Cómo lo lee la charla.** No entra entero: en cada turno va **un resumen de unas líneas** (lo activo de tus gustos,
el momento que encaja con la hora y lo que pides, y las 3-4 lecciones que tocan), igual que el productor de
Compás manda el suyo. Así la segunda vez pregunta menos: *«¿La de siempre para limpiar, o probamos otra?»*

**Y con las demás auras («aprovechar todas»).**
- **Lee** de aura Brain, con tu permiso la primera vez, lo que ya dice de tu música (las fichas de 3.a: tu banda,
  tu repertorio, tus descartes) para arrancar con gusto y no con un formulario.
- **Escribe** en aura Brain una sola ficha de resumen, «Tu música» (`personal/musica/gustos`), sin nada de salud,
  para que el chat de aura y el MCP sepan lo que te gusta. Lo escribe aura Music y se puede deshacer.
- **Mira la agenda** (aura Tasks) solo para el momento: un bloque de foco a las 10 es una buena hora para
  proponerte la de concentrarte. No lee el diario, ni las notas, ni el dinero, ni la salud.
- **Importa** lo que ya hiciste en Music Studio (`importar/deAuraStudio.ts` ya existe).

### 4.b «La misma aura que aura PC», sin duplicarla

**Qué significa «la misma».** La misma persona (su voz, su personaje, su forma de hablar), el mismo Brain, las mismas
skills, el mismo monedero y la misma cuenta. **No** significa montar en aura Music el chat entero de aura Studio:
`useAura.ts` son 2.810 líneas, el prompt fijo ronda 135.000 caracteres y viajan cerca de 170 herramientas en cada
vuelta. Llamar a ese chat para pedir una canción es lo que tardaba más de 45 segundos (traspaso del 28-nov) y lo
que dejaba la charla en modo botones.

**Por qué tardaba** (lo que se ve en el código, sin medirlo de nuevo): `/api/aura` es un proxy fino a Anthropic,
pero la charla iba con `gemini-flash-latest` sin streaming; con Gemini sin cuota, `api/aura.ts` cae por la cadena
gratis (Flash-Lite, NVIDIA, Kimi) y solo al final a Claude. Cada salto es espera. No es que aura Studio sea lento:
es la ruta.

**La propuesta.**
1. **La charla de música se queda en el servidor de aura Music** (`charlaServidor.ts`, ya hecha), con Claude
   directo, en streaming, un sistema corto y cacheado, y salida validada campo a campo. Es un motor pequeño y
   especializado, y así tiene que ser.
2. **Lo que se comparte son las piezas, no el chat**, con el patrón que aura ya usa con el MCP: copias exactas
   vigiladas por un test de huella. Se copian la regla de aprender (`_aprendeRegla.ts`), el índice del pack
   «musica» y su relevancia (`src/skills/relevancia.ts`), el lector de skills en formato SKILL.md
   (`src/skills/skillMd.ts`) y la frase de la voz de aura.
3. **El Brain de aura se lee por su único lector**, el de aura-mcp (`storage/paths.ts`), llamado desde el servidor
   de aura Music con la sesión de quien pide. Hay que comprobar que el MCP acepta el token de Firebase de la cuenta
   (el PLAN-MAESTRO, parte D, dice que «lo aceptaría»: no está probado).
4. **El dinero, en el monedero de aura.** Hoy la charla la paga aura Music (lo dice `charlaServidor.ts`). Hasta
   abrir, sigue así con sus topes; al abrir, cada turno se cobra del monedero con el mismo cobro por tokens que usa
   aura Studio (decisión 2).
5. **El personaje** (la cabecita de aura, que ya está en el chat de bolsillo, 0031) y la voz son los mismos.

### 4.c Las skills de música como DATO

- **El formato es el SKILL.md de aura** (`src/skills/skillMd.ts`: `name`, `description` que empieza por «Cuando…»,
  `metadata` con `nombre`, `pack`, `etiquetas`, `modelos`, `fuente`, `licencia`). Las de Víctor entran tal cual,
  sin reescribirlas, y salen igual.
- **Un pack nuevo, `musica`**, en `src/skills/casa/packs.ts` (con su copia vigilada en `aura-mcp/src/skillsDeAura.ts`),
  las skills en `skills-de-aura/musica/` y `npm run skills:indice` y `skills:mcp` para el índice y el MCP. Con eso
  las lee también el chat de aura Studio y cualquier Claude conectado al MCP.
- **En aura Music**: el índice entra en la charla (id, nombre y «cuándo», nunca el cuerpo: un prompt corto es un
  prompt rápido) y el cuerpo de 1-3 skills se carga solo si encaja con lo que pides y con el momento. Una copia del
  índice generada en el build, vigilada por huella contra aura-project-2.
- **Las suyas** (cuando aparezcan): se suben en Cerebro → Skills de aura Studio (SKILL.md suelto, varios o un .zip)
  y quedan como **suyas** (sus skills y su uso son de quien escribe, `users/{uid}/auraSkillsUso`).
- **Las que crea aura sobre sus gustos.** Dos niveles, y nunca se aplica nada solo:
  1. **Lecciones** del Brain de música (4.a), que se proponen y se activan con la regla de aprender.
  2. Cuando varias lecciones del mismo estilo se repiten (por ejemplo, tres canciones guardadas de rumba lenta con
     los mismos rasgos), aura **propone una skill personal**: *«Tu rumba: 92-98 BPM, guitarra española con
     ventilador, palmas a contratiempo, sin trompeta. ¿La guardo como tu estilo?»*. Con su sí se guarda en aura
     Storage como skill suya (`aura_skill_save`), se ve en Cerebro → Skills y se borra cuando quiera. Es el mismo
     principio que el sueño del Brain de aura: **propone, nunca aplica solo**.

### 4.d El puente a Compás

Bolsillo y Compás viven en el mismo repo y comparten cuenta, nube y motor de audio: el puente es interno.

1. **«Llevar al estudio»** en la pantalla de una canción: crea una idea de Compás con la canción como **pista de
   referencia** y con su tempo y su tonalidad (de la receta o del oído del músico, `src/lib/musico/`).
2. **«Separar en pistas»**: voz, batería, bajo y el resto, por el servicio de F3. Cada pista se guarda en IndexedDB
   **como una pista más** (regla 5) y la separación ocurre **antes** de tocar, nunca mientras suena (regla 1).
3. **Grabar encima** con la claqueta al tempo de la canción, como cualquier toma.
4. **Añadir un instrumento con IA**: el músico de sesión de siempre (al momento o con ACE-Step `lego`), con la
   canción como contexto.
5. **«Volver al bolsillo»**: la mezcla vuelve como una **versión nueva** de la canción («v4 · con tu guitarra»),
   en su fila de versiones. La original no se toca.
6. **Límite legal:** solo con canciones tuyas (las de aura o ficheros que sean tuyos). Nada de traer canciones
   del catálogo de otros para separarlas.
7. **El color:** en el estudio sigue mandando la regla 3 (ámbar = máquina); en bolsillo, la marca de aura (0031).

### 4.e Voz

- **Primero dictar** (F5a): un botón de micro en la caja de Crear que transcribe en el servidor y deja el texto en
  la charla, con la música bajando de volumen mientras hablas. Barato y sin sorpresas en el iPhone.
- **Después, hablar de verdad** (F5b): la llamada en tiempo real que ya existe en aura Studio (`gpt-realtime`,
  `RealtimeVoiceOverlay.tsx`, cobrada por minutos por adelantado), con dos herramientas solo: «proponer la receta»
  y «crear» (con el precio dicho antes del sí, como siempre). Mientras suena una canción, la llamada la pausa: el
  cancelador de eco no quita la música de los altavoces.
- La voz es la de aura (la misma que en aura Studio); en el modo cuidado, más baja y más lenta.

### 4.f El widget en aura PC

- **Dónde:** el personaje flotante de aura (`src/aura/companion/` de aura-project-2) o una tarjeta pequeña junto a
  él, en el escritorio. (Hay otro «aura PC», el agente local `aura-voz`, que ya tiene rutinas y avisos: puede
  decirlo por voz; ver decisión 6.)
- **Qué dice:** *«¿Te apetece esto?»* con **una** canción o playlist **de tu biblioteca** (gratis) y su motivo en
  una frase («tienes foco hasta las 12 y esta es la que te quedaste para currar»). Botones: Ponla · Otra · Ahora no.
  Nunca genera nada sin preguntar y con su precio.
- **Cuándo:** con la hora del día, un bloque de foco de la agenda o el momento que sueles pedir a esa hora. Como
  mucho dos veces al día, nunca encima de una llamada, y «Ahora no» dura el resto del día.
- **Cómo:** aura Music escribe sus sugerencias en `users/{uid}/auraMusic/sugerencias` (pocas, con caducidad) y aura
  PC solo las lee y las toca con un `<audio>`: el audio ya vive en el Storage de aura, que su web ya puede leer.
- **Los «moods»**: el mood lo dices tú («estoy rayado», «me apetece bailar») o sale del momento (hora, agenda). **No
  se deduce de nada de salud** ni de lo que escribes en otras auras.

---

## 5. Por fases

Cada fase con su criterio de «hecho». Ninguna se da por hecha sin probarla en su iPhone.

| Fase | Qué | Coste de IA | Hecho cuando |
|---|---|---|---|
| **F0 · Arreglar lo que hay** | La charla de Crear con Claude en streaming (el arreglo a medias del traspaso), que acumule la receta, y la primera canción real con su cuenta (P0 de la revisión del 28-nov) | Céntimos | Pide «flamenco pero chill» en tres turnos y la receta tiene las dos cosas; la canción llega, suena y se guarda en su iPhone |
| **F1 · El Brain de música** | Los cinco cajones, la pantalla para verlo y borrarlo, tres toques de gusto la primera vez, semillas de aura Brain con su permiso, la regla de salud con su test | 0 | La segunda vez que pide «para limpiar» le propone la de siempre en una frase; puede ver y borrar cada cosa |
| **F2 · El pack «musica»** | Las 12-15 skills de 3.c (estilos con Víctor), el índice en la charla, las suyas importadas | Céntimos | **Escucha a ciegas**: 10 canciones con skills contra 10 sin ellas, mismo motor y misma petición; él prefiere las de skills en 7 o más |
| **F3 · El motor sin pod** | Retoques y versiones por un alojado; después, el servicio propio en Modal (ACE-Step + HTDemucs) con tope de gasto; apagar y borrar el pod | < 1 € la prueba | 20 retoques y 20 separaciones medidas (coste y segundos); 0 € en una semana sin usarlo |
| **F4 · El puente a Compás** | Llevar al estudio, separar, grabar encima, instrumento con IA, volver como versión | Lo de F3 | Coge una canción suya, le graba una guitarra y vuelve a su biblioteca como v2, sin red mientras toca |
| **F5 · Voz** | F5a dictar; F5b hablar en tiempo real | Por minuto en F5b | Pide una playlist entera hablando, con el precio dicho antes del sí |
| **F6 · El widget en aura PC** | La tarjeta «¿Te apetece esto?» con sugerencias de su biblioteca | 0 | En una semana le salen como mucho 2 al día, y pone al menos una |
| **F7 · Recomendar por mood** | Del mood o el momento a una de tu biblioteca primero, y si no hay, la propuesta de hacer una con su precio; playlists vivas con tope | Según uso | De 10 recomendaciones, se queda o pone al menos 6 |
| **F8 · Skills que aprende** | Aura propone sus skills personales de estilo | 0 | Acepta al menos una y la ve en Cerebro → Skills |

**Orden recomendado:** F0 → F1 → F2 → F3 → F4 → F6 → F5 → F7 → F8. El Brain y las skills (F1 y F2) son lo que más
cambia la experiencia, cuestan casi nada y van antes que nada de infraestructura. El motor sin pod (F3) va antes
que el puente porque el puente lo necesita. El widget va antes que la voz porque es más barato y crea hábito.

---

## 6. Lo que tiene que decidir Víctor

1. **El motor de retoques y separación.** *Recomiendo* alojado ya (fal o Scenario) y, antes del puente, un
   servicio propio en Modal a cero cuando no se usa. Y apagar y borrar el pod de RunPod en cuanto pase la prueba.
2. **Quién paga la charla.** *Recomiendo* que siga en el servidor de aura Music, gratis con sus topes, hasta abrir;
   al abrir, cobrada del monedero por turno (un céntimo y poco con Sonnet).
3. **Subir «Tu música» a aura Brain.** *Recomiendo* sí: una ficha de resumen, sin nada de salud, con su permiso la
   primera vez, para que el resto de auras sepan lo que te gusta.
4. **Sus skills de estilos.** No están en aura Storage ni las encontré en Drive. *Recomiendo* que me diga dónde
   viven (otra cuenta de Claude, un proyecto, Notion) o que las suba como SKILL.md en Cerebro → Skills; y que su
   repertorio de Notion y la «BBDD Canciones Master» sirvan de semilla de su gusto.
5. **Escribir con él los estilos de la casa** (rumba catalana, flamenco y rumba flamenca, bolero y latino, funk
   con jazz): *recomiendo* una sesión de 30 minutos de audios suyos describiendo cada uno; con eso se escriben.
6. **Dónde vive el widget.** *Recomiendo* el personaje flotante de la web de aura en el escritorio primero; el
   agente `aura-voz`, después, solo para decirlo por voz.
7. **La voz.** *Recomiendo* dictar primero y la llamada en tiempo real después.
8. **El plan Música** (pendiente desde 0029): sin él un oyente nuevo no puede pagar.

---

## 7. Fuentes

Leídas el 28-nov-2026. Las de terceros van como tales en la tabla.

1. Suno · alianza con Warner (25-nov-2025): https://about.suno.com/blog/wmg-partnership · Billboard: https://billboard.com/pro/suno-warner-music-sign-ai-licensing-deal-settle-lawsuit/
2. Modelos v6 licenciados (Warner, BMG, Believe): https://thenextweb.com/news/suno-v6-warner-bmg-believe-licensed-models
3. Suno · descargas: https://help.suno.com/en/articles/13876865 · Music Business Worldwide: https://www.musicbusinessworldwide.com/suno-limits-subscribers-downloads-per-month/
4. Precios de Suno 2026 (terceros): https://www.mindstudio.ai/blog/suno-v6-pricing-download-limits · https://www.activepieces.com/blog/suno-pricing-2026-free-pro-and-premier-compared.md
5. Apptopia sobre Suno: https://apptopia.com/en/insights/suno-shows-impressive-growth-remains-small/
6. Universal y Udio: https://www.musicbusinessworldwide.com/universal-music-settles-udio-lawsuit-strikes-deal-for-licensed-ai-music-platform
7. Digital Music News (29-oct-2025): https://www.digitalmusicnews.com/2025/10/29/umg-udio-deal-everything-we-know/
8. TechCrunch, ElevenMusic (2-abr-2026): https://techcrunch.com/2026/04/02/elevenlabs-releases-a-new-ai-powered-music-generation-app/
9. ElevenLabs, centro de ayuda: https://elevenlabs.io/docs/help-center/product/mobile-apps/eleven-music/do-i-need-to-pay-to-use-eleven-music.md
10. ElevenLabs, herramientas de Eleven Music (separar pistas): https://elevenlabs.io/blog/eleven-music-new-tools-for-exploring-editing-and-producing-music-with-ai
11. Mureka (invideo, ago-2026): https://invideo.io/blog/mureka-ai-music-generator/
12. Mureka O2 en WaveSpeed: https://wavespeed.ai/models/mureka-ai/mureka-o2/generate-song
13. MusicRadar, Google compra ProducerAI: https://www.musicradar.com/music-tech/google-acquires-producerai-an-ai-music-generator-that-can-create-customized-instruments-and-effects-in-your-browser
14. Producer.ai es Flow Music (tercero, oct-2026): https://sunowatermark.com/blog/producer-ai-review-2026/
15. Google, Lyria 3.5: https://blog.google/innovation-and-ai/models-and-research/google-labs/lyria-3-5/
16. Google, Lyria 3.5 en Gemini: https://blog.google/innovation-and-ai/products/gemini-app/better-tracks-lyria-gemini/
17. Lyria RealTime (experimental): https://ai.google.dev/gemini-api/docs/models/lyria-realtime-exp · precios de la API de Lyria (agregador, 11-sep-2026): https://benchlm.ai/media-pricing/lyria
18. 9to5Mac, el DJ en más países (7-may-2026): https://9to5mac.com/2026/05/07/spotifys-ai-powered-personal-dj-adds-support-for-more-countries-and-languages/
19. Music Business Worldwide, Spotify y Universal: https://www.musicbusinessworldwide.com/spotify-and-universal-music-group-strike-landmark-deal-to-let-fans-create-ai-covers-and-remixes-as-a-paid-premium-add-on/
20. Engadget, Kobalt se suma: https://engadget.com/2236313/spotify-has-roped-the-indie-pubisher-kobalt-into-its-ai-platform-for-covers-and-remixes
21. The Next Web (FT), principios de 2027: https://thenextweb.com/news/spotify-ai-remix-tool-2027-launch
22. Endel, precios por país (jul-2026): https://opentherank.com/productivity-pricing/endel/
23. Brain.fm, su blog: https://www.brain.fm/blog/is-brain-fm-worth-it-2026 · el estudio, en el dossier del equipo Spotify
24. BandLab SongStarter (tercero): https://jackrighteous.com/en-us/blogs/bandlab-guides/bandlab-ai-tools-explained-songstarter-splitter-automix-more
25. Digital Music News, Napster (28-ene-2026): https://www.digitalmusicnews.com/2026/01/28/napster-ai-music-creation-rollout/
26. Tom's Guide, Napster: https://www.tomsguide.com/ai/napster-is-back-and-its-new-ai-app-replaces-playlists-with-ai-artists · FOSS Force (feb-2026): https://fossforce.com/2026/02/the-wild-west-napster-is-gone-whats-left-is-an-ai-mall/
27. fal, ACE-Step 1.5: https://fal.ai/models/fal-ai/ace-step-1.5/api · versión 1: https://fal.ai/models/fal-ai/ace-step/audio-to-audio (precios por búsqueda; fal no abre desde esta sesión)
28. Modal, precios: https://modal.com/pricing (cifras por segundo de terceros que la citan)
29. fal, Demucs: https://fal.ai/models/fal-ai/demucs · separación de Mureka: https://fal.ai/models/mureka/api/song/stem
30. Scenario, `scenario-ace-step` (MIT): https://github.com/scenario-labs/skills
31. EmpirioLabs: https://empiriolabs.ai/models/ace-step-1.5-xl · RunComfy: https://www.runcomfy.com/models/acestep-ai/ace-step-1.5/text-to-audio
32. ACE-Step 1.5, el artículo: https://arxiv.org/abs/2602.00744
33. RunPod Serverless, precios: https://docs.runpod.io/serverless/pricing · https://runpod.io/product/serverless
34. Skills: https://github.com/jtydhr88/music-composition-skills · https://github.com/jtydhr88/lyric-writing-skills · https://github.com/vocaler-ai/music-skills · https://github.com/nunaught/suno-songwriting-skill · https://github.com/nousresearch/hermes-agent · https://github.com/altshiftstudio/skills · https://github.com/cnemri/programmatic-music-skill · registro: https://skills.sh/api/search
