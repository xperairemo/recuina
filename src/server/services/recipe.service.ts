import { prisma } from "@/lib/prisma";
import { RecipeInput } from "@/lib/validations/recipe";
import { RecipeCardItem, RecipeFiltersQuery, RecipeWithDetails } from "@/types/recipe.types";
import { Category, Difficulty, Prisma } from "@prisma/client";
import { NotificationService } from "@/server/services/notification.service";

export class RecipeService {
  
  static async getRecipes(filters?: RecipeFiltersQuery): Promise<RecipeCardItem[]> {
    const where: Prisma.RecipeWhereInput = {
      isPublished: true,
    };

    if (filters?.search) {
      where.OR = [
        { title: { contains: filters.search, mode: "insensitive" } },
        { description: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    if (filters?.region) {
      where.region = { equals: filters.region, mode: "insensitive" };
    }

    if (filters?.difficulty) {
      where.difficulty = filters.difficulty;
    }

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.ingredients && filters.ingredients.length > 0) {
      where.AND = filters.ingredients.map((ing) => ({
        ingredients: {
          some: {
            name: {
              contains: ing,
              mode: "insensitive",
            },
          },
        },
      }));
    }

    const recipes = await prisma.recipe.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        _count: {
          select: {
            favorites: true,
          },
        },
        ingredients: {
          select: {
            name: true,
          },
        },
      },
    });

    let result = recipes;

    if (filters?.maxTotalTime) {
      result = result.filter(
        (r) => r.prepTime + (r.cookTime ?? 0) <= filters.maxTotalTime!
      );
    }

