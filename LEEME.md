# Cuaderno: entrenamiento, nutrición y progreso

App web personal (PWA) para ganar músculo y peso. Se instala en el móvil como una app y guarda
todos los datos **en el propio móvil** (no hay cuentas ni servidor).

> Herramienta personal de seguimiento. No sustituye a un médico ni a un dietista-nutricionista.

## Qué hay dentro

| Sección | Qué hace |
| --- | --- |
| Inicio | Dial del día (aguja de acero = calorías, segundera rubí = proteína), peso de la mañana, entreno y próxima comida |
| Entreno | Rutina torso/pierna editable, sesión en curso con cronómetro, biblioteca de ejercicios, volumen semanal |
| Nutrición | Registro por comida, 81 alimentos básicos, comidas de un toque, Open Food Facts, objetivos con sus citas |
| Progreso | Peso y media de 7 días, medidas, fotos, resumen semanal, sugerencia de ajuste de calorías, fuentes |
| Ajustes | Tus datos, horarios, copia de seguridad (exportar/importar JSON) |

## Instalarla en el móvil

La app está publicada en Vercel (ver más abajo). Abre su dirección en el móvil y:

- **iPhone (Safari):** botón Compartir → «Añadir a pantalla de inicio».
- **Android (Chrome):** menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».

Después ábrela siempre desde el icono. Funciona sin conexión una vez abierta.

## Usarla en el ordenador

Abre la misma dirección en el navegador del ordenador. Para tenerla como app, con su propia ventana:

- **Chrome o Edge (Windows y Mac):** pulsa el icono de instalar que aparece a la derecha de la barra de direcciones (una pantalla con una flecha), o menú ⋮ → «Enviar, guardar y compartir» → «Instalar página como aplicación».
- **Safari en Mac (macOS Sonoma o posterior):** menú Archivo → «Añadir al Dock».

**Los datos no se sincronizan entre el móvil y el ordenador.** Cada dispositivo (y cada navegador)
tiene su propia copia. Para pasar los datos de uno a otro: Ajustes → Exportar en el que tiene los
datos, y Ajustes → Importar en el otro (importar sustituye lo que hubiera). Lo práctico es apuntar
en un solo dispositivo, normalmente el móvil, y usar el ordenador para consultar.

**Importante:** los datos viven en el navegador del móvil. Haz una copia de vez en cuando en
Ajustes → Exportar, y guárdala (por ejemplo en iCloud Drive o Google Drive).

## Publicarla en Vercel (una sola vez)

1. Entra en [vercel.com](https://vercel.com) con tu cuenta de GitHub.
2. «Add New… → Project», elige el repositorio `app-fisico` y pulsa «Deploy» sin cambiar nada.
3. Vercel te da una dirección tipo `app-fisico-xxxx.vercel.app`. Esa es la que abres en el móvil.

Cada vez que se suba un cambio al repositorio, Vercel vuelve a publicar la app sola.

## Arrancarla en tu ordenador (opcional)

Necesitas [Node.js](https://nodejs.org) 20 o superior. En una terminal, dentro de la carpeta:

```bash
npm install      # solo la primera vez
npm run dev      # abre http://localhost:3000
npm test         # ejecuta los tests de los cálculos
npm run build    # genera la versión final en la carpeta out/
```

## Cambiar los principios del entrenador

Edita `content/principios-entrenador.md` (se puede hacer desde la web de GitHub con el lápiz).
Cada línea que empieza por `- ` es un principio; `**texto**` va en negrita. Al guardar, Vercel
vuelve a publicar la app con los cambios.

## Dónde está cada cosa

```
content/principios-entrenador.md   principios editables
src/app/          pantallas
src/ui/           sistema de diseño (dial, tarjetas, botones de acero, índices rubí…)
src/dominio/      cálculos con tests (calorías, macros, progresión, ajuste semanal)
src/datos/        base de datos local (Dexie/IndexedDB) y copia de seguridad
src/semillas/     datos iniciales: ejercicios, rutina, alimentos, comidas y FUENTES
public/sw.js      funcionamiento sin conexión
```

## Fuentes

Todas las recomendaciones citan su fuente (pantalla Progreso → Fuentes, o el icono «i»).
Los DOI se comprobaron uno a uno. Dos de ellas (Iraki 2019 y Slater 2019) son revisiones
narrativas, no meta-análisis: son la mejor referencia disponible para el ritmo de subida y el
superávit, y la app lo indica.
