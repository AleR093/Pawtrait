// Regenerates gallery examples: public/styles/<id>.jpg
// Usage: npx tsx --env-file=.env.local scripts/gen-examples.mts <dir with pug.jpg cat.jpg dog.jpg siamese.jpg> [styleId ...]
import { fal } from "@fal-ai/client";
import { readFile, writeFile } from "node:fs/promises";
import { STYLES } from "../lib/styles";

const PHOTO: Record<string, string> = {
  royal: "pug", "ink-watercolor": "dog", garden: "siamese", sunwash: "cat", azure: "dog", velvet: "cat",
  modern: "siamese", nocturne: "pug", hearth: "cat", snow: "dog", meadow: "pug", pop: "siamese",
};
const [dir, ...only] = process.argv.slice(2);
const MODEL = process.env.FAL_MODEL || "fal-ai/flux-pro/kontext";

async function one(id: string) {
  const s = STYLES.find((x) => x.id === id)!;
  const buf = await readFile(`${dir}/${PHOTO[id]}.jpg`);
  const image_url = await fal.storage.upload(new Blob([buf], { type: "image/jpeg" }));
  const res = await fal.subscribe(MODEL, { input: { prompt: s.prompt, image_url } });
  const url = (res.data as { images: { url: string }[] }).images[0].url;
  await writeFile(`public/styles/${id}.jpg`, Buffer.from(await (await fetch(url)).arrayBuffer()));
  console.log("ok", id);
}

const ids = only.length ? only : STYLES.map((s) => s.id);
const results = await Promise.allSettled(ids.map(one));
results.forEach((r, i) => r.status === "rejected" && console.error("FAIL", ids[i], r.reason));
