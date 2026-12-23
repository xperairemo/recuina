import Link from "next/link";
import Image from "next/image";
import { FolderOpen, BookOpen } from "lucide-react";
import type { CollectionSummary } from "@/server/services/collection.service";

interface CollectionCardProps {
  collection: CollectionSummary;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  const images = collection.previewImages.slice(0, 4);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7E2DA] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      {/* 1. Mosaico de vista previa (hasta 4 imágenes) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FDF8EE]">
        {images.length === 0 ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FDF8EE] to-[#F2E6CC] text-[#8C6223]/60">
            <FolderOpen className="h-10 w-10" />
            <span className="text-xs font-medium">Sin recetas con foto</span>
          </div>
        ) : images.length === 1 ? (
          <Image
            src={images[0]}
            alt={`Portada de la colección ${collection.name}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-0.5 bg-[#E7E2DA]">
            {Array.from({ length: 4 }).map((_, idx) => {
              const imgUrl = images[idx];
              return (
                <div
                  key={idx}
                  className="relative h-full w-full overflow-hidden bg-[#FDF8EE]"
                >
                  {imgUrl ? (
                    <Image
                      src={imgUrl}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 50vw, 17vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#FDF8EE] text-[#D4A359]/50">
                      <FolderOpen className="h-5 w-5" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Píldora flotante con el número de recetas */}
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#D4A359]/35 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#8C6223] backdrop-blur-sm">
            <BookOpen className="h-3 w-3" />
            {collection.recipeCount}{" "}
            {collection.recipeCount === 1 ? "receta" : "recetas"}
          </span>
        </div>
      </div>

      {/* 2. Cuerpo de la tarjeta */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="mb-1.5 line-clamp-1 font-serif text-xl font-bold text-[#23211E] transition-colors group-hover:text-[#8C6223]">
          <Link
            href={`/mis-colecciones/${collection.id}`}
            className="focus:outline-none"
          >
            <span className="absolute inset-0" aria-hidden="true" />
            {collection.name}
          </Link>
        </h3>

        {collection.description ? (
          <p className="mb-4 line-clamp-2 text-sm text-[#6B665F]">
            {collection.description}
          </p>
        ) : (
          <p className="mb-4 text-sm italic text-[#9E988F]">Sin descripción</p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-[#E7E2DA] pt-3 text-xs text-[#9E988F]">
          <span>
            Actualizada el{" "}
            {new Date(collection.updatedAt).toLocaleDateString("es-ES", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </div>
    </article>
  );
}