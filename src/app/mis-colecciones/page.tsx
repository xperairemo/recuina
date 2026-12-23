import { redirect } from "next/navigation";
import { FolderOpen } from "lucide-react";
import { auth } from "@/lib/auth";
import { CollectionService } from "@/server/services/collection.service";
import { CollectionCard } from "@/components/collections/CollectionCard";
import { CreateCollectionModal } from "@/components/collections/CreateCollectionModal";

export default async function MisColeccionesPage() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/");
  }

  const collections = await CollectionService.getUserCollections(userId);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Cabecera distintiva de Mis colecciones (Ocre / Ámbar suave) */}
      <header className="rounded-3xl bg-[#FDF8EE] border border-[#D4A359]/30 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#D4A359]/30 text-[#8C6223] text-xs font-semibold tracking-wide uppercase">
            <FolderOpen className="w-3.5 h-3.5 text-[#D4A359]" />
            <span>Mis Cuadernos</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl text-[#23211E] tracking-tight">
            Mis colecciones
          </h1>

          <p className="text-sm sm:text-base text-[#6B665F] max-w-2xl">
            Organiza tus recetas en carpetas personalizadas: cenas rápidas, comidas de domingo, menús de fiesta o lo que necesites tener a mano.
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
          <span className="text-xs font-medium text-[#8C6223] bg-white/90 px-3 py-1.5 rounded-xl border border-[#D4A359]/30">
            {collections.length}{" "}
            {collections.length === 1 ? "colección creada" : "colecciones creadas"}
          </span>

          <CreateCollectionModal />
        </div>
      </header>

      {/* Cuadrícula de colecciones o Estado Vacío */}
      {collections.length > 0 ? (
        <section aria-label="Tus colecciones">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
        </section>
      ) : (
        <section className="w-full rounded-2xl border-2 border-dashed border-[#D4A359]/35 bg-[#FDF8EE]/45 p-10 sm:p-16 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#D4A359]/20 text-[#8C6223] flex items-center justify-center">
            <FolderOpen className="w-7 h-7" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-serif text-2xl text-[#23211E] font-medium">
              Aún no has creado ninguna colección
            </h2>
            <p className="text-sm sm:text-base text-[#6B665F] leading-relaxed">
              Crea tu primera carpeta para agrupar tus recetas favoritas por ocasiones, ingredientes o momentos del día.
            </p>
          </div>

          <div className="pt-2">
            <CreateCollectionModal buttonLabel="Crear mi primera colección" />
          </div>
        </section>
      )}
    </div>
  );
}