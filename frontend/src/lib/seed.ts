import type { Photo, Story } from "./types";

/** Shown until the saved story and photos arrive. The backend starts with the same ones (site/first-content.ts). */
export const seedStory: Story = {
  text: "Rooted and built up in him, and stablished in the faith, as ye have been taught, abounding therein with thanksgiving.",
  reference: "Colossians 2:7 (KJV)",
};

export const seedPhotos: Photo[] = [
  { id: "traditional", src: "/photos/traditional.webp", alt: "The couple seated and holding hands in traditional outfits, red gele and matching cap", width: 1100, height: 1032 },
  { id: "together", src: "/photos/together.webp", alt: "The couple smiling at each other, surrounded by rose petals, candles and heart balloons", width: 1200, height: 1801 },
  { id: "sunlight", src: "/photos/sunlight.webp", alt: "The couple laughing in bright sunlight, his arms around her", width: 1100, height: 1467 },
  { id: "embrace", src: "/photos/embrace-mono.webp", alt: "The couple laughing in a close embrace, holding a bouquet", width: 1100, height: 1650 },
  { id: "forehead", src: "/photos/forehead.webp", alt: "He smiles and rests his face against her forehead as they hug", width: 1100, height: 1467 },
  { id: "smile", src: "/photos/smile.webp", alt: "The bride-to-be smiling over her fiancé's shoulder, her ring showing", width: 1200, height: 1800 },
  { id: "hug", src: "/photos/hug.webp", alt: "She hugs him from behind, both smiling widely", width: 1100, height: 1467 },
  { id: "roses", src: "/photos/roses.webp", alt: "The couple holding each other close, with red roses and a bouquet between them", width: 1500, height: 1000 },
  { id: "tower-smiles", src: "/photos/tower-smiles.webp", alt: "The couple laughing in a selfie, with the city spread out behind them", width: 1100, height: 1467 },
  { id: "ring", src: "/photos/ring.webp", alt: "The couple laughing as she holds her engagement ring out to the camera", width: 1200, height: 1800 },
  { id: "laughing", src: "/photos/laughing.webp", alt: "He smiles down at her as she laughs at the camera", width: 1100, height: 1467 },
  { id: "trees", src: "/photos/trees.webp", alt: "The couple smiling under green trees, both dressed in black", width: 1100, height: 1467 },
  { id: "traditional-smiles", src: "/photos/traditional-smiles.webp", alt: "The couple in traditional outfits, she in red lace and gele and he in a white agbada", width: 1100, height: 1467 },
  { id: "tender", src: "/photos/tender.webp", alt: "He gently tucks back her braids as she smiles at the camera", width: 1100, height: 1467 },
  { id: "hands", src: "/photos/hands.webp", alt: "The couple holding hands, with the engagement ring on her finger", width: 1200, height: 1800 },
  { id: "doorway", src: "/photos/doorway.webp", alt: "The couple posing for a selfie in front of a carved door", width: 1100, height: 1467 },
  { id: "pink-cap", src: "/photos/pink-cap.webp", alt: "The couple holding hands, she in a pink cap and he in a navy shirt", width: 1100, height: 1467 },
  { id: "tower", src: "/photos/tower.webp", alt: "A selfie of the couple leaning together, high above the city", width: 1100, height: 1467 },
];
