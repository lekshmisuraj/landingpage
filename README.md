# NOVA — Futuristic 3D Landing Page

An immersive, GPU-powered landing page built with **React Three Fiber** and
**Three.js**. A distorted, neon-lit "core" floats at the center of a starfield,
orbited by glowing rings and drifting particles, while the camera travels
through the scene as you scroll.

## ✨ Highlights

- **Real-time WebGL** rendered with React Three Fiber — declarative 3D the React way.
- **Scroll-driven camera** that eases through the scene to create a sense of depth and travel.
- **Neon material system** — a distorted, physically-based metallic core with a *procedural* environment for reflections (no external HDR downloads).
- **Glassmorphism UI** — frosted nav, feature cards, and stat panels layered over the live 3D background.
- **Performance-first**: adaptive DPR, lower particle counts and disabled antialiasing on mobile, `AdaptiveDpr`/`AdaptiveEvents`, and code-splitting so the heavy Three.js bundle loads lazily.
- **Graceful degradation**: WebGL feature detection with a static gradient fallback, a loading indicator while the GL context initializes, and full `prefers-reduced-motion` support.

## 🧱 Tech Stack

| Layer      | Choice                         |
| ---------- | ------------------------------ |
| Framework  | React 18 + Vite                |
| 3D         | Three.js                       |
| 3D / React | @react-three/fiber + drei      |

## 🚀 Getting Started

```bash
npm install      # install dependencies
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # production build → dist/
npm run preview  # preview the production build
```

## 📁 Project Structure

```
├── index.html          # App entry, meta tags
├── src/
│   ├── main.jsx        # React root
│   ├── App.jsx         # Page layout, WebGL detection, loader, scroll + reveal logic
│   ├── Scene.jsx       # The R3F Canvas: core, rings, particles, stars, camera, lights
│   └── index.css       # Design system + section styles
└── public/favicon.svg
```

## 🎛️ Customizing the Scene

Everything visual lives in `src/Scene.jsx`:

- **Core** — swap the `Icosahedron` for any geometry or a `useGLTF` model; tune `distort`/`speed` on `MeshDistortMaterial`.
- **Colors** — the palette is defined once as CSS variables in `src/index.css` (`--violet`, `--cyan`, `--magenta`) and mirrored in the material/light colors.
- **Camera travel** — adjust the `ScrollCamera` component's lerp targets to change how the view moves on scroll.
- **Particle density** — the `Particles` `count` and `Stars` props scale automatically down on mobile.

## ♿ Accessibility & Performance Notes

- Content is real DOM/text (not baked into the canvas), so it's fully selectable and screen-reader friendly.
- The 3D layer is `pointer-events: none`, keeping all buttons and links interactive.
- Respects `prefers-reduced-motion` and provides a non-WebGL fallback.
- For real 3D **models**, compress GLBs with [`gltf-transform`](https://gltf-transform.dev/) (Draco + WebP) and keep payloads under ~5 MB.
