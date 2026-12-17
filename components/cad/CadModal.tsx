"use client";

import { useEffect, useCallback } from "react";
import Link from "next/link";
import { X, Maximize2 } from "lucide-react";
import type { CadModel } from "@/lib/cad-models";
import CadDetailView from "./CadDetailView";
import styles from "./CadModal.module.css";

type Props = {
  model: CadModel;
  onClose: () => void;
};

/**
 * Full-screen overlay showing a CAD model's detail view.
 * Includes an expand button that navigates to the dedicated page.
 */
export default function CadModal({ model, onClose }: Props) {
  const handleEsc = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [handleEsc]);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <h3 className={styles.title}>{model.name}</h3>
            {model.description && (
              <p className={styles.description}>{model.description}</p>
            )}
            <div className={styles.badges}>
              {model.drawingLink && (
                <span className={styles.badge}>Drawing dimension</span>
              )}
              {model.tags?.map((tag) => (
                <span key={tag} className={styles.badge}>{tag}</span>
              ))}
            </div>
          </div>
          <div className={styles.headerRight}>
            <Link
              href={`/cad/${model.id}`}
              className={styles.expandBtn}
              aria-label="Expand to full page"
            >
              <Maximize2 size={16} />
            </Link>
            <button
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body — shared detail view */}
        <div className={styles.body}>
          <CadDetailView model={model} />
        </div>
      </div>
    </div>
  );
}
