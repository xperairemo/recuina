import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Compass, FolderOpen } from "lucide-react";
import { auth } from "@/lib/auth";
import { CollectionService } from "@/server/services/collection.service";
import { RecipeCard } from "@/components/recipes/RecipeCard";
import { CollectionActions } from "@/components/collections/CollectionActions";

interface CollectionDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CollectionDetailPage({
  params,
}: CollectionDetailPageProps) {
  const [{ id }, session] = await Promise.all([params, auth()]);
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/");
  }

  const collection = await CollectionService.getCollectionById(id, userId);

  if (!collection) {
    notFound();
  }

  const recipes = collection.recipes.map((entry) => entry.recipe);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Navegación de vuelta */}
      <nav>
        <Link
          href="/mis-colecciones"
          className="inline-flex items-center gap-2 text-sm text-[#6B665F] hover:text-[#23211E] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a mis colecciones</span>
        </Link>
      </nav>

      {/* Cabecera de la colección (Ocre / Ámbar suave) */}
      <header className="rounded-3xl bg-[#FDF8EE] border border-[#D4A359]/30 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
        <div className="space-y-2.5 min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#D4A359]/30 text-[#8C6223] text-xs font-semibold tracking-wide uppercase">
            <FolderOpen className="w-3.5 h-3.5 text-[#D4A359]" />
            <span>
              {recipes.length} {recipes.length === 1 ? "receta" : "recetas"}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl text-[#23211E] tracking-tight break-words">
            {collection.name}
          </h1>

          {collection.description ? (
            <p className="text-sm sm:text-base text-[#6B665F] max-w-2xl break-words">
              {collection.description}
            </p>
          ) : (
            <p className="text-sm italic text-[#9E988F]">Sin descripción</p>
          )}
        </div>

        <div className="shrink-0">
          <CollectionActions
            collectionId={collection.id}
            initialName={collection.name}
            initialDescription={collection.description}
          />
        </div>
      </header>

      {/* Cuadrícula de recetas de la colección o Estado Vacío */}
      {recipes.length > 0 ? (
        <section aria-label={`Recetas en ${collection.name}`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={recipe.favorites.length > 0}
                isAuthenticated={true}
              />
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
              Esta colección aún está vacía
            </h2>
            <p className="text-sm sm:text-base text-[#6B665F] leading-relaxed">
              Explora el catálogo y añade recetas a «{collection.name}» para tenerlas siempre organizadas aquí.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 justify-center px-6 py-3 rounded-full bg-[#8C6223] hover:bg-[#734F1B] text-white text-sm font-medium transition-colors shadow-sm"
            >
              <Compass className="w-4 h-4" />
              <span>Explorar catálogo</span>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}