"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import styles from "./HeroCarousel.module.css";

export type HeroSlide = {
  src: string;
  alt: string;
};

/**
 * A swipeable image carousel for case study hero sections.
 * Thumbnails on the right (desktop) or bottom (mobile), slide transitions,
 * arrow-key and swipe navigation.
 */
export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [idx, setIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<"left" | "right" | null>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const current = slides[idx] ?? slides[0];

  const goTo = useCallback(
    (next: number) => {
      if (next === idx || next < 0 || next >= slides.length) return;
      setSlideDir(next > idx ? "left" : "right");
      setIdx(next);
    },
    [idx, slides.length],
  );

  const goPrev = useCallback(() => goTo(idx - 1), [goTo, idx]);
  const goNext = useCallback(() => goTo(idx + 1), [goTo, idx]);

  /* Arrow keys */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goPrev, goNext]);

  /* Preload */
  useEffect(() => {
    slides.forEach((s) => {
      const img = new window.Image();
      img.src = s.src;
    });
  }, [slides]);

  /* Clear slide animation */
  useEffect(() => {
    if (!slideDir) return;
    const t = setTimeout(() => setSlideDir(null), 300);
    return () => clearTimeout(t);
  }, [slideDir, idx]);

  /* Touch / swipe */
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
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
        if (dx < 0) goNext();
        else goPrev();
      }
    },
    [goNext, goPrev],
  );

  const slideClass =
    slideDir === "left"
      ? styles.slideLeft
      : slideDir === "right"
        ? styles.slideRight
        : "";

  return (
    <div className={styles.carousel}>
      <div className={styles.viewer}>
        {/* Main image */}
        <div
          className={styles.mainImg}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className={`${styles.imgSlide} ${slideClass}`} key={idx}>
            <Image
              src={current.src}
              alt={current.alt}
              width={1200}
              height={800}
              sizes="(max-width: 620px) 100vw, (max-width: 1100px) 85vw, 900px"
              className={styles.img}
              priority={idx === 0}
            />
          </div>

          {/* Prev / Next arrows */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                className={`${styles.arrow} ${styles.arrowLeft}`}
                onClick={goPrev}
                disabled={idx === 0}
                aria-label="Previous image"
              >
                ‹
              </button>
              <button
                type="button"
                className={`${styles.arrow} ${styles.arrowRight}`}
                onClick={goNext}
                disabled={idx === slides.length - 1}
                aria-label="Next image"
              >
                ›
              </button>
            </>
          )}

          {/* Dot indicators */}
          {slides.length > 1 && (
            <div className={styles.dots}>
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={styles.dot}
                  data-active={i === idx || undefined}
                  onClick={() => goTo(i)}
                  aria-label={`Image ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Thumbnail strip */}
        {slides.length > 1 && (
          <div className={styles.thumbCol}>
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                className={styles.thumb}
                data-selected={i === idx || undefined}
                onClick={() => goTo(i)}
                aria-label={s.alt}
              >
                <Image src={s.src} alt="" width={72} height={48} sizes="72px" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
