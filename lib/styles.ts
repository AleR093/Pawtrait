const KEEP =
  "Keep the pet's identity, face, markings, fur colors and proportions exactly recognizable. No text, no watermark.";

export type PetStyle = { id: string; name: string; tagline: string; colors: [string, string]; prompt: string };

export const STYLES: PetStyle[] = [
  { id: "royal", name: "Royal Portrait", tagline: "Regal oil painting, velvet & jewels", colors: ["#1b2340", "#c9a24b"],
    prompt: "Transform this pet into a regal Renaissance oil portrait: rich velvet cushion, ornate jeweled collar and robe, dark moody background, dramatic chiaroscuro lighting." },
  { id: "ink-watercolor", name: "Ink & Watercolor", tagline: "Whimsical watercolor & ink", colors: ["#7fb3d5", "#f0b7c8"],
    prompt: "Repaint this pet as a loose whimsical watercolor with ink linework and colorful paint splatters on textured white paper." },
  { id: "garden", name: "Garden Reverie", tagline: "Sunlit impressionist garden", colors: ["#9ccc9c", "#f4b6c2"],
    prompt: "Repaint this pet as an impressionist oil painting sitting among blooming roses and peonies in a sunlit garden, soft dappled light." },
  { id: "sunwash", name: "Sunwash", tagline: "Radiant painted sunlight", colors: ["#f7d794", "#e8a9a0"],
    prompt: "Repaint this pet in loose, thick impasto brushstrokes with radiant warm sunlight and a pastel palette." },
  { id: "azure", name: "Azure Cove", tagline: "Sunlit turquoise beach", colors: ["#2e9fd8", "#f3e2b3"],
    prompt: "Place this pet on a sunlit turquoise beach with dune grass and gentle waves, painterly illustration style." },
  { id: "velvet", name: "The Velvet Hour", tagline: "Lounging on vintage velvet", colors: ["#7a3b3b", "#c98f7a"],
    prompt: "Paint this pet lounging on a vintage dusty-rose velvet sofa in a warm classical oil painting style." },
  { id: "modern", name: "Modern Muse", tagline: "Flat graphic art", colors: ["#2f5d46", "#e8d9a8"],
    prompt: "Redraw this pet as a clean modern flat vector illustration with bold shapes on a solid deep green background." },
  { id: "nocturne", name: "Nocturne", tagline: "Dark fine-art, B&W", colors: ["#111", "#777"],
    prompt: "Turn this pet into a dramatic fine-art black and white oil portrait on a dark charcoal background, soft rim light revealing every detail of the fur, rich tonal range." },
  { id: "hearth", name: "Hearthside", tagline: "Warm oil by the fire", colors: ["#6b3a1e", "#e0a35c"],
    prompt: "Paint this pet resting by a cozy fireplace with a Christmas tree and tartan blanket, warm classical oil painting." },
  { id: "snow", name: "Snowy Evergreen", tagline: "A quiet snowy winter night", colors: ["#9cb7d6", "#eaf1f8"],
    prompt: "Paint this pet in a snowy evergreen forest on a moonlit winter night, bright snow in the foreground, soft glowing string lights, falling snowflakes, well-lit subject, painterly style." },
  { id: "meadow", name: "Golden Meadow", tagline: "Golden-hour meadow", colors: ["#d9a441", "#8fa65a"],
    prompt: "Paint this pet in a golden-hour wildflower meadow with glowing backlight, soft oil painting." },
  { id: "pop", name: "Pop Art", tagline: "Four-panel pop-art print", colors: ["#e6007e", "#00a3e0"],
    prompt: "Turn this pet into a four-panel Andy Warhol style pop-art print, each panel with a different vivid color scheme." },
].map((s) => ({ ...s, prompt: `${s.prompt} ${KEEP}` })) as PetStyle[];
