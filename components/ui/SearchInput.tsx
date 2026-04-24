"use client";

import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
  suggestions?: { id: string; label: string; subtitle?: string }[];
  onSelect?: (id: string) => void;
  loading?: boolean;
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  debounceMs = 300,
  className,
  suggestions,
  onSelect,
  loading,
}: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Sync external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = useCallback(
    (val: string) => {
      setLocalValue(val);
      clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        onChange(val);
      }, debounceMs);
    },
    [onChange, debounceMs]
  );

  // Close suggestions on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleClear = () => {
    setLocalValue("");
    onChange("");
  };

  return (
    <div ref={wrapperRef} className={cn("relative", className)}>
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-surface-400"
        />
        <input
          type="text"
          value={localValue}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          className={cn(
            "h-10 w-full rounded-xl border border-surface-300 bg-white pl-10 pr-9 text-sm text-surface-900",
            "placeholder:text-surface-400",
            "transition-colors duration-150",
            "focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          )}
        />
        {localValue && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600 transition-colors"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && suggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-xl border border-surface-200 bg-white shadow-lg animate-scale-in">
          {loading ? (
            <div className="px-4 py-3 text-sm text-surface-400">
              Searching…
            </div>
          ) : (
            suggestions.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onSelect?.(item.id);
                  setShowSuggestions(false);
                }}
                className="flex w-full flex-col px-4 py-2.5 text-left transition-colors hover:bg-surface-50"
              >
                <span className="text-sm font-medium text-surface-900">
                  {item.label}
                </span>
                {item.subtitle && (
                  <span className="text-xs text-surface-400">
                    {item.subtitle}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
