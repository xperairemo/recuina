-- CreateEnum
CREATE TYPE "Category" AS ENUM ('ENTRANTES_TAPAS', 'ENSALADAS', 'SOPAS_CALDOS', 'CREMAS_PURES', 'ARROCES_FIDEUAS', 'PASTAS', 'LEGUMBRES_POTAJES', 'VERDURAS_HORTALIZAS', 'CARNES_AVES', 'PESCADOS_MARISCOS', 'HUEVOS_TORTILLAS', 'MASAS_PANES', 'BOCADILLOS_SANDWICHES', 'SALSAS_ALINOS', 'GUARNICIONES', 'DESAYUNOS_BRUNCH', 'POSTRES_REPOSTERIA', 'MERMELADAS_CONSERVAS', 'BEBIDAS', 'OTROS');

-- AlterTable
ALTER TABLE "recipes" ADD COLUMN     "category" "Category" NOT NULL DEFAULT 'OTROS';

-- CreateTable
CREATE TABLE "collections" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collection_recipes" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "collectionId" TEXT NOT NULL,
    "recipeId" TEXT NOT NULL,

    CONSTRAINT "collection_recipes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "collections_userId_idx" ON "collections"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "collections_userId_name_key" ON "collections"("userId", "name");

-- CreateIndex
CREATE INDEX "collection_recipes_collectionId_idx" ON "collection_recipes"("collectionId");

-- CreateIndex
CREATE INDEX "collection_recipes_recipeId_idx" ON "collection_recipes"("recipeId");

-- CreateIndex
CREATE UNIQUE INDEX "collection_recipes_collectionId_recipeId_key" ON "collection_recipes"("collectionId", "recipeId");

-- CreateIndex
CREATE INDEX "recipes_category_idx" ON "recipes"("category");

-- AddForeignKey
ALTER TABLE "collections" ADD CONSTRAINT "collections_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_recipes" ADD CONSTRAINT "collection_recipes_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_recipes" ADD CONSTRAINT "collection_recipes_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "recipes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
