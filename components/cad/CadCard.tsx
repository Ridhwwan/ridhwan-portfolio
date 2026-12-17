"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useActivePreview } from "@/components/playground/useActivePreview";
import type { CadModel } from "@/lib/cad-models";
import styles from "./CadCard.module.css";

type Props = {
  model: CadModel;
  onClick?: () => void;
};

/**
 * A card for one CAD model. Clicking the card opens a modal overlay
 * (via the onClick prop). View-switcher chips let visitors flip between
 * perspectives without leaving the grid.
 */
export default function CadCard({ model, onClick }: Props) {
  const ref = useRef<HTMLElement>(null);
  const active = useActivePreview(ref);
  const [viewIdx, setViewIdx] = useState(0);
  const current = model.views[viewIdx] ?? model.views[0];

  return (
    <li className={styles.card}>
      <article ref={ref} data-active={active || undefined} data-lily>
        <div
          className={styles.thumb}
          style={{ background: `color-mix(in srgb, ${model.color} 12%, var(--tile))` }}
          onClick={onClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick?.(); }}
        >
          <Image
            src={current.src}
            alt={`${model.name} — ${current.alt}`}
            width={600}
            height={600}
            sizes="(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 33vw"
          />
        </div>

        <div className={styles.text}>
          <h3 className={styles.name}>
            <button type="button" className={styles.nameBtn} onClick={onClick}>
              {model.name}
            </button>
          </h3>
          {model.description && (
            <p className={styles.description}>{model.description}</p>
          )}
          <div className={styles.meta}>
            <p className={styles.label}>CAD model · Onshape</p>
            {model.drawingLink && (
              <span className={styles.badge}>Drawing dimension</span>
            )}
            {model.tags?.map((tag) => (
              <span key={tag} className={styles.badge}>{tag}</span>
            ))}
          </div>
          {model.drawingLink && (
            <a
              href={model.drawingLink}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.drawingLink}
              onClick={(e) => e.stopPropagation()}
            >
              View dimension drawing ↗
            </a>
          )}
        </div>

        {model.views.length > 1 && (
          <div className={styles.views}>
            {model.views.map((v, i) => (
              <button
                key={v.src}
                type="button"
                className={styles.viewBtn}
                data-selected={i === viewIdx || undefined}
                onClick={() => setViewIdx(i)}
                aria-label={v.alt}
                style={{ background: `color-mix(in srgb, ${model.color} 10%, var(--tile))` }}
              >
                <Image src={v.src} alt="" width={32} height={32} sizes="32px" />
              </button>
            ))}
          </div>
        )}
      </article>
    </li>
  );
}
