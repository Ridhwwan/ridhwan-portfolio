import type { HeroSlide } from "@/components/study/HeroCarousel";

const F = (id: string) => `/work/img/${id}`;

/**
 * MIO-G1 hero carousel slides, reverse chronological (newest first).
 * Only images of the actual MIO-G1 prototype, not reference glasses.
 */
export const miog1Slides: HeroSlide[] = [
  { src: F("miog1-v21-render-hero.png"), alt: "CAD render of the MIO-G1 v2.1 goggles from the front, with a pair of glasses inside" },
  { src: F("miog1-v21-render-back.png"), alt: "CAD render of the MIO-G1 goggles from behind, showing the seal, temple pockets and back buckle" },
  { src: F("miog1-v21-sheet1-assembly.png"), alt: "Technical drawing of the full assembly: front, side, top, inner and exploded views" },
  { src: F("miog1-v2-cardboard.jpg"), alt: "Cardboard proof-of-concept model of the MIO-G1 goggles" },
  { src: F("miog1-sketch-p27.jpg"), alt: "Side view sketch after the prototype: ear hole at eye level, pocket on top of the strap" },
  { src: F("miog1-sketch-p24.jpg"), alt: "Full model redraw after prototype 1" },
];
