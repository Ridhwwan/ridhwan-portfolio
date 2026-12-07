"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import type { CadModel } from "@/lib/cad-models";
import styles from "./CadDetailView.module.css";

/**
 * Shared detail view for a CAD model — used in both the modal and
 * the full page. Main image on top, thumbnail strip below.
 */
export default function CadDetailView({ model }: { model: CadModel }) {
  const [viewIdx, setViewIdx] = useState(0);
  const current = model.views[viewIdx] ?? model.views[0];

  return (
    <div className={styles.detail}>
      {/* Main image */}
      <div
        className={styles.mainImg}
        style={{ background: `color-mix(in srgb, ${model.color} 8%, var(--tile))` }}
      >
        <Image
          src={current.src}
          alt={`${model.name} — ${current.alt}`}
          width={900}
          height={900}
          sizes="(max-width: 620px) 100vw, 70vw"
          className={styles.img}
        />
      </div>

      {/* Thumbnail strip — always horizontal below the image */}
      {model.views.length > 1 && (
        <div className={styles.thumbStrip}>
          {model.views.map((v, i) => (
            <button
              key={v.src}
              type="button"
              className={styles.thumb}
              data-selected={i === viewIdx || undefined}
              onClick={() => setViewIdx(i)}
              aria-label={v.alt}
              style={{ background: `color-mix(in srgb, ${model.color} 8%, var(--tile))` }}
            >
              <Image src={v.src} alt="" width={64} height={64} sizes="64px" />
            </button>
          ))}
        </div>
      )}

      {/* Action buttons */}
      <div className={styles.actions}>
        <a
          href={model.link}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.btn}
        >
          <ExternalLink size={14} /> View model
        </a>
        {model.drawingLink && (
          <a
            href={model.drawingLink}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.btn} ${styles.btnOutline}`}
          >
            <ExternalLink size={14} /> View dimension drawing
          </a>
        )}
      </div>
    </div>
  );
}
