import { prisma } from "@/lib/prisma";
import { CollectionInput } from "@/lib/validations/collection";
import { Prisma } from "@prisma/client";

export interface CollectionSummary {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
  recipeCount: number;
  previewImages: string[];
}

export class CollectionService {
  static async getUserCollections(userId: string): Promise<CollectionSummary[]> {
    const collections = await prisma.collection.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: {
          select: { recipes: true },
        },
        recipes: {
          take: 4,
          orderBy: { createdAt: "desc" },
          include: {
            recipe: {
              select: {
                imageUrl: true,
              },
            },
          },
        },
      },
    });

    return collections.map((col) => ({
      id: col.id,
      name: col.name,
      description: col.description,
      createdAt: col.createdAt,
      updatedAt: col.updatedAt,
      recipeCount: col._count.recipes,
      previewImages: col.recipes
        .map((r) => r.recipe.imageUrl)
        .filter((url): url is string => Boolean(url)),
    }));
  }

  static async getCollectionById(collectionId: string, userId: string) {
    return prisma.collection.findFirst({
      where: {
        id: collectionId,
        userId,
      },
      include: {
        recipes: {
          orderBy: { createdAt: "desc" },
          include: {
            recipe: {
              include: {
                author: {
                  select: {
                    id: true,
                    name: true,
                    image: true,
                  },
                },
                favorites: {
                  where: { userId },
                  select: { id: true },
                },
                _count: {
                  select: {
                    favorites: true,
                    comments: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  static async getRecipeCollectionIds(
    recipeId: string,
    userId: string
  ): Promise<string[]> {
    const entries = await prisma.collectionRecipe.findMany({
      where: {
        recipeId,
        collection: {
          userId,
        },
      },
      select: {
        collectionId: true,
      },
    });

    return entries.map((e) => e.collectionId);
  }

  static async createCollection(userId: string, data: CollectionInput) {
    try {
      return await prisma.collection.create({
        data: {
          name: data.name,
          description: data.description || null,
          userId,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new Error("DUPLICATE_NAME");
      }
      throw error;
    }
  }

  static async updateCollection(
    collectionId: string,
    userId: string,
    data: CollectionInput
  ) {
    const existing = await prisma.collection.findFirst({
      where: { id: collectionId, userId },
      select: { id: true },
    });

    if (!existing) {
      throw new Error("COLLECTION_NOT_FOUND");
    }

    try {
      return await prisma.collection.update({
        where: { id: collectionId },
        data: {
          name: data.name,
          description: data.description || null,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new Error("DUPLICATE_NAME");
      }
      throw error;
    }
  }

  static async deleteCollection(collectionId: string, userId: string) {
    const result = await prisma.collection.deleteMany({
      where: {
        id: collectionId,
        userId,
      },
    });

    if (result.count === 0) {
      throw new Error("COLLECTION_NOT_FOUND");
    }

    return true;
  }

  static async toggleRecipeInCollection(
    collectionId: string,
    recipeId: string,
    userId: string
  ): Promise<{ added: boolean }> {
    const [collection, recipe] = await Promise.all([
      prisma.collection.findFirst({
        where: { id: collectionId, userId },
        select: { id: true },
      }),
      prisma.recipe.findUnique({
        where: { id: recipeId },
        select: { id: true },
      }),
    ]);

    if (!collection) {
      throw new Error("COLLECTION_NOT_FOUND");
    }

    if (!recipe) {
      throw new Error("RECIPE_NOT_FOUND");
    }

    const existing = await prisma.collectionRecipe.findUnique({
      where: {
        collectionId_recipeId: {
          collectionId,
          recipeId,
        },
      },
      select: { id: true },
    });

    if (existing) {
      await prisma.collectionRecipe.delete({
        where: { id: existing.id },
      });
      return { added: false };
    }

    await prisma.collectionRecipe.create({
      data: {
        collectionId,
        recipeId,
      },
    });

    return { added: true };
  }
}