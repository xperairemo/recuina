"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Clock, ChefHat, Tag, MapPin, X, Plus, Check } from "lucide-react";
import { FilterDropdown } from "@/components/recipes/FilterDropdown";
import { CATEGORY_LABELS, CATEGORY_VALUES } from "@/lib/validations/recipe";

interface RecipeSearchHeroProps {
  userName?: string | null;
  availableRegions: string[];
  availableIngredients: string[];
}

const MAX_QUICK_CHIPS = 6;
const LAST_SEARCH_KEY = "recuina:lastSearch";

const TIME_OPTIONS = [
  { value: "20", label: "Hasta 20 min" },
  { value: "45", label: "Hasta 45 min" },
  { value: "90", label: "Hasta 90 min" },
];

const DIFFICULTY_OPTIONS = [
  { value: "FACIL", label: "Fácil" },
  { value: "MEDIA", label: "Media" },
  { value: "DIFICIL", label: "Difícil" },
];

const CATEGORY_OPTIONS = CATEGORY_VALUES.map((cat) => ({
  value: cat,
  label: CATEGORY_LABELS[cat],
}));

export function RecipeSearchHero({
  userName,
  availableRegions,
  availableIngredients,
}: RecipeSearchHeroProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Estado inicial sincronizado con la URL
  const [searchText, setSearchText] = useState(searchParams.get("search") ?? "");
  const [ingredientQuery, setIngredientQuery] = useState("");
  const [isIngredientListOpen, setIsIngredientListOpen] = useState(false);

  const selectedIngredients = searchParams.get("ingredients")
    ? searchParams.get("ingredients")!.split(",").filter(Boolean)
    : [];
  const selectedDifficulty = searchParams.get("difficulty") ?? "";
  const selectedCategory = searchParams.get("category") ?? "";
  const selectedRegion = searchParams.get("region") ?? "";
  const selectedMaxTime = searchParams.get("maxTime") ?? "";

  const firstName = userName?.trim().split(" ")[0];

  const regionOptions = availableRegions.map((region) => ({
    value: region,
    label: region,
  }));

  const updateUrlParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value && value.trim() !== "") {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    const queryString = params.toString();
    startTransition(() => {
      router.replace(queryString ? `/?${queryString}` : "/", { scroll: false });
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrlParams({ search: searchText });
  };

  const toggleIngredient = (ingredient: string) => {
    const exists = selectedIngredients.includes(ingredient);
    const updated = exists
      ? selectedIngredients.filter((item) => item !== ingredient)
      : [...selectedIngredients, ingredient];

    updateUrlParams({
      ingredients: updated.length > 0 ? updated.join(",") : null,
    });
  };

  const clearAllFilters = () => {
    setSearchText("");
    setIngredientQuery("");
    sessionStorage.removeItem(LAST_SEARCH_KEY);
    startTransition(() => {
      router.replace("/", { scroll: false });
    });
  };

  const hasActiveFilters = Boolean(
    searchParams.get("search") ||
      selectedIngredients.length > 0 ||
      selectedDifficulty ||
      selectedCategory ||
      selectedRegion ||
      selectedMaxTime
  );

  // Guarda o limpia la última búsqueda filtrada en sessionStorage
  useEffect(() => {
    const queryString = searchParams.toString();
    if (queryString) {
      sessionStorage.setItem(LAST_SEARCH_KEY, queryString);
    } else {
      sessionStorage.removeItem(LAST_SEARCH_KEY);
    }
  }, [searchParams]);

  // Chips visibles: los 6 más frecuentes + cualquier otro que el usuario haya seleccionado
  const topIngredients = availableIngredients.slice(0, MAX_QUICK_CHIPS);
  const visibleChips = Array.from(
    new Set([...selectedIngredients, ...topIngredients])
  );

  // Sugerencias del buscador de ingredientes (filtradas por lo que escribe el usuario)
  const filteredIngredientSuggestions = availableIngredients
    .filter(
      (ing) =>
        !selectedIngredients.includes(ing) &&
        ing.toLowerCase().includes(ingredientQuery.trim().toLowerCase())
    )
    .slice(0, 8);

  return (
    <section aria-label="Buscador y filtros de recetas" className="space-y-6">
      {/* Saludo superior */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#6B665F]">
          Un ratito para cocinar bien
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl text-[#23211E] tracking-tight">
          {firstName
            ? `¿Qué te apetece cocinar, ${firstName}?`
            : "¿Qué te apetece cocinar hoy?"}
        </h1>
        <p className="text-[#6B665F] text-sm sm:text-base">
          Tus recetas de siempre y nuevas ideas para llevar a la mesa.
        </p>
      </div>

      {/* Caja de búsqueda verde estilo Figma */}
      <div className="rounded-3xl bg-[#E3EBE5]/75 border border-[#4A6B53]/30 p-4 sm:p-5 space-y-4 shadow-2xs">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-white rounded-2xl p-2 border border-[#E7E2DA] shadow-2xs"
        >
          <div className="flex items-center gap-3 flex-1 px-3 py-1.5">
            <Search className="w-5 h-5 text-[#9E988F] shrink-0" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Busca una receta, un ingrediente..."
              className="w-full bg-transparent text-sm text-[#23211E] placeholder:text-[#9E988F] focus:outline-none"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => {
                  setSearchText("");
                  updateUrlParams({ search: null });
                }}
                aria-label="Borrar búsqueda"
                className="text-[#9E988F] hover:text-[#23211E]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="bg-[#2F4435] hover:bg-[#3D5844] disabled:opacity-60 text-white text-sm font-medium px-6 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            {isPending ? "Buscando..." : "Buscar recetas"}
          </button>
        </form>

        {/* Chips dinámicos + buscador de ingredientes: ¿Qué tienes a mano? */}
        <div className="flex flex-wrap items-center gap-2 px-1">
          <span className="text-xs font-medium text-[#6B665F] mr-1">
            ¿Qué tienes a mano?
          </span>

          {visibleChips.map((ingredient) => {
            const isSelected = selectedIngredients.includes(ingredient);

            return (
              <button
                key={ingredient}
                type="button"
                onClick={() => toggleIngredient(ingredient)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                  isSelected
                    ? "bg-[#4A6B53] border-[#4A6B53] text-white shadow-2xs"
                    : "bg-white/95 border-[#E7E2DA] text-[#23211E] hover:border-[#4A6B53]/50"
                }`}
              >
                <span>{ingredient}</span>
                {isSelected ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Plus className="w-3 h-3 text-[#6B665F]" />
                )}
              </button>
            );
          })}

          {/* Buscador con autocompletado para añadir cualquier ingrediente de la BD */}
          {availableIngredients.length > 0 && (
            <div className="relative">
              <div className="flex items-center gap-1.5 bg-white/95 border border-[#E7E2DA] focus-within:border-[#4A6B53] rounded-full px-3 py-1 transition-colors">
                <Search className="w-3 h-3 text-[#9E988F] shrink-0" />
                <input
                  type="text"
                  value={ingredientQuery}
                  onFocus={() => setIsIngredientListOpen(true)}
                  onBlur={() => {
                    setTimeout(() => setIsIngredientListOpen(false), 150);
                  }}
                  onChange={(e) => {
                    setIngredientQuery(e.target.value);
                    setIsIngredientListOpen(true);
                  }}
                  placeholder="Añadir ingrediente..."
                  aria-label="Buscar ingrediente para añadir al filtro"
                  className="w-32 sm:w-36 bg-transparent text-xs text-[#23211E] placeholder:text-[#9E988F] focus:outline-none"
                />
                {ingredientQuery && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setIngredientQuery("")}
                    aria-label="Limpiar búsqueda de ingrediente"
                    className="text-[#9E988F] hover:text-[#23211E]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {isIngredientListOpen && filteredIngredientSuggestions.length > 0 && (
                <ul
                  role="listbox"
                  className="absolute left-0 top-full mt-1.5 w-52 max-h-56 overflow-y-auto rounded-xl bg-white border border-[#E7E2DA] shadow-lg py-1 z-30"
                >
                  {filteredIngredientSuggestions.map((ing) => (
                    <li key={ing}>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          toggleIngredient(ing);
                          setIngredientQuery("");
                          setIsIngredientListOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-[#23211E] hover:bg-[#E3EBE5]/70 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>{ing}</span>
                        <Plus className="w-3 h-3 text-[#4A6B53]" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Barra de filtros secundarios en hoja verde (2x2 en móvil, fila en escritorio) */}
      <div className="grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-2.5 w-full sm:w-auto rounded-2xl bg-[#E3EBE5]/75 border border-[#4A6B53]/30 p-2.5 shadow-2xs">
        <FilterDropdown
          label="Tiempo"
          value={selectedMaxTime}
          options={TIME_OPTIONS}
          icon={<Clock className="w-4 h-4" />}
          onChange={(value) => updateUrlParams({ maxTime: value })}
        />

        <FilterDropdown
          label="Dificultad"
          value={selectedDifficulty}
          options={DIFFICULTY_OPTIONS}
          icon={<ChefHat className="w-4 h-4" />}
          onChange={(value) => updateUrlParams({ difficulty: value })}
        />

        <FilterDropdown
          label="Categoría"
          value={selectedCategory}
          options={CATEGORY_OPTIONS}
          icon={<Tag className="w-4 h-4" />}
          onChange={(value) => updateUrlParams({ category: value })}
        />

        <FilterDropdown
          label="Región"
          value={selectedRegion}
          options={regionOptions}
          icon={<MapPin className="w-4 h-4" />}
          onChange={(value) => updateUrlParams({ region: value })}
        />

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="col-span-2 sm:col-span-1 w-fit justify-self-center sm:w-auto sm:justify-self-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-[#C86D51] bg-[#FDF6F3] hover:bg-[#C86D51]/15 border border-[#C86D51]/35 transition-colors cursor-pointer whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            Limpiar filtros
          </button>
        )}
      </div>
    </section>
  );
}