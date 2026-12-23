"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { CollectionService } from "@/server/services/collection.service";
import {
  collectionSchema,
  toggleCollectionRecipeSchema,
  type CollectionInput,
} from "@/lib/validations/collection";

export type ActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createCollectionAction(
  input: CollectionInput
): Promise<ActionResult<{ id: string; name: string }>> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      success: false,
      error: "Debes iniciar sesión para crear una colección.",
    };
  }

  const parsed = collectionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Revisa los datos de la colección.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const created = await CollectionService.createCollection(userId, parsed.data);
    revalidatePath("/mis-colecciones");
    return { success: true, data: { id: created.id, name: created.name } };
  } catch (error) {
    if (error instanceof Error && error.message === "DUPLICATE_NAME") {
      return {
        success: false,
        error: "Ya tienes una colección con ese nombre.",
        fieldErrors: { name: ["Ya existe una colección con este nombre."] },
      };
    }
    console.error("Error al crear colección:", error);
    return {
      success: false,
      error: "No se pudo crear la colección. Inténtalo de nuevo.",
    };
  }
}

export async function updateCollectionAction(
  collectionId: string,
  input: CollectionInput
): Promise<ActionResult<{ id: string; name: string }>> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      success: false,
      error: "Debes iniciar sesión para editar una colección.",
    };
  }

  const parsed = collectionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Revisa los datos de la colección.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await CollectionService.updateCollection(
      collectionId,
      userId,
      parsed.data
    );
    revalidatePath("/mis-colecciones");
    revalidatePath(`/mis-colecciones/${collectionId}`);
    return { success: true, data: { id: updated.id, name: updated.name } };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "DUPLICATE_NAME") {
        return {
          success: false,
          error: "Ya tienes otra colección con ese nombre.",
          fieldErrors: { name: ["Ya existe una colección con este nombre."] },
        };
      }
      if (error.message === "COLLECTION_NOT_FOUND") {
        return {
          success: false,
          error: "La colección no existe o no tienes permisos para editarla.",
        };
      }
    }
    console.error("Error al actualizar colección:", error);
    return {
      success: false,
      error: "No se pudo actualizar la colección. Inténtalo de nuevo.",
    };
  }
}

export async function deleteCollectionAction(
  collectionId: string
): Promise<ActionResult<null>> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      success: false,
      error: "Debes iniciar sesión para eliminar una colección.",
    };
  }

  try {
    await CollectionService.deleteCollection(collectionId, userId);
    revalidatePath("/mis-colecciones");
    return { success: true, data: null };
  } catch (error) {
    if (error instanceof Error && error.message === "COLLECTION_NOT_FOUND") {
      return {
        success: false,
        error: "La colección no existe o no tienes permisos para eliminarla.",
      };
    }
    console.error("Error al eliminar colección:", error);
    return {
      success: false,
      error: "No se pudo eliminar la colección. Inténtalo de nuevo.",
    };
  }
}

export async function toggleRecipeInCollectionAction(
  collectionId: string,
  recipeId: string
): Promise<ActionResult<{ added: boolean }>> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      success: false,
      error: "Debes iniciar sesión para guardar recetas en colecciones.",
    };
  }

  const parsed = toggleCollectionRecipeSchema.safeParse({
    collectionId,
    recipeId,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Datos de colección o receta no válidos.",
    };
  }

  try {
    const result = await CollectionService.toggleRecipeInCollection(
      parsed.data.collectionId,
      parsed.data.recipeId,
      userId
    );
    revalidatePath("/mis-colecciones");
    revalidatePath(`/mis-colecciones/${parsed.data.collectionId}`);
    revalidatePath(`/recetas/${parsed.data.recipeId}`);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "COLLECTION_NOT_FOUND") {
        return {
          success: false,
          error: "La colección no existe o no te pertenece.",
        };
      }
      if (error.message === "RECIPE_NOT_FOUND") {
        return {
          success: false,
          error: "La receta no existe.",
        };
      }
    }
    console.error("Error al actualizar receta en colección:", error);
    return {
      success: false,
      error: "No se pudo actualizar la colección. Inténtalo de nuevo.",
    };
  }
}