"use client";

import { X } from "lucide-react";
import { IconButton, SearchInput } from "@repo/ui";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
}

/** The app's search box: `SearchInput` with a clear button inside it that appears once something is typed. */
export function SearchField({ value, onChange, placeholder = "Search…", label }: SearchFieldProps) {
  return (
    <SearchInput
      size="md"
      className="w-full sm:w-64"
      aria-label={label}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      trailing={value ? <IconButton label="Clear search" variant="ghost" size="xs" icon={<X size={13} />} onClick={() => onChange("")} /> : null}
    />
  );
}
