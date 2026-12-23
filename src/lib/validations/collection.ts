import { z } from "zod";

export const collectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre de la colección debe tener al menos 2 caracteres")
    .max(60, "El nombre de la colección no puede superar los 60 caracteres"),
  description: z
    .string()
    .trim()
    .max(300, "La descripción no puede superar los 300 caracteres")
    .optional()
    .nullable()
    .or(z.literal("")),
});

export const toggleCollectionRecipeSchema = z.object({
  collectionId: z.string().min(1, "Colección no válida"),
  recipeId: z.string().min(1, "Receta no válida"),
});

export type CollectionInput = z.infer<typeof collectionSchema>;
export type ToggleCollectionRecipeInput = z.infer<
  typeof toggleCollectionRecipeSchema
>;