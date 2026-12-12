# Biomecánica Lab — Modelo biomecánico

Actualizado: 21/11/2026 · Estado: borrador para revisión de Nico

Cómo se calcula la postura. Es la parte del proyecto que más importa que sea correcta: todo lo que se ve en pantalla sale de acá. Los valores están tomados de las tablas antropométricas de Winter y conviene que Nico los verifique contra su edición antes de pasarlos a `src/constants/`.

## Convenciones

- Unidades internas: metros, kilogramos relativos (fracción del peso corporal) y radianes. En pantalla: cm y grados.
- Ejes: **x** hacia adelante (hacia donde mira el modelo), **y** hacia arriba, **z** lateral (+z = derecha del modelo).
- Origen: el piso, con el tobillo en x = 0.
- El solver trabaja en el **plano sagital** (x, y). La escena 3D lo extiende a los dos lados en z de forma simétrica.

## Segmentos

Longitudes como fracción de la altura H (Winter).

| Segmento | Fracción de H | Notas |
| --- | --- | --- |
| Alto del tobillo | 0,039 | Del piso al centro articular del tobillo |
| Pie (largo) | 0,152 | Talón en −0,22·pie y punta en +0,78·pie respecto del tobillo |
| Tibia (tobillo → rodilla) | 0,246 | Filtro "Tibia" |
| Fémur (rodilla → cadera) | 0,245 | Filtro "Fémur" |
| Torso (cadera → hombro) | 0,288 | Filtro "Torso" |
| Cabeza + cuello (hombro → vértice) | 0,182 | Toma lo que sobra: 1 − 0,039 − tibia − fémur − torso |
| Brazo | 0,186 | Filtro "Brazo" |
| Antebrazo + mano | brazo × 1,05 | Hasta el centro de la mano |

**Mediopié**: 0,2 × largo del pie por delante del tobillo. Es la vertical que el solver usa como línea de equilibrio.

## Filtros y presets

Rangos y valores por defecto de los filtros: SPEC funcional, sección 3. Un valor fuera de rango se ajusta al límite más cercano; un valor que no es un número usa el de Winter.

Valores de los presets (los del prototipo aprobado). Lo que no figura queda como en Promedio.

| Preset | Fémur | Tibia | Torso | Otros |
| --- | --- | --- | --- | --- |
| Promedio (Winter) | 24,5 % | 24,6 % | 28,8 % | Altura 175 cm, brazo 18,6 %, dorsiflexión 35°, flexión de cadera 125°, isquios 85°, pelvis 0° |
| Fémur corto / torso largo | 21,5 % | | 31,8 % | |
| Fémur largo / torso corto | 27,5 % | | 25,8 % | |
| Tibia larga | 23,3 % | 27,0 % | 27,6 % | |
| Tobillo rígido | | | | Dorsiflexión 20° |
| Cadera / isquios limitados | | | | Flexión de cadera 100°, isquios 65° |
| Anteversión pélvica marcada | | | | Pelvis +14° |


## Masas segmentarias

Fracción del peso corporal y posición del centro de masa en el segmento.

| Segmento | Masa (ambos lados) | Centro de masa |
| --- | --- | --- |
| Pies | 0,029 | Mitad del pie (0,28·pie delante del tobillo) a la mitad del alto del tobillo |
| Piernas (tibia) | 0,093 | 0,433 desde la rodilla |
| Muslos | 0,200 | 0,433 desde la cadera |
| Tronco | 0,497 | Mitad entre cadera y hombro |
| Cabeza y cuello | 0,081 | Centro de la cabeza |
| Brazos | 0,056 | 0,436 desde el hombro |
| Antebrazos y manos | 0,044 | 0,682 desde el codo |

Centro de masa del sistema: `(Σ masa·posición + carga·barra) / (1 + carga)`, con la carga como fracción del peso corporal.

## Grados de libertad

| Ángulo | Símbolo | Definición |
| --- | --- | --- |
| Tibia | α | Desde la vertical, positivo con la rodilla hacia adelante. Aproxima la dorsiflexión con el pie apoyado |
| Muslo | ψ | Desde la vertical, positivo con la cadera detrás de la rodilla. 90° = muslo horizontal |
| Torso | β | Inclinación desde la vertical, positivo hacia adelante |
| Pelvis | tilt | Relativa al torso, positivo = anteversión |

Derivados: flexión de rodilla = α + ψ; flexión de cadera = ψ + β.

## Cinemática directa

Con el tobillo en (0, alto del tobillo):

- Rodilla = tobillo + tibia · (sen α, cos α).
- Cadera = rodilla + fémur · (−sen ψ, cos ψ).
- Hombro = cadera + torso · (sen β, cos β).
- Centro de la cabeza: la cabeza se inclina 0,55·β y su centro queda a (cabeza+cuello − 0,065·H) del hombro en esa dirección (valores del prototipo).

