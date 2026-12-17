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
  return CATEGORY_MAP[p.slug] ?? "Product design";
}

const TABS: WorkCategory[] = ["All", "Product design", "Consumer product", "CAD"];

/** Extract the latest year from a string like "2024 – 2026".
 *  "present" counts as the current year + 1 so ongoing projects sort first. */
function latestYear(years: string): number {
  if (/present/i.test(years)) return new Date().getFullYear() + 1;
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

  // Filter by tab
  const tabFiltered =
    active === "All" ? projects : projects.filter((p) => getCategory(p) === active);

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
        {sorted.map((p, i) => (
          <li key={p.slug}>
            <ProjectCard p={p} priority={i < 2} />
          </li>
        ))}
      </ul>
      {sorted.length === 0 && search.trim() && (
        <p style={{ color: "var(--ink-soft)", textAlign: "center", padding: "40px 0" }}>
          No projects match &ldquo;{search}&rdquo;
        </p>
      )}
    </>
  );
}
