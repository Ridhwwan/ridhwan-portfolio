"use client";

import { Search } from "lucide-react";
import styles from "./WorkToolbar.module.css";

export type SortOption = "newest" | "oldest" | "a-z" | "z-a";

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest first",
  oldest: "Oldest first",
  "a-z": "A → Z",
  "z-a": "Z → A",
};

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  sort: SortOption;
  onSortChange: (value: SortOption) => void;
  placeholder?: string;
};

/** Search input + sort dropdown, sits beside or below filter chips. */
export default function WorkToolbar({
  search,
  onSearchChange,
  sort,
  onSortChange,
  placeholder = "Search…",
}: Props) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.searchWrap}>
        <Search size={14} className={styles.searchIcon} />
        <input
          type="search"
          className={styles.searchInput}
          placeholder={placeholder}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <select
        className={styles.sortSelect}
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortOption)}
        aria-label="Sort order"
      >
        {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
          <option key={key} value={key}>
            {SORT_LABELS[key]}
          </option>
        ))}
      </select>
    </div>
  );
}
