"use client";

import { useState, useRef, useEffect, ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  label: string;
  value: string;
  options: FilterOption[];
  icon: ReactNode;
  onChange: (value: string) => void;
  defaultOptionLabel?: string;
  align?: "left" | "right";
}

export function FilterDropdown({
  label,
  value,
  options,
  icon,
  onChange,
  defaultOptionLabel = "Cualquiera",
  align = "left",
}: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Cerrar al hacer clic fuera o al pulsar Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value);
  const isActive = Boolean(value);

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full sm:w-auto sm:inline-block">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Filtrar por ${label.toLowerCase()}`}
        className={`w-full sm:w-auto inline-flex items-center justify-between sm:justify-start gap-2 pl-3.5 pr-3 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
          isActive
            ? "bg-[#E3EBE5] border-[#4A6B53]/40 text-[#2F4435]"
            : isOpen
            ? "bg-white border-[#4A6B53]/60 text-[#23211E] shadow-2xs"
            : "bg-white border-[#E7E2DA] text-[#23211E] hover:border-stone-300"
        }`}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <span className={`shrink-0 ${isActive ? "text-[#2F4435]" : "text-[#6B665F]"}`}>
            {icon}
          </span>
          <span className="truncate">{selectedOption ? selectedOption.label : label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#2F4435]" : "text-[#6B665F]"
          }`}
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-label={`Opciones de ${label.toLowerCase()}`}
          className={`absolute top-full mt-2 min-w-[190px] max-w-[calc(100vw-2rem)] max-h-60 overflow-y-auto rounded-2xl bg-white border border-[#E7E2DA] shadow-lg py-1.5 z-40 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {/* Opción por defecto: Cualquiera */}
          <li>
            <button
              type="button"
              role="option"
              aria-selected={!isActive}
              onClick={() => handleSelect("")}
              className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                !isActive
                  ? "bg-[#FAF8F5] font-semibold text-[#23211E]"
                  : "text-[#23211E] hover:bg-[#FAF8F5]"
              }`}
            >
              <span>{defaultOptionLabel}</span>
              {!isActive && <Check className="w-3.5 h-3.5 text-[#2F4435] shrink-0" />}
            </button>
          </li>

          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(option.value)}
                  className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#E3EBE5]/60 font-semibold text-[#2F4435]"
                      : "text-[#23211E] hover:bg-[#FAF8F5]"
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-[#2F4435] shrink-0" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}