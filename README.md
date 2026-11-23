# Crescents Lab

Install dependencies and start the local Next.js app.

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000).

The hero renders a Three.js model built from the supplied bottle reference. It supports pointer tilt, drag rotation, keyboard-accessible rotation buttons, and reduced motion. Static packshots are available if WebGL is unavailable. The About, Perfumes, Fragrance guide, and Contact sections are part of the Next.js App Router page.

Update the preview catalog in [app/perfumes.ts](app/perfumes.ts) when the product list is available. The contact form prepares an enquiry for copying. Add the brand's reply channel when it is available.

`npm run build` checks the production bundle. `npm run lint` checks the source.
