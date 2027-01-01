# Decisiones

Toda decisión de diseño o arquitectura la toma Nico. Este archivo registra las tomadas, las pendientes y las descartadas. Una feature con una decisión pendiente en `bloqueado_por` (ver `feature_list.json`) no se empieza hasta que esa decisión esté tomada.

## Tomadas

| ID | Tema | Decisión |
| --- | --- | --- |
| — | Qué es | Web basada en animaciones con distintos modelos de personas, filtros anatómicos que respetan la anatomía real y movimientos programables para explicar patrones de ejercicios |
| — | Casos de partida | Sentadilla con fémur corto vs largo, retroversión pélvica, retracción escapular y "todo lo necesario para entrenar gente" |
| — | Vista | El modelo se rota en 3D y se ve desde cualquier posición |
| — | Prototipo | El prototipo es la base aprobada ("me parece excelente") |
| — | Capas | Ver músculos en vez de huesos y marcar en rojo los músculos involucrados en el ejercicio |
| — | Forma de trabajo | La misma metodología que Etha Joyas: `feature_list.json`, una feature atómica por PR, evidencia en `evidence/pr-<número>/` y en la descripción del PR, tests. Ver `flujo-de-trabajo.md` |
| — | Ubicación | Carpeta propia en Documents (`Biomecanica Lab`) con repositorio de Git |
| — | Versiones | No hay v1, v1.5 ni v2: el producto se desarrolla de principio a fin en una sola versión |
| — | Tipo de sitio | Sitio público donde la gente lo usa para hacer demostraciones. Sin cuentas, perfiles de alumnos ni links compartibles |
| — | Base de datos | No hay: el sitio no guarda nada en un servidor |
| — | Idiomas | Español e inglés, con archivos `es.json` y `en.json`. Una librería detecta el idioma y un desplegable permite cambiarlo |
| D-07 | Librería de i18n | i18next + i18next-browser-languagedetector (elegida por Claude a pedido de Nico) |
| — | Diseño de código | Componentes de frontend y de backend (si lo hubiera) modulares, con principios SOLID y buenas prácticas |
| — | Tests | Prueban los criterios definidos en los SPEC, no tests genéricos. Caso feliz y caso triste por criterio |
| — | Responsive | Se usa en teléfono y en computadora, con una UI amigable y fácil de usar |
| D-16 | Nombre del repo | `Kyuoraku/Biomecanica-engine` (https://github.com/Kyuoraku/Biomecanica-engine) |
| D-17 | Visibilidad y licencia del repo | Público, con `main` protegida: todo entra por PR. Licencia MIT para el código; si más adelante se usa una malla CC BY-SA (D-03), esa malla va con su propia licencia |
| D-01 | Framework de frontend y manejo de estado | Vite + React + TypeScript; Zustand. Sin SSR |
| D-08 | Herramientas de calidad | pnpm, Vitest, Playwright y Biome. CI en GitHub Actions como check obligatorio de `main` |
| D-05 | Hosting | Netlify, plan gratuito, deploy desde `main` |
| D-02 | Motor 3D | Three.js directo, encapsulado en `src/scene/` |
| D-03 | Representación del cuerpo | Arrancar con el esqueleto procedural del prototipo y evaluar después una malla anatómica con rig, revisando la licencia (las CC BY-SA obligan a liberar lo derivado) |
| D-10 | Formato de ejercicio como datos | JSON con tipo de solver, recorrido, carga por defecto, vista de cámara, claves de texto y tabla de músculos |
| D-11 | Tabla de activación muscular | Nico valida la tabla por ejercicio y fase. Se distingue concéntrico, excéntrico e isométrico |
| D-12 | Movimientos fuera del plano sagital | Se amplía el solver para stance, valgo, rotaciones y ejercicios unilaterales |
| D-15 | Ejercicios adicionales y su orden | Peso muerto convencional, hip thrust, press banca, press militar, remo, dominada, zancada |
| D-19 | Librería de estilos | Tailwind |
| D-20 | Criterio de equilibrio en tirones desde el piso | Barra sobre el mediopié y centro de masa del sistema dentro del pie (no exactamente sobre el mediopié). "Powerlifting" = convencional de competencia |
| — | Paso a paso del peso muerto | Mostrar la técnica por pasos con la misma animación, avanzando a mano o en automático (X-07) |
| — | Sugerencias y peticiones | Botón abajo a la derecha "Enviar sugerencias / peticiones" que abre un formulario en pestaña nueva: mensaje de hasta 1000 caracteres (no vacío ni solo espacios), nombre y email opcionales. Se guarda en una tabla nueva (U-07) |
| D-21 | Dónde se guardan las sugerencias | Supabase: una función de Netlify recibe el formulario y escribe en una tabla de Supabase. La clave de Supabase vive en las variables de entorno de Netlify, nunca en el repo |
| — | Terminología | Cada paso o indicación técnica se muestra en lenguaje simple y además con su término técnico. A futuro, una wiki de terminología que muestre cada término con su movimiento correcto (W-01) |
| — | Evidencia por PR | Desde el 04/12/2026: capturas en `evidence/pr-<número>/` y adjuntas en la descripción del PR. Un solo PR abierto a la vez; el siguiente arranca apenas se mergea el anterior. Claude se suscribe a cada PR para atender comentarios |
| — | Actores | Por defecto se muestra un solo actor; un botón agrega otro, con sus propias características (U-10) |
| D-23 | Topes reales en la sentadilla | La flexión de cadera nunca pasa el máximo del modelo más 30° de retroversión. Si para equilibrar haría falta más, primero se usa la dorsiflexión que queda libre y, si no alcanza, el modelo baja menos y se avisa "No llega a esa profundidad". Vale para el prototipo (P-01) y para el motor (B-05) |
| — | Contexto para continuar | Un proyecto en la web de Claude con todo el contexto para seguir el desarrollo en un hilo |

## Pendientes

| ID | Tema | Quién | Sugerencia de Claude | Bloquea |
| --- | --- | --- | --- | --- |
| D-24 | Rango del control de carga (U-01) | Nico | 0–200 % del peso corporal, de a 5 % (implementado así en el PR de U-01 hasta que Nico decida) | U-01 |
| D-22 | Fuente anatómica 3D y de contenido para el detalle de articulaciones y la base de conocimientos | Nico | Modelos de **Z-Anatomy** (huesos, músculos, tendones y ligamentos con sus nombres; licencia CC BY-SA 4.0, derivada de BodyParts3D) en una carpeta de assets con su propia licencia y atribución, sin cambiar la MIT del código. Textos de la base de conocimientos redactados por Claude con referencias a fuentes abiertas (OpenStax *Anatomy and Physiology*, CC BY 4.0). Alternativas: BodyParts3D directo (CC BY-SA 2.1 JP, menos curado) o un modelo comercial (Zygote, pago) | A-01, K-01 |

## Descartadas

| ID | Tema | Motivo |
| --- | --- | --- |
| D-04 | Backend, base de datos y auth | Sitio público sin cuentas. Única excepción: los mensajes de sugerencias, en Supabase (D-21) |
| D-06 | Alcance (herramienta propia o producto para entrenadores) | Resuelto: sitio público para demostraciones |
| D-09 | Perfiles de alumnos | Fuera de alcance |
| D-13 | Soporte en celular y tablet | Resuelto: responsive obligatorio |
| D-14 | Relación con TrainingBook | Proyectos independientes |
| S-06 | Tests de los tests (trazabilidad, mutación con StrykerJS, sabotajes) | Nico, 24/11/2026: la plataforma no lo necesita |