En 3D (E-02): las caderas están a ±0,05·H del plano medio y los hombros a ±(0,04 + 0,07)·H (borde medial de la escápula + articulación), valores del prototipo. Los brazos se resuelven con el IK de cada lado en espejo. Entre torso y muslo tiene que quedar un ángulo de al menos 20° (flexión de cadera ≤ 160°): por debajo, los volúmenes del torso y del muslo se cruzan.

Forma de los huesos (E-02.5): cada hueso se arma con piezas (diáfisis torneadas y relieves elipsoidales) en un sistema propio: a lo largo del hueso en fracción de su largo, y hacia adelante, hacia afuera y los radios en fracción de la altura H. Valores aproximados de la anatomía adulta para una persona de 1,75 m, solo de representación (no entran al motor):

| Hueso | Piezas y medidas principales |
| --- | --- |
| Fémur | Cabeza de radio 0,0135·H centrada en la articulación de la cadera; cuello de 125° que lleva la diáfisis 0,028·H hacia afuera (offset femoral ≈ 4–5 cm); trocánter mayor y menor; cóndilos medial y lateral a ±0,011·H; diáfisis de ≈ 2,7 cm de diámetro |
| Rótula | Elipsoide de 0,012·H de alto, 0,022·H delante de la rodilla |
| Tibia y peroné | Meseta tibial de 0,048·H de ancho; tuberosidad tibial; maléolo medial; peroné 0,019·H por fuera y atrás, con cabeza y maléolo lateral más bajo que el medial; astrágalo en el tobillo |
| Húmero | Cabeza de radio 0,0125·H en el hombro; troquíter; epicóndilos lateral y medial (el medial más saliente) |
| Radio y cúbito | Olécranon detrás del codo; cúbito del lado del meñique y radio del lado del pulgar, con la cabeza del radio arriba y su extremo distal ensanchado |
| Pie | Calcáneo, bloque del mediopié (navicular, cuboides y cuñas), cinco metatarsianos con arco y cinco dedos (el hallux más grueso) |
| Mano | Carpo, cinco metacarpianos y falanges; el pulgar adelante y hacia adentro (agarre neutro, palma hacia el muslo) |

Pelvis, columna, tórax y cráneo (E-03), valores del prototipo en fracción de H. Se ubican en el sistema de la pelvis (origen en el centro de las caderas, girado β + inclinación pélvica) o del torso (girado β):

| Parte | Piezas y medidas principales |
| --- | --- |
| Pelvis | Alas ilíacas elipsoidales (0,05 × 0,036 × 0,009) a 0,06 del plano medio; acetábulo en la articulación de la cadera; ramas del pubis e isquion; sacro. EIAS en (adelante 0,038, arriba 0,05, afuera 0,068) y EIPS en (−0,05, 0,05, 0,025), con el color del modelo. Gira sobre las cabezas femorales |
| Columna | 24 vértebras (5 lumbares, 12 dorsales, 7 cervicales) sobre tres curvas de Bézier: sacro → T12 → C7 → base del cráneo. La flecha lumbar es (0,016 + 0,0011 por grado de inclinación pélvica)·H hacia adelante, así la lordosis crece con la anteversión y se aplana (o se invierte) con la retroversión; la dorsal es 0,028·H hacia atrás y la cervical 0,012·H hacia adelante |
| Tórax | 10 costillas en anillo (0,058 × 0,088 de semiejes, más chicas arriba y abajo), inclinadas 0,22 rad hacia adelante y abajo; esternón |
| Cintura escapular | Escápula plana de 5 puntos que sigue a `scapula` (borde medial a d de la columna, sube con el desplazamiento vertical y en protracción avanza sobre la parrilla); espina de la escápula, acromion y clavícula hasta el esternón |
| Cráneo | Bóveda (0,054 × 0,055 × 0,043), maxilar y mandíbula; se inclina 0,55 de β |

## Solvers

En todos el resultado es una postura en la que el centro de masa del sistema cae sobre el mediopié. Se resuelve por bisección (40 iteraciones, error menor a 0,1 mm), porque la posición del centro de masa es monótona en la variable que se busca.

### Sentadilla (barra alta, baja y frontal)

1. El recorrido define ψ: `ψ = p · profundidad`, con p de 0 (arriba) a 1 (abajo). De pie, la cadera se adelanta un poco (hasta −10° al inicio) para que la postura de arranque sea natural.
2. La tibia avanza con la profundidad hasta el tope de dorsiflexión: `α = min(αmax, αmax · sen(s·π/2) · k)`, con `s = min(1, ψ/100°)` y k = 1 (alta), 0,8 (baja), 1,15 (frontal).
3. Se busca β ∈ [−15°, 88°] tal que el centro de masa quede sobre el mediopié.
4. Posición de la barra respecto del hombro (u = eje del torso, atrás = perpendicular):
   - Alta: +0,012·H sobre u y 0,045·H atrás.
   - Baja: −0,03·H sobre u y 0,05·H atrás.
   - Frontal: +0,005·H sobre u y 0,055·H adelante.
