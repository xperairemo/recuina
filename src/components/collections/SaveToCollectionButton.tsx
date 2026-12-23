"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { FolderPlus, FolderCheck, Check, Plus, X } from "lucide-react";
import {
  toggleRecipeInCollectionAction,
  createCollectionAction,
} from "@/server/actions/collection.actions";

export interface SimpleCollection {
  id: string;
  name: string;
}

interface SaveToCollectionButtonProps {
  recipeId: string;
  collections: SimpleCollection[];
  initialCollectionIds: string[];
  isAuthenticated: boolean;
}

export function SaveToCollectionButton({
  recipeId,
  collections: initialCollections,
  initialCollectionIds,
  isAuthenticated,
}: SaveToCollectionButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [collections, setCollections] = useState<SimpleCollection[]>(initialCollections);
  const [selectedIds, setSelectedIds] = useState<string[]>(initialCollectionIds);
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  // Cerrar al hacer clic fuera o al pulsar Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setIsCreating(false);
        setError(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setIsCreating(false);
        setError(null);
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

  if (!isAuthenticated) {
    return null;
  }

  const savedCount = selectedIds.length;
  const isSavedInAny = savedCount > 0;

  const handleToggle = (collectionId: string) => {
    setError(null);
    const alreadyIn = selectedIds.includes(collectionId);

    // Actualización optimista
    setSelectedIds((prev) =>
      alreadyIn ? prev.filter((id) => id !== collectionId) : [...prev, collectionId]
    );

    startTransition(async () => {
      const result = await toggleRecipeInCollectionAction(collectionId, recipeId);
      if (!result.success) {
        // Revertir si hay error
        setSelectedIds((prev) =>
          alreadyIn
            ? [...prev, collectionId]
            : prev.filter((id) => id !== collectionId)
        );
        setError(result.error);
      }
    });
  };

  const handleCreateAndAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (trimmed.length < 2) return;

    setError(null);
    startTransition(async () => {
      const createResult = await createCollectionAction({ name: trimmed, description: null });
      if (!createResult.success) {
        setError(createResult.error);
        return;
      }

      const newCol = createResult.data;
      setCollections((prev) => [newCol, ...prev]);
      setNewName("");
      setIsCreating(false);

      // Añadir automáticamente la receta a la colección recién creada
      const toggleResult = await toggleRecipeInCollectionAction(newCol.id, recipeId);
      if (toggleResult.success && toggleResult.data.added) {
        setSelectedIds((prev) => [...prev, newCol.id]);
      } else if (!toggleResult.success) {
        setError(toggleResult.error);
      }
    });
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-sm font-medium border transition-all cursor-pointer whitespace-nowrap ${
          isSavedInAny
            ? "bg-[#FDF8EE] border-[#D4A359]/40 text-[#8C6223] shadow-2xs"
            : isOpen
            ? "bg-white border-[#D4A359]/50 text-[#23211E] shadow-2xs"
            : "bg-white border-[#E7E2DA] text-[#6B665F] hover:text-[#23211E] hover:border-stone-300"
        }`}
      >
        {isSavedInAny ? (
          <FolderCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8C6223] shrink-0" />
        ) : (
          <FolderPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        )}
        <span>
          {isSavedInAny
            ? savedCount === 1
              ? "En 1 colección"
              : `En ${savedCount} colecciones`
            : "Guardar en colección"}
        </span>
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute left-0 md:left-auto md:right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-white border border-[#E7E2DA] shadow-xl p-3 space-y-2.5 z-40"
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C6223]">
              Tus colecciones
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsCreating(false);
                setError(null);
              }}
              aria-label="Cerrar"
              className="p-1 rounded-full text-[#9E988F] hover:bg-[#FAF8F5] hover:text-[#23211E] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {error && (
            <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
              {error}
            </p>
          )}

          {collections.length > 0 ? (
            <ul className="max-h-52 overflow-y-auto space-y-1 pr-0.5">
              {collections.map((col) => {
                const isSelected = selectedIds.includes(col.id);
                return (
                  <li key={col.id}>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggle(col.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer disabled:opacity-60 ${
                        isSelected
                          ? "bg-[#FDF8EE] text-[#8C6223] font-medium"
                          : "text-[#23211E] hover:bg-[#FAF8F5]"
                      }`}
                    >
                      <span className="truncate">{col.name}</span>
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "bg-[#8C6223] border-[#8C6223] text-white"
                            : "border-[#E7E2DA] bg-white"
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-[#6B665F] px-1 py-2">
              Aún no tienes colecciones creadas.
            </p>
          )}

          <div className="border-t border-[#E7E2DA] pt-2">
            {isCreating ? (
              <form onSubmit={handleCreateAndAdd} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nombre de la colección..."
                  maxLength={60}
                  autoFocus
                  disabled={isPending}
                  className="flex-1 min-w-0 rounded-xl border border-[#E7E2DA] bg-[#FAF8F5]/60 px-2.5 py-1.5 text-xs text-[#23211E] placeholder:text-[#9E988F] focus:outline-none focus:border-[#D4A359] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={isPending || newName.trim().length < 2}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#8C6223] hover:bg-[#734F1B] disabled:opacity-50 text-white cursor-pointer shrink-0"
                >
                  Crear
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsCreating(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#8C6223] bg-[#FDF8EE]/70 hover:bg-[#FDF8EE] border border-[#D4A359]/30 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nueva colección</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}