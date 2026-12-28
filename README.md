# Sriram Sai's portfolio

A fast website with a 3D pipeline behind it. Paper slips stand for passages of a contract: retrieval drops most of them,
reranking keeps five, and one page comes out with its answer in red. Every word and link is plain HTML, so the site
works without the 3D. Each featured project has a scene of its own along the way.

Built with Next.js, TypeScript, React Three Fiber, GSAP, Zustand, Tailwind CSS and MDX. The scene is drawn in code, so
there are no models to download.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # what Vercel runs
```

## Change it

| To change | Edit |
| --- | --- |
| Profile, experience, certificates, documents, smaller projects | `src/content/site.ts` |
| A featured project, or add one | one file in `src/content/work/` |
| The resume | replace `public/Sriram_Sai_Laggisetti-AI.pdf` |
| The sample questions | `src/lib/questions.ts` |
| Camera positions, one per section | `STOPS` in `src/scene/Scene.tsx` |
| The slips and gates, or the project scenes | `src/scene/Pipeline.tsx`, `src/scene/Nodes.tsx` |

A new featured project also needs a stop in `STOPS`, in the same place as its section on the home page. If sections move,
update the numbers in `ASK_STOP` (`src/scene/paper.ts`), `tools/stills.mjs` and `tools/loops.mjs` too.

After changing the scene, record it again with the built site running:

- `node tools/stills.mjs http://localhost:3000` takes the pictures shown while the scene loads and for reduced motion.
- `node tools/loops.mjs http://localhost:3000` records the videos that play in browsers without 3D. It needs ffmpeg.

Add names to record only some of them, for example `node tools/loops.mjs http://localhost:3000 receipts clearwave`.
