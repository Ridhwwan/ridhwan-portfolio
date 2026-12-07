"use client";

import { useState, useMemo } from "react";
import ProjectCard from "./ProjectCard";
import CadGrid from "@/components/cad/CadGrid";
import FilterChips from "@/components/ui/FilterChips";
import WorkToolbar from "@/components/ui/WorkToolbar";
import type { SortOption } from "@/components/ui/WorkToolbar";
import type { Project } from "@/lib/projects";
import styles from "./ProjectGrid.module.css";

export type WorkCategory = "All" | "Product design" | "Consumer product" | "CAD";

/** Map each project slug to a category. */
const CATEGORY_MAP: Record<string, WorkCategory> = {
  miog1: "Consumer product",
};

function getCategory(p: Project): WorkCategory {
  if (p.slug === "cad-collection" || p.slug.startsWith("cad-")) return "CAD";
  return CATEGORY_MAP[p.slug] ?? "Product design";
}

const TABS: WorkCategory[] = ["All", "Product design", "Consumer product", "CAD"];

/** Extract the latest year from a string like "2024 – 2026". */
function latestYear(years: string): number {
  const nums = years.match(/\d{4}/g);
  if (!nums) return 0;
  return Math.max(...nums.map(Number));
}

function sortProjects(list: Project[], sort: SortOption): Project[] {
  const copy = [...list];
  switch (sort) {
    case "newest":
      return copy.sort((a, b) => latestYear(b.years) - latestYear(a.years));
    case "oldest":
      return copy.sort((a, b) => latestYear(a.years) - latestYear(b.years));
    case "a-z":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "z-a":
      return copy.sort((a, b) => b.title.localeCompare(a.title));
    default:
      return copy;
  }
}

type Props = {
  projects: Project[];
};

export default function FilteredProjectGrid({ projects }: Props) {
  const [active, setActive] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");

  // When CAD tab is active, delegate to CadGrid (it has its own search/sort)
  if (active === "CAD") {
    return (
      <>
        <FilterChips label="Filter projects" options={TABS} value={active} onChange={setActive} />
        <CadGrid />
      </>
    );
  }

  const cadCard = projects.find((p) => p.slug === "cad-collection");
  const others = projects.filter((p) => p.slug !== "cad-collection");

  // Filter by tab
  const tabFiltered =
    active === "All" ? others : others.filter((p) => getCategory(p) === active);

  // Filter by search
  const searchFiltered = search.trim()
    ? tabFiltered.filter((p) => {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.short.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q)
        );
      })
    : tabFiltered;

  // Sort
  const sorted = sortProjects(searchFiltered, sort);

  return (
    <>
      <FilterChips label="Filter projects" options={TABS} value={active} onChange={setActive} />
      <WorkToolbar
        search={search}
        onSearchChange={setSearch}
        sort={sort}
        onSortChange={setSort}
        placeholder="Search projects…"
      />
      <ul className={styles.grid}>
        {/* CAD collection card pinned first (unless searching hides it) */}
        {cadCard &&
          (!search.trim() ||
            cadCard.title.toLowerCase().includes(search.toLowerCase()) ||
            cadCard.summary.toLowerCase().includes(search.toLowerCase())) && (
            <li key={cadCard.slug}>
              <ProjectCard p={cadCard} priority />
            </li>
          )}
        {sorted.map((p, i) => (
          <li key={p.slug}>
            <ProjectCard p={p} priority={i < 2} />
          </li>
        ))}
      </ul>
      {sorted.length === 0 && !cadCard && search.trim() && (
        <p style={{ color: "var(--ink-soft)", textAlign: "center", padding: "40px 0" }}>
          No projects match &ldquo;{search}&rdquo;
        </p>
      )}
    </>
  );
}