    return result;
  }

  static async getAvailableRegions(): Promise<string[]> {
    const results = await prisma.recipe.findMany({
      where: {
        isPublished: true,
        region: { not: null },
      },
      select: { region: true },
    });

    const uniqueRegions = new Map<string, string>();

    for (const r of results) {
      if (!r.region) continue;
      const cleaned = r.region.trim().replace(/\s+/g, " ");
      if (!cleaned) continue;

      const key = cleaned.toLowerCase();
      if (!uniqueRegions.has(key)) {
        const formatted = cleaned
          .toLowerCase()
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
        uniqueRegions.set(key, formatted);
      }
    }

    return Array.from(uniqueRegions.values()).sort((a, b) =>
      a.localeCompare(b, "es")
    );
  }

  static async getAvailableIngredients(): Promise<string[]> {
    const results = await prisma.ingredient.findMany({
      where: {
        recipe: {
          isPublished: true,
        },
      },
      select: {
        name: true,
      },
    });

    const validIngredientRegex = /^[\p{L}\p{N}\s,'’\-·()%./]+$/u;
    const counts = new Map<string, { label: string; count: number }>();

    for (const ing of results) {
      const cleaned = ing.name.trim().replace(/\s+/g, " ");
      if (!cleaned || !validIngredientRegex.test(cleaned)) continue;

      const key = cleaned.toLowerCase();
      const current = counts.get(key);

      if (current) {
        current.count += 1;
      } else {
        const label =
          cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
        counts.set(key, { label, count: 1 });
      }
    }

    return Array.from(counts.values())
      .sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        return a.label.localeCompare(b.label, "es");
      })
      .map((item) => item.label);
  }

  static async getRecipeById(id: string): Promise<RecipeWithDetails | null> {
    return prisma.recipe.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        ingredients: {
          orderBy: {
            order: "asc",
          },
        },
        steps: {
          orderBy: {
            order: "asc",
          },
        },
        _count: {
          select: {
            favorites: true,
            comments: true,
          },
        },
      },
    });
  }

  static async getRecipesByAuthorId(authorId: string): Promise<RecipeCardItem[]> {
    return prisma.recipe.findMany({
      where: { authorId },
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        _count: {
          select: {
            favorites: true,
          },
        },
      },
    });
  }

  static async getFavoriteRecipesByUserId(userId: string): Promise<RecipeCardItem[]> {
    const favorites = await prisma.favorite.findMany({
      where: { userId },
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
            _count: {
              select: {
                favorites: true,
              },
            },
          },
        },
      },
    });
    return favorites.map((fav) => fav.recipe);
  }

  static async getUserFavoriteIds(userId: string): Promise<string[]> {
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      select: { recipeId: true },
    });
    return favorites.map((f) => f.recipeId);
  }

  static async toggleFavorite(
    userId: string,
    recipeId: string
  ): Promise<{ isFavorite: boolean }> {
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_recipeId: {
          userId,
          recipeId,
        },
      },
    });

    if (existing) {
      await prisma.favorite.delete({
        where: { id: existing.id },
      });
      return { isFavorite: false };
    }

    await prisma.favorite.create({
      data: {
        userId,
        recipeId,
      },
    });

    // Notificar al autor de la receta
    const recipe = await prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { authorId: true },
    });

    if (recipe) {
      await NotificationService.createNotification({
        userId: recipe.authorId,
        actorId: userId,
        type: "FAVORITE",
        recipeId,
      });
    }

    return { isFavorite: true };
  }

  static async getUserStats(userId: string): Promise<{
    myRecipesCount: number;
    favoritesCount: number;
    collectionsCount: number;
  }> {
    const [myRecipesCount, favoritesCount, collectionsCount] =
      await Promise.all([
        prisma.recipe.count({
          where: { authorId: userId },
        }),
        prisma.favorite.count({
          where: { userId },
        }),
        prisma.collection.count({
          where: { userId },
        }),
      ]);
    return { myRecipesCount, favoritesCount, collectionsCount };
  }

  static async createRecipe(authorId: string, data: RecipeInput): Promise<RecipeWithDetails> {
    return prisma.recipe.create({
      data: {
        title: data.title,
        description: data.description,
        prepTime: data.prepTime,
        cookTime: data.cookTime ?? null,
        servings: data.servings,
        difficulty: data.difficulty as Difficulty,
        category: data.category as Category,
        region: data.region || null,
        familyStory: data.familyStory || null,
        imageUrl: data.imageUrl || null,
        isPublished: data.isPublished ?? true,
        authorId,
        ingredients: {
          create: data.ingredients.map((ing, index) => ({
            name: ing.name,
            quantity: ing.quantity ?? null,
            unit: ing.unit || null,
            order: ing.order ?? index + 1,
          })),
        },
        steps: {
          create: data.steps.map((st, index) => ({
            instruction: st.instruction,
            order: st.order ?? index + 1,
          })),
        },
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        ingredients: {
          orderBy: {
            order: "asc",
          },
        },
        steps: {
          orderBy: {
            order: "asc",
          },
        },
        _count: {
          select: {
            favorites: true,
            comments: true,
          },
        },
      },
    });
  }

  static async updateRecipe(
    recipeId: string,
    authorId: string,
    data: RecipeInput
  ): Promise<{ updated: boolean; previousImageUrl: string | null }> {
    const existing = await prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { authorId: true, imageUrl: true },
    });

    if (!existing || existing.authorId !== authorId) {
      return { updated: false, previousImageUrl: null };
    }

    await prisma.recipe.update({
      where: { id: recipeId },
      data: {
        title: data.title,
        description: data.description,
        prepTime: data.prepTime,
        cookTime: data.cookTime ?? null,
        servings: data.servings,
        difficulty: data.difficulty as Difficulty,
        category: data.category as Category,
        region: data.region || null,
        familyStory: data.familyStory || null,
        imageUrl: data.imageUrl || null,
        isPublished: data.isPublished ?? true,
        ingredients: {
          deleteMany: {},
          create: data.ingredients.map((ing, index) => ({
            name: ing.name,
            quantity: ing.quantity ?? null,
            unit: ing.unit || null,
            order: ing.order ?? index + 1,
          })),
        },
        steps: {
          deleteMany: {},
          create: data.steps.map((st, index) => ({
            instruction: st.instruction,
            order: st.order ?? index + 1,
          })),
        },
      },
    });

    return { updated: true, previousImageUrl: existing.imageUrl };
  }

  static async deleteRecipe(
    recipeId: string,
    authorId: string,
    isAdmin = false
  ): Promise<{ deleted: boolean; imageUrl: string | null }> {
    const recipe = await prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { authorId: true, imageUrl: true },
    });

    if (!recipe || (recipe.authorId !== authorId && !isAdmin)) {
      return { deleted: false, imageUrl: null };
    }

    await prisma.recipe.delete({
      where: { id: recipeId },
    });
    return { deleted: true, imageUrl: recipe.imageUrl };
  }

  static async getCommentsByRecipeId(recipeId: string, currentUserId?: string) {
    return prisma.comment.findMany({
      where: {
        recipeId,
        parentId: null, // Solo comentarios principales (nivel 0)
      },
      orderBy: { createdAt: "desc" }, // Los más recientes arriba
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        _count: {
          select: {
            likes: true,
          },
        },
        likes: currentUserId
          ? {
              where: { userId: currentUserId },
              select: { userId: true },
            }
          : false,
        replies: {
          orderBy: { createdAt: "asc" }, // Las respuestas en orden cronológico
          include: {
            author: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
            _count: {
              select: {
                likes: true,
              },
            },
            likes: currentUserId
              ? {
                  where: { userId: currentUserId },
                  select: { userId: true },
                }
              : false,
          },
        },
      },
    });
  }

  static async toggleCommentLike(
    userId: string,
    commentId: string
  ): Promise<{ isLiked: boolean; likesCount: number; recipeId: string }> {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, authorId: true, recipeId: true },
    });

    if (!comment) {
      throw new Error("COMMENT_NOT_FOUND");
    }

    const existing = await prisma.commentLike.findUnique({
      where: {
        userId_commentId: {
          userId,
          commentId,
        },
      },
    });

    if (existing) {
      await prisma.commentLike.delete({
        where: { id: existing.id },
      });

      const likesCount = await prisma.commentLike.count({
        where: { commentId },
      });

      return { isLiked: false, likesCount, recipeId: comment.recipeId };
    }

    await prisma.commentLike.create({
      data: {
        userId,
        commentId,
      },
    });

    // Notificar al autor del comentario (NotificationService ya filtra si userId === actorId)
    await NotificationService.createNotification({
      userId: comment.authorId,
      actorId: userId,
      type: "COMMENT_LIKE",
      recipeId: comment.recipeId,
      commentId: comment.id,
    });

    const likesCount = await prisma.commentLike.count({
      where: { commentId },
    });

    return { isLiked: true, likesCount, recipeId: comment.recipeId };
  }

  static async createComment(
    authorId: string,
    recipeId: string,
    content: string,
    parentId?: string | null
  ) {
    const lastComment = await prisma.comment.findFirst({
      where: { authorId },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    });

    if (lastComment) {
      const secondsSinceLast = (Date.now() - lastComment.createdAt.getTime()) / 1000;
      if (secondsSinceLast < 15) {
        throw new Error("RATE_LIMIT");
      }
    }

    let parentAuthorId: string | null = null;

    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
        select: { id: true, recipeId: true, parentId: true, authorId: true },
      });

      if (!parentComment || parentComment.recipeId !== recipeId) {
        throw new Error("INVALID_PARENT");
      }

      if (parentComment.parentId !== null) {
        throw new Error("MAX_DEPTH_REACHED");
      }

      parentAuthorId = parentComment.authorId;
    }

    const newComment = await prisma.comment.create({
      data: {
        authorId,
        recipeId,
        content,
        parentId: parentId || null,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    if (parentId && parentAuthorId) {
      await NotificationService.createNotification({
        userId: parentAuthorId,
        actorId: authorId,
        type: "REPLY",
        recipeId,
        commentId: newComment.id,
      });
    } else {
      const recipe = await prisma.recipe.findUnique({
        where: { id: recipeId },
        select: { authorId: true },
      });

      if (recipe) {
        await NotificationService.createNotification({
          userId: recipe.authorId,
          actorId: authorId,
          type: "COMMENT",
          recipeId,
          commentId: newComment.id,
        });
      }
    }

    return newComment;
  }

  static async deleteComment(commentId: string, userId: string): Promise<boolean> {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      include: {
        recipe: {
          select: { authorId: true },
        },
      },
    });

    if (!comment) {
      return false;
    }

    const canDelete =
      comment.authorId === userId || comment.recipe.authorId === userId;

    if (!canDelete) {
      return false;
    }

    await prisma.comment.delete({
      where: { id: commentId },
    });

    return true;
  }
}