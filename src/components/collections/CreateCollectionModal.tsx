"use client";

import { useState, useTransition } from "react";
import { FolderPlus, X } from "lucide-react";
import { createCollectionAction } from "@/server/actions/collection.actions";

interface CreateCollectionModalProps {
  buttonLabel?: string;
  className?: string;
}

export function CreateCollectionModal({
  buttonLabel = "Nueva colección",
  className,
}: CreateCollectionModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isPending, startTransition] = useTransition();

  const handleClose = () => {
    if (isPending) return;
    setIsOpen(false);
    setError(null);
    setFieldErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const result = await createCollectionAction({
        name,
        description: description.trim() || null,
      });

      if (!result.success) {
        setError(result.error);
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        return;
      }

      setName("");
      setDescription("");
      setIsOpen(false);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={
          className ??
          "inline-flex items-center gap-2 bg-[#8C6223] hover:bg-[#734F1B] text-white px-5 py-2.5 rounded-full text-sm font-medium transition-colors shadow-sm cursor-pointer"
        }
      >
        <FolderPlus className="w-4 h-4" />
        <span>{buttonLabel}</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-collection-title"
          onClick={handleClose}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-[#E7E2DA] shadow-xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2
                  id="create-collection-title"
                  className="font-serif text-2xl text-[#23211E]"
                >
                  Nueva colección
                </h2>
                <p className="text-xs sm:text-sm text-[#6B665F]">
                  Agrupa recetas por temática, ocasión o menú semanal.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Cerrar modal"
                className="p-1.5 rounded-full text-[#6B665F] hover:bg-[#FAF8F5] hover:text-[#23211E] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="collection-name"
                  className="block text-sm font-medium text-[#23211E]"
                >
                  Nombre <span className="text-[#C86D51]">*</span>
                </label>
                <input
                  id="collection-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Cenas rápidas, Navidad, Arroces de domingo..."
                  required
                  maxLength={60}
                  disabled={isPending}
                  className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5]/60 px-3.5 py-2.5 text-sm text-[#23211E] placeholder:text-[#9E988F] focus:outline-none focus:border-[#D4A359] focus:bg-white transition-colors"
                />
                {fieldErrors.name?.[0] && (
                  <p className="text-xs text-rose-600">{fieldErrors.name[0]}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="collection-description"
                  className="block text-sm font-medium text-[#23211E]"
                >
                  Descripción{" "}
                  <span className="text-xs font-normal text-[#9E988F]">
                    (opcional)
                  </span>
                </label>
                <textarea
                  id="collection-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Un breve apunte sobre qué recetas guardarás aquí..."
                  rows={3}
                  maxLength={300}
                  disabled={isPending}
                  className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5]/60 px-3.5 py-2.5 text-sm text-[#23211E] placeholder:text-[#9E988F] focus:outline-none focus:border-[#D4A359] focus:bg-white transition-colors resize-none"
                />
                {fieldErrors.description?.[0] && (
                  <p className="text-xs text-rose-600">
                    {fieldErrors.description[0]}
                  </p>
                )}
              </div>

              {error && !fieldErrors.name && !fieldErrors.description && (
                <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isPending}
                  className="px-4 py-2 rounded-full text-sm font-medium text-[#6B665F] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending || name.trim().length < 2}
                  className="px-5 py-2 rounded-full text-sm font-medium bg-[#8C6223] hover:bg-[#734F1B] disabled:opacity-50 text-white transition-colors cursor-pointer"
                >
                  {isPending ? "Creando..." : "Crear colección"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}