5. Compensación pélvica: si ψ + β supera la flexión de cadera máxima, el exceso (hasta 30°) se resta de la inclinación pélvica. Es la retroversión al fondo.
6. Topes (D-23): β no puede superar (flexión de cadera máxima + 30°) − ψ. Si con ese tope el centro de masa sigue detrás del mediopié, la tibia avanza hasta la dorsiflexión máxima; si tampoco alcanza, se busca por bisección la mayor profundidad ψ que se puede equilibrar y la lectura avisa que no llega a la profundidad pedida. Así el torso nunca se pliega sobre el muslo (con fémur largo y barra baja, sin tope la flexión de cadera llegaba a 176°).
7. Hacia adelante no hay rescate: si aun con β = −15° el centro de masa queda delante del mediopié (por ejemplo, barra frontal con una carga de 3 veces el peso, o parámetros extremos con fémur corto y mucha dorsiflexión a más de 120° de muslo), el solver devuelve `solverStatus = fallsForward` en vez de una postura inventada. D-23 solo define el caso hacia atrás.

### Bisagra / RDL

1. El recorrido define β: `β = p · inclinación máxima`. La tibia casi no se mueve (α hasta 3°).
2. La barra baja pegada a las piernas sobre el mediopié: las manos van a la vertical del mediopié, a la distancia del largo del brazo desde el hombro.
3. Se busca ψ ∈ [−15°, 100°] (cuánto va la cadera hacia atrás) para equilibrar.
4. Compensación lumbar: si ψ + β supera el límite de isquios, el exceso (hasta 35°) se resta de la inclinación pélvica.

### Pelvis

De pie (ψ = 0, β = 0), se busca α para que el centro de masa caiga sobre el mediopié. La inclinación pélvica oscila: `tilt = reposo + amplitud · (1 − 2p)`.

### Escápulas

De pie. El borde medial está a d de la columna, 0,04·H en posición neutra (≈7 cm en 175 cm).

- Retracción/protracción: `d = 0,04·H + a · lerp(+0,02·H, −0,016·H, p)` (≈10,5 cm protraída, ≈4,2 cm retraída).
- Elevación/depresión: desplazamiento vertical `a · lerp(−0,015·H, +0,03·H, p)`.
- La articulación del hombro está a d + 0,07·H del centro; en protracción la escápula avanza sobre la parrilla en proporción a cuánto se separa.

### Brazos

Cinemática inversa de dos segmentos en 3D, con un vector de polo que decide hacia dónde apunta el codo: abajo y atrás con barra trasera, adelante y arriba con barra frontal, atrás en la bisagra y colgando. Agarre (mitad del ancho, en H): alta 0,24, baja 0,20, frontal 0,115, colgando 0,11. En la bisagra se usa el mismo ancho que colgando (0,11). Vectores de polo (x, y, z), los del prototipo: barra alta y baja (−0,5, −1, 0,4); frontal (1, 0,5, 0,4); bisagra (−1, 0, 0,3); colgando (−1, 0, 0,2). Colgando, la mano apunta al 99 % del largo del brazo debajo del hombro y 0,01·H hacia afuera. Si el objetivo queda fuera de alcance, el brazo se extiende hacia él sin estirar los segmentos.

## Lecturas

- **Brazo de momento** de cadera y rodilla: distancia horizontal entre la articulación y la vertical del mediopié. Es la simplificación de entrenador: con la barra sobre el mediopié, esa vertical es la línea de la carga.
- **Ratio cadera / rodilla**: cociente de los dos brazos de momento.
- **Profundidad**: bajo el paralelo cuando el centro de la cadera queda por debajo del de la rodilla.

## Simplificaciones conocidas

Están a la vista para que Nico decida cuáles hay que mejorar.

1. Todo el cálculo es sagital y simétrico: no hay stance ancho, rotación de cadera, valgo ni asimetrías.
2. El torso es rígido entre cadera y hombro. La curva lumbar se dibuja según la inclinación pélvica, pero no cambia el cálculo del equilibrio.
3. El avance de la rodilla sigue una curva fija hasta el tope de dorsiflexión. No sale de minimizar un costo (por ejemplo, esfuerzo o torque).
4. El equilibrio es estático (cuasiestático): no hay aceleraciones.
5. La compensación pélvica es solo geométrica: el exceso de flexión se pasa a la pelvis sin modelar la lumbar vértebra por vértebra.
6. La activación muscular es una tabla cualitativa por ejercicio, fase y postura, no un modelo de fuerzas.
7. La escápula tiene un modelo simple de deslizamiento sobre un elipsoide.

## Referencias

- Winter, D. A. *Biomechanics and Motor Control of Human Movement*, 4.ª ed. (2009), tablas de antropometría segmentaria (longitudes, masas y centros de masa).
- Dempster, W. T. (1955), estudios de segmentos corporales en los que se basan las tablas de Winter.
