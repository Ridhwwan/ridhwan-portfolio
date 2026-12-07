"use client";

import { useState } from "react";
import { cadModels } from "@/lib/cad-models";
import CadCard from "./CadCard";
import CadModal from "./CadModal";
import styles from "./CadGrid.module.css";

export default function CadGrid() {
  const [openId, setOpenId] = useState<string | null>(null);
  const openModel = openId ? cadModels.find((m) => m.id === openId) : null;

  return (
    <>
      <ul className={styles.grid}>
        {cadModels.map((model) => (
          <CadCard
            key={model.id}
            model={model}
            onClick={() => setOpenId(model.id)}
          />
        ))}
      </ul>

      {openModel && (
        <CadModal model={openModel} onClose={() => setOpenId(null)} />
      )}
    </>
  );
}
