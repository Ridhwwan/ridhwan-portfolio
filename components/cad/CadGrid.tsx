"use client";

import { useState } from "react";
import { cadModels } from "@/lib/cad-models";
import CadCard from "./CadCard";
import CadModal from "./CadModal";
import WorkToolbar from "@/components/ui/WorkToolbar";
import type { SortOption } from "@/components/ui/WorkToolbar";
import styles from "./CadGrid.module.css";

function sortModels(sort: SortOption) {
  const copy = [...cadModels];
  switch (sort) {
    case "newest":
      return copy; // already newest-first in source
    case "oldest":
      return [...copy].reverse();
    case "a-z":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "z-a":
      return copy.sort((a, b) => b.name.localeCompare(a.name));
    default:
      return copy;
  }
}

export default function CadGrid() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");

  const sorted = sortModels(sort);

  const filtered = search.trim()
    ? sorted.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()))
    : sorted;

  const openModel = openId ? cadModels.find((m) => m.id === openId) : null;

  return (
    <>
      <WorkToolbar
        search={search}
        onSearchChange={setSearch}
        sort={sort}
        onSortChange={setSort}
        placeholder="Search models…"
      />
      <ul className={styles.grid}>
        {filtered.map((model) => (
          <CadCard
            key={model.id}
            model={model}
            onClick={() => setOpenId(model.id)}
          />
        ))}
      </ul>
      {filtered.length === 0 && search.trim() && (
        <p style={{ color: "var(--ink-soft)", textAlign: "center", padding: "40px 0" }}>
          No models match &ldquo;{search}&rdquo;
        </p>
      )}
      {openModel && (
        <CadModal model={openModel} onClose={() => setOpenId(null)} />
      )}
    </>
  );
}
