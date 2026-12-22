"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import type { CadModel } from "@/lib/cad-models";
import styles from "./CadDetailView.module.css";

/**
 * Reorder views so the dimension drawing (if any) is always second.
 */
function orderViews(views: CadModel["views"]) {
  const drawingIdx = views.findIndex((v) =>
    v.alt.toLowerCase().includes("dimension drawing"),
  );
  if (drawingIdx <= 0) return views; // already first/second or absent
  if (drawingIdx === 1) return views; // already in position
  const ordered = [...views];
  const [drawing] = ordered.splice(drawingIdx, 1);
  ordered.splice(1, 0, drawing);
  return ordered;
}

/**
 * Shared detail view for a CAD model — used in both the modal and
 * the full page. Vertical thumbnails on the side (desktop), horizontal
 * strip on mobile. Sliding transitions, swipe, and arrow-key nav.
 */
export default function CadDetailView({ model }: { model: CadModel }) {
  const views = useMemo(() => orderViews(model.views), [model.views]);
  const [viewIdx, setViewIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<"left" | "right" | null>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const imgAreaRef = useRef<HTMLDivElement>(null);

  const current = views[viewIdx] ?? views[0];

  /* ── Navigate with direction ── */
  const goTo = useCallback(
    (next: number) => {
      if (next === viewIdx || next < 0 || next >= views.length) return;
      setSlideDir(next > viewIdx ? "left" : "right");
      setViewIdx(next);
    },
    [viewIdx, views.length],
  );

  const goPrev = useCallback(
    () => goTo(viewIdx - 1),
    [goTo, viewIdx],
  );

  const goNext = useCallback(
    () => goTo(viewIdx + 1),
    [goTo, viewIdx],
  );

  /* ── Arrow keys ── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goPrev, goNext]);

  /* Preloading is handled by rendering hidden <Image> elements below,
     so the browser fetches the same optimised /_next/image URLs the
     gallery displays. */

  /* ── Clear slide class after animation ── */
  useEffect(() => {
    if (!slideDir) return;
    const t = setTimeout(() => setSlideDir(null), 300);
    return () => clearTimeout(t);
  }, [slideDir, viewIdx]);

  /* ── Touch / swipe ── */
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!touchRef.current) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchRef.current.x;
      const dy = touch.clientY - touchRef.current.y;
      touchRef.current = null;
      // Only register horizontal swipes (more horizontal than vertical, > 40px)
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
        if (dx < 0) goNext();
        else goPrev();
      }
    },
    [goNext, goPrev],
  );

  /* ── Slide animation class ── */
  const slideClass = slideDir === "left"
    ? styles.slideLeft
    : slideDir === "right"
      ? styles.slideRight
      : "";

  return (
    <div className={styles.detail}>
      <div className={styles.viewer}>
        {/* Main image area */}
        <div
          ref={imgAreaRef}
          className={styles.mainImg}
          style={{
            background: `color-mix(in srgb, ${model.color} 8%, var(--tile))`,
          }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Visible slide — keyed to trigger mount animation */}
          <div className={`${styles.imgSlide} ${slideClass}`} key={viewIdx}>
            <Image
              src={current.src}
              alt={`${model.name} — ${current.alt}`}
              width={900}
              height={900}
              sizes="(max-width: 620px) 100vw, 60vw"
              className={styles.img}
              priority
            />
          </div>

          {/* Eagerly load every other view through the same Next.js
              optimised pipeline so they're cached before the user swipes */}
          <div aria-hidden="true" className={styles.preload}>
            {views.map((v, i) =>
              i !== viewIdx ? (
                <Image
                  key={v.src}
                  src={v.src}
                  alt=""
                  width={900}
                  height={900}
                  sizes="(max-width: 620px) 100vw, 60vw"
                  loading="eager"
                />
              ) : null,
            )}
          </div>
        </div>

        {/* Vertical thumbnails — right side (desktop), bottom (mobile) */}
        {views.length > 1 && (
          <div className={styles.thumbCol}>
            {views.map((v, i) => (
              <button
                key={v.src}
                type="button"
                className={styles.thumb}
                data-selected={i === viewIdx || undefined}
                onClick={() => goTo(i)}
                aria-label={v.alt}
                style={{
                  background: `color-mix(in srgb, ${model.color} 8%, var(--tile))`,
                }}
              >
                <Image src={v.src} alt="" width={64} height={64} sizes="64px" />
              </button>
            ))}
          </div>
        )}
      </div>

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
