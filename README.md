# Eduardo ❤️ Claritza — Nuestra historia

Página romántica de una sola pieza (HTML + CSS + JS puro, sin frameworks ni librerías externas) para regalar por WhatsApp vía un enlace de GitHub Pages.

## Estructura

```
proyecto/
├── index.html      → estructura y contenido de todas las secciones
├── style.css       → paleta, tipografía, animaciones, responsive
├── script.js       → módulos: fondo, intro, reveal, typewriter, tarjetas, timeline, canción, final
├── img/
│   └── nosotros.jpg   ← coloca aquí su foto (si no existe, se muestra un monograma "E ❤️ C" elegante)
└── audio/
    └── nuestra-cancion.mp3  ← coloca aquí la canción (opcional)
```

## Cómo personalizarlo

1. **Foto**: guarda una foto de pareja como `img/nosotros.jpg` (recomendado: proporción vertical, mínimo 800×1000px).
2. **Canción**: guarda un mp3 como `audio/nuestra-cancion.mp3`. Si no lo agregas, el botón simplemente avisa que falta el archivo, sin romper nada.
3. **Textos**: todo el contenido (carta, razones, promesas, timeline) está directamente en `index.html` y en los arreglos de datos dentro de `script.js` (secciones `Cards` y `Timeline`) — edítalos con tus propias palabras cuando quieras.

## Cómo publicarlo en GitHub Pages

1. Crea un repositorio nuevo en GitHub (puede ser privado o público).
2. Sube estos archivos y carpetas tal cual están.
3. Ve a **Settings → Pages**, elige la rama `main` y la carpeta raíz `/`.
4. En unos minutos tendrás un enlace tipo `https://tuusuario.github.io/turepositorio/` listo para enviar por WhatsApp.

## Notas técnicas

- No usa Bootstrap, Tailwind, jQuery ni React — solo HTML5, CSS3 y JavaScript vanilla.
- Las animaciones respetan `prefers-reduced-motion` para quienes tengan esa preferencia activada.
- El fondo (estrellas, luna, neblina) se dibuja en un `<canvas>` con `requestAnimationFrame`; las secciones se revelan con `IntersectionObserver` al hacer scroll.
- Todo el código está comentado por módulos para que sea fácil de editar.