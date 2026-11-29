import Img from "@/components/ui/Img";
import type { Block } from "../types";
import s from "../study.module.css";

type P = Extract<Block, { type: "gallery" }>;

/** A grid of smaller figures (sketch pages, scans). Each opens full size in a new tab. */
export default function Gallery({ label, images }: P) {
  return (
    <div className={s.blockGap}>
      {label && <p className={s.mini}>{label}</p>}
      <ul className={s.gallery}>
        {images.map((im) => (
          <li key={im.src}>
            <figure className={s.figure}>
              <a className={s.galleryShot} href={im.src} target="_blank" rel="noopener noreferrer" aria-label={`${im.alt} (opens full size)`}>
                <Img src={im.src} alt={im.alt} sizes="(max-width: 620px) 50vw, 340px" />
              </a>
              {im.caption && <figcaption className={s.caption}>{im.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
