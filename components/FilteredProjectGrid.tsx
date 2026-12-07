"use client";

import { useState } from "react";
import ProjectCard from "./ProjectCard";
import CadGrid from "@/components/cad/CadGrid";
import FilterChips from "@/components/ui/FilterChips";
import type { Project } from "@/lib/projects";
import styles from "./ProjectGrid.module.css";

export type WorkCategory = "All" | "Product design" | "Consumer product" | "CAD";

/** Map each project slug to a category. */
const CATEGORY_MAP: Record<string, WorkCategory> = {
  // Consumer product
  miog1: "Consumer product",
  // CAD — handled separately
};

/** Returns the category for a project. Defaults to "Product design". */
function getCategory(p: Project): WorkCategory {
  if (p.slug === "cad-collection" || p.slug.startsWith("cad-")) return "CAD";
  return CATEGORY_MAP[p.slug] ?? "Product design";
}

const TABS: WorkCategory[] = ["All", "Product design", "Consumer product", "CAD"];

type Props = {
  projects: Project[];
};

/** Project grid with category filter tabs. */
export default function FilteredProjectGrid({ projects }: Props) {
  const [active, setActive] = useState<string>("All");

  // When CAD tab is active, show the full CadGrid instead
  if (active === "CAD") {
    return (
      <>
        <FilterChips label="Filter projects" options={TABS} value={active} onChange={setActive} />
        <CadGrid />
      </>
    );
  }

  // For other tabs: put the CAD collection card first, then the rest
  const cadCard = projects.find((p) => p.slug === "cad-collection");
  const others = projects.filter((p) => p.slug !== "cad-collection");

  const filtered =
    active === "All"
      ? others
      : others.filter((p) => getCategory(p) === active);

  return (
    <>
      <FilterChips label="Filter projects" options={TABS} value={active} onChange={setActive} />
      <ul className={styles.grid}>
        {cadCard && (
          <li key={cadCard.slug}>
            <ProjectCard p={cadCard} priority />
          </li>
        )}
        {filtered.map((p, i) => (
          <li key={p.slug}>
            <ProjectCard p={p} priority={i < 2} />
          </li>
        ))}
      </ul>
    </>
  );
}
