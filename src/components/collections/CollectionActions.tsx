"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, X } from "lucide-react";
import {
  updateCollectionAction,
  deleteCollectionAction,
} from "@/server/actions/collection.actions";

interface CollectionActionsProps {
  collectionId: string;
  initialName: string;
  initialDescription: string | null;
}

export function CollectionActions({
  collectionId,
  initialName,
  initialDescription,
}: CollectionActionsProps) {
  const router = useRouter();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription ?? "");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isPending, startTransition] = useTransition();

  const handleOpenEdit = () => {
    setName(initialName);
    setDescription(initialDescription ?? "");
    setError(null);
    setFieldErrors({});
    setIsEditOpen(true);
  };

  const handleCloseEdit = () => {
    if (isPending) return;
    setIsEditOpen(false);
    setError(null);
    setFieldErrors({});
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const result = await updateCollectionAction(collectionId, {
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

      setIsEditOpen(false);
      router.refresh();
    });
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      `¿Seguro que quieres eliminar la colección «${initialName}»? Las recetas seguirán existiendo en el catálogo.`
    );
    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteCollectionAction(collectionId);
      if (!result.success) {
        alert(result.error);
        return;
      }
      router.push("/mis-colecciones");
      router.refresh();
    });
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleOpenEdit}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium text-[#8C6223] bg-white/90 hover:bg-white border border-[#D4A359]/35 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
        >
          <Pencil className="w-4 h-4" />
          <span>Editar</span>
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
        >
          <Trash2 className="w-4 h-4" />
          <span>Eliminar</span>
        </button>
      </div>

      {isEditOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-collection-title"
          onClick={handleCloseEdit}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-[#E7E2DA] shadow-xl p-6 space-y-5 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2
                  id="edit-collection-title"
                  className="font-serif text-2xl text-[#23211E]"
                >
                  Editar colección
                </h2>
                <p className="text-xs sm:text-sm text-[#6B665F]">
                  Actualiza el nombre o la descripción de esta carpeta.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseEdit}
                aria-label="Cerrar modal"
                className="p-1.5 rounded-full text-[#6B665F] hover:bg-[#FAF8F5] hover:text-[#23211E] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="edit-collection-name"
                  className="block text-sm font-medium text-[#23211E]"
                >
                  Nombre <span className="text-[#C86D51]">*</span>
                </label>
                <input
                  id="edit-collection-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
                  htmlFor="edit-collection-description"
                  className="block text-sm font-medium text-[#23211E]"
                >
                  Descripción{" "}
                  <span className="text-xs font-normal text-[#9E988F]">
                    (opcional)
                  </span>
                </label>
                <textarea
                  id="edit-collection-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                  onClick={handleCloseEdit}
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
                  {isPending ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}