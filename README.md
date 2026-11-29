# bruma · café de especialidad

Réplica de la web demo «bruma.cafe» de un reel sobre `DESIGN.md`: la misma página con cuatro sistemas de diseño
(Original, Apple, Stripe y Linear) sin tocar el contenido. Publicada en https://bruma-jade-xi.vercel.app

## Qué hace

- **Mesa que gira:** una mesa redonda de baldosas porteñas trae cada café. Gira sola cada 3.2 s y también se arrastra o se elige con los puntos.
- **Cambio de estilo:** cada dos giros cambia el estilo. La versión nueva se revela detrás de una línea diagonal verde (View Transition). El selector de abajo lo cambia a mano y tiene pausa.
- **Secciones:** «Tostamos los martes», con palabras que se oscurecen al hacer scroll, y «Lo dulce», con la foto que sigue al cursor.
- **Movimiento reducido:** con `prefers-reduced-motion` no hay giro automático ni barrido.

## Stack

Next.js 16 · Tailwind CSS 4 · Phosphor Icons. Letras Newsreader, Inter y JetBrains Mono con `next/font`.

```bash
npm install
npm run dev
npm run build
```

## Archivos clave

- `src/components/bruma.tsx`: toda la página, incluido el reloj que sincroniza el giro y el estilo.
- `src/app/globals.css`: variables de cada estilo (`data-estilo`), geometría de la mesa y keyframes del barrido.
- `src/lib/datos.ts`: cafés, dulces y estilos. El producto 04 no aparece en el reel.

Concepto de demostración. Imágenes creadas con IA (Higgsfield, GPT Image 2.6).
