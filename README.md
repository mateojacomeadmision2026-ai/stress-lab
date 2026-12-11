# STRESS LAB

Laboratorio educativo gratuito en español sobre la fisiología y la psicología del estrés. Incluye un atlas cerebral 3D con alternativa 2D, atlas corporal, explorador autónomo, simulador de estrés, eje HHA, laboratorios de respiración y sueño, diario voluntario, academia de 18 lecciones, seis casos y evaluaciones por nivel.

## Desarrollo

Con Node.js 22 o 24 y npm, ejecuta los siguientes comandos desde la raíz del repositorio.

```sh
npm ci
npm run dev
```

Abre la ruta `/stress-lab/` del servidor de Vite. Las rutas internas usan fragmentos para que funcionen los enlaces directos en GitHub Pages.

```sh
npm test
npm run build
npm run preview
```

La aplicación utiliza React, TypeScript, Vite, Tailwind CSS, Zustand, React Three Fiber, Three.js, Recharts y Motion. Los módulos científicos se cargan al abrirlos. El visor 3D solicita WebGL 2 y ofrece el esquema 2D si el navegador carece de recursos. Las fuentes y los modelos se sirven con la aplicación.

## Uso y privacidad

Los controles de las simulaciones describen escenarios ficticios. Las curvas muestran unidades relativas. El diario admite observaciones subjetivas, exportación e importación JSON y borrado confirmado. El progreso y los registros se guardan en el almacenamiento local del navegador. Las personas que compartan el mismo perfil pueden acceder a ellos. La guía de uso explica los límites educativos y las opciones de apoyo.

## Documentación

- [Motor de estrés y eje HHA](docs/modelos.md)
- [Atlas y datos corticales](docs/anatomia.md)
- [Sueño, horarios y fuentes](docs/sueno.md)
- [Bibliografía de la academia](src/education/references.ts)

## Publicación

Vite genera el sitio estático en `dist/` con la base `/stress-lab/`. El workflow de GitHub Actions prueba y compila cada cambio en `main` antes de actualizar la rama estática `gh-pages` y solicitar su publicación. GitHub Pages usa la raíz de esa rama. En una copia nueva, crea primero la rama de distribución y selecciónala en **Settings → Pages → Deploy from a branch**.

Aplicación publicada en https://mateojacomeadmision2026-ai.github.io/stress-lab/

## Pruebas de navegador

Después de compilar, ejecuta `npx playwright install --with-deps chromium webkit` y `npm run test:e2e`. Las pruebas recorren las rutas en Chromium de escritorio y WebKit con perfiles de iPhone y iPad. Puedes indicar un Chromium instalado mediante `CHROMIUM_PATH`.
