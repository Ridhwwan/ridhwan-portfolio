"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Maximize2, ExternalLink, X, ChevronLeft } from "lucide-react";
import { cadModels } from "@/lib/cad-models";
import styles from "./CadOptionsDemo.module.css";

/* Use Pipe Saddle Clamp as the demo model (has dimension drawing). */
const demo = cadModels.find((m) => m.id === "pipe-saddle-clamp")!;
/* Use a few models for the grid context. */
const gridModels = cadModels.slice(-5);

/* ------------------------------------------------------------------ */
/*  Shared: view gallery strip                                        */
/* ------------------------------------------------------------------ */
function ViewStrip({
  model,
  activeIdx,
  onSelect,
  size = 40,
}: {
  model: typeof demo;
  activeIdx: number;
  onSelect: (i: number) => void;
  size?: number;
}) {
  return (
    <div className={styles.viewStrip}>
      {model.views.map((v, i) => (
        <button
          key={v.src}
          type="button"
          className={styles.viewThumb}
          data-selected={i === activeIdx || undefined}
          onClick={() => onSelect(i)}
          aria-label={v.alt}
          style={{ width: size, height: size, background: `color-mix(in srgb, ${model.color} 10%, var(--tile))` }}
        >
          <Image src={v.src} alt="" width={size} height={size} sizes={`${size}px`} />
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared: action buttons                                            */
/* ------------------------------------------------------------------ */
function ActionButtons({ model }: { model: typeof demo }) {
  return (
    <div className={styles.actions}>
      <a href={model.link} target="_blank" rel="noopener noreferrer" className={styles.btn}>
        <ExternalLink size={14} /> View model
      </a>
      {model.drawingLink && (
        <a href={model.drawingLink} target="_blank" rel="noopener noreferrer" className={`${styles.btn} ${styles.btnOutline}`}>
          <ExternalLink size={14} /> View dimension drawing
        </a>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared: dimensions badge                                          */
/* ------------------------------------------------------------------ */
function DimensionsBadge() {
  return <span className={styles.badge}>Dimensions</span>;
}

/* ------------------------------------------------------------------ */
/*  Mini card for grid context                                        */
/* ------------------------------------------------------------------ */
function MiniCard({
  model,
  isActive,
  onClick,
  showExpand,
}: {
  model: typeof demo;
  isActive?: boolean;
  onClick?: () => void;
  showExpand?: boolean;
}) {
  return (
    <div
      className={`${styles.miniCard} ${isActive ? styles.miniCardActive : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className={styles.miniThumb} style={{ background: `color-mix(in srgb, ${model.color} 12%, var(--tile))` }}>
        <Image src={model.thumbnail} alt={model.name} width={300} height={300} sizes="200px" />
        {showExpand && (
          <button className={styles.expandIcon} aria-label="Expand">
            <Maximize2 size={16} />
          </button>
        )}
      </div>
      <p className={styles.miniName}>{model.name}</p>
      <p className={styles.miniLabel}>CAD model · Onshape</p>
    </div>
  );
}

/* ================================================================== */
/*  OPTION 1 — Dedicated Page                                         */
/* ================================================================== */
function Option1() {
  const [viewIdx, setViewIdx] = useState(0);
  const current = demo.views[viewIdx] ?? demo.views[0];

  return (
    <div className={styles.optionFrame}>
      <div className={styles.detailPage}>
        <div className={styles.detailTop}>
          <span className={styles.backLink}><ChevronLeft size={14} /> Back to CAD</span>
        </div>
        <div className={styles.detailHeader}>
          <h3 className={styles.detailTitle}>{demo.name}</h3>
          {demo.drawingLink && <DimensionsBadge />}
          <ActionButtons model={demo} />
        </div>
        <div className={styles.detailLayout}>
          <div className={styles.detailMainImg} style={{ background: `color-mix(in srgb, ${demo.color} 8%, var(--tile))` }}>
            <Image
              src={current.src}
              alt={`${demo.name} — ${current.alt}`}
              width={800}
              height={800}
              sizes="(max-width: 620px) 100vw, 60vw"
              className={styles.detailImg}
            />
          </div>
          <div className={styles.detailSidebar}>
            {demo.views.map((v, i) => (
              <button
                key={v.src}
                type="button"
                className={styles.sideThumb}
                data-selected={i === viewIdx || undefined}
                onClick={() => setViewIdx(i)}
                style={{ background: `color-mix(in srgb, ${demo.color} 8%, var(--tile))` }}
              >
                <Image src={v.src} alt={v.alt} width={120} height={120} sizes="120px" />
                <span className={styles.sideThumbLabel}>{v.alt}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  OPTION 2 — Modal Overlay                                          */
/* ================================================================== */
function Option2() {
  const [open, setOpen] = useState(false);
  const [viewIdx, setViewIdx] = useState(0);
  const current = demo.views[viewIdx] ?? demo.views[0];

  return (
    <div className={styles.optionFrame}>
      {/* Grid behind */}
      <div className={`${styles.gridContext} ${open ? styles.gridDimmed : ""}`}>
        {gridModels.map((m) => (
          <MiniCard
            key={m.id}
            model={m}
            isActive={m.id === demo.id && !open}
            onClick={m.id === demo.id ? () => { setOpen(true); setViewIdx(0); } : undefined}
            showExpand={true}
          />
        ))}
      </div>

      {/* Overlay */}
      {open && (
        <div className={styles.overlay} onClick={() => setOpen(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalHeaderLeft}>
                <h3 className={styles.modalTitle}>{demo.name}</h3>
                {demo.drawingLink && <DimensionsBadge />}
              </div>
              <button className={styles.modalClose} onClick={() => setOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.modalMainImg} style={{ background: `color-mix(in srgb, ${demo.color} 8%, var(--tile))` }}>
                <Image
                  src={current.src}
                  alt={`${demo.name} — ${current.alt}`}
                  width={800}
                  height={800}
                  sizes="(max-width: 620px) 90vw, 50vw"
                  className={styles.detailImg}
                />
              </div>
              <div className={styles.modalSide}>
                <ViewStrip model={demo} activeIdx={viewIdx} onSelect={setViewIdx} size={56} />
                <ActionButtons model={demo} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  OPTION 3 — Expandable Inline (image stacked on top)               */
/* ================================================================== */
function Option3() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [viewIdx, setViewIdx] = useState(0);
  const expandedModel = cadModels.find((m) => m.id === expandedId);
  const current = expandedModel ? (expandedModel.views[viewIdx] ?? expandedModel.views[0]) : null;

  return (
    <div className={styles.optionFrame}>
      <div className={styles.gridContext}>
        {gridModels.map((m) => (
          <div key={m.id}>
            <MiniCard
              model={m}
              isActive={m.id === expandedId}
              onClick={() => {
                if (expandedId === m.id) {
                  setExpandedId(null);
                } else {
                  setExpandedId(m.id);
                  setViewIdx(0);
                }
              }}
              showExpand={true}
            />
            {/* Expanded panel directly below the card */}
            {expandedId === m.id && expandedModel && current && (
              <div className={styles.expandedPanel}>
                <div className={styles.expandedImgWrap} style={{ background: `color-mix(in srgb, ${m.color} 8%, var(--tile))` }}>
                  <Image
                    src={current.src}
                    alt={`${expandedModel.name} — ${current.alt}`}
                    width={600}
                    height={600}
                    sizes="(max-width: 620px) 90vw, 40vw"
                    className={styles.detailImg}
                  />
                </div>
                <div className={styles.expandedDetails}>
                  <div className={styles.expandedHeader}>
                    <h3 className={styles.expandedTitle}>{expandedModel.name}</h3>
                    {expandedModel.drawingLink && <DimensionsBadge />}
                    <button
                      className={styles.expandedClose}
                      onClick={(e) => { e.stopPropagation(); setExpandedId(null); }}
                      aria-label="Close"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <ViewStrip model={expandedModel} activeIdx={viewIdx} onSelect={setViewIdx} size={40} />
                  <ActionButtons model={expandedModel} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Main demo page                                                    */
/* ================================================================== */
export default function CadOptionsDemo() {
  return (
    <div className={`wrap ${styles.demoWrap}`}>
      <header className={styles.demoHeader}>
        <p className={styles.demoLabel}>Prototype</p>
        <h1 className={styles.demoTitle}>CAD Detail View — Layout Options</h1>
        <p className={styles.demoLede}>Three options for how a CAD model&rsquo;s full content (all views, links, dimension drawings) could be presented. Click the Pipe Saddle Clamp card in options 2 and 3 to interact.</p>
      </header>

      <section className={styles.optionSection}>
        <div className={styles.optionHeader}>
          <h2 className={styles.optionTitle}>Option 1 — Dedicated Page</h2>
          <span className={styles.optionTag}>Recommended</span>
        </div>
        <p className={styles.optionDesc}>Each model gets its own page at /cad/pipe-saddle-clamp. Full gallery, dimension drawing, all links. Shareable URL. Back button returns to the grid.</p>
        <Option1 />
      </section>

      <section className={styles.optionSection}>
        <div className={styles.optionHeader}>
          <h2 className={styles.optionTitle}>Option 2 — Modal Overlay</h2>
        </div>
        <p className={styles.optionDesc}>Click a card → full-screen overlay appears on top of the grid. Same content as a page but without navigating away. Click the Pipe Saddle Clamp card to try it.</p>
        <Option2 />
      </section>

      <section className={styles.optionSection}>
        <div className={styles.optionHeader}>
          <h2 className={styles.optionTitle}>Option 3 — Expandable Inline</h2>
        </div>
        <p className={styles.optionDesc}>The card expands in place with the image stacked on top, pushing other cards down. Click any card to expand it.</p>
        <Option3 />
      </section>
    </div>
  );
}
