import { z } from "zod";

function normalizeRegion(val: string): string {
  const cleaned = val.trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  return cleaned
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const difficultyEnum = z.enum(["FACIL", "MEDIA", "DIFICIL"], {
  message: "Selecciona una dificultad válida",
});

export const CATEGORY_VALUES = [
  "ENTRANTES_TAPAS",
  "ENSALADAS",
  "SOPAS_CALDOS",
  "CREMAS_PURES",
  "ARROCES_FIDEUAS",
  "PASTAS",
  "LEGUMBRES_POTAJES",
  "VERDURAS_HORTALIZAS",
  "CARNES_AVES",
  "PESCADOS_MARISCOS",
  "HUEVOS_TORTILLAS",
  "MASAS_PANES",
  "BOCADILLOS_SANDWICHES",
  "SALSAS_ALINOS",
  "GUARNICIONES",
  "DESAYUNOS_BRUNCH",
  "POSTRES_REPOSTERIA",
  "MERMELADAS_CONSERVAS",
  "BEBIDAS",
  "OTROS",
] as const;

export const categoryEnum = z.enum(CATEGORY_VALUES, {
  message: "Selecciona una categoría válida",
});

export type CategoryValue = z.infer<typeof categoryEnum>;

export const CATEGORY_LABELS: Record<CategoryValue, string> = {
  ENTRANTES_TAPAS: "Entrantes y Tapas",
  ENSALADAS: "Ensaladas",
  SOPAS_CALDOS: "Sopas y Caldos",
  CREMAS_PURES: "Cremas y Purés",
  ARROCES_FIDEUAS: "Arroces y Fideuás",
  PASTAS: "Pastas",
  LEGUMBRES_POTAJES: "Legumbres y Potajes",
  VERDURAS_HORTALIZAS: "Verduras y Hortalizas",
  CARNES_AVES: "Carnes y Aves",
  PESCADOS_MARISCOS: "Pescados y Mariscos",
  HUEVOS_TORTILLAS: "Huevos y Tortillas",
  MASAS_PANES: "Masas y Panes",
  BOCADILLOS_SANDWICHES: "Bocadillos y Sándwiches",
  SALSAS_ALINOS: "Salsas y Aliños",
  GUARNICIONES: "Guarniciones",
  DESAYUNOS_BRUNCH: "Desayunos y Brunch",
  POSTRES_REPOSTERIA: "Postres y Repostería",
  MERMELADAS_CONSERVAS: "Mermeladas y Conservas",
  BEBIDAS: "Bebidas y Cócteles",
  OTROS: "Otros",
};

export const ingredientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre del ingrediente no puede estar vacío")
    .max(100, "El nombre del ingrediente no puede superar los 100 caracteres")
    .refine(
      (val) => /^[\p{L}\p{N}\s,'’\-·()%./]+$/u.test(val),
      {
        message:
          "El ingrediente solo puede contener texto, números y signos básicos (sin emojis)",
      }
    ),
  quantity: z.coerce
    .number({ message: "La cantidad debe ser un número" })
    .positive("La cantidad debe ser positiva")
    .optional()
    .nullable(),
  unit: z
    .string()
    .trim()
    .max(30, "La unidad no puede superar los 30 caracteres")
    .optional()
    .nullable()
    .or(z.literal("")),
  order: z.number().int().nonnegative().default(0),
});

export const stepSchema = z.object({
  instruction: z
    .string()
    .trim()
    .min(3, "La instrucción del paso debe tener al menos 3 caracteres")
    .max(1500, "Cada paso no puede superar los 1500 caracteres"),
  order: z.number().int().positive("El orden del paso debe ser mayor que 0"),
});

export const recipeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "El título debe tener al menos 3 caracteres")
    .max(120, "El título no puede superar los 120 caracteres"),
  description: z
    .string()
    .trim()
    .min(10, "Añade una breve descripción de al menos 10 caracteres")
    .max(600, "La descripción breve no puede superar los 600 caracteres"),
  prepTime: z.coerce
    .number({ message: "Introduce el tiempo de preparación en minutos" })
    .int("Debe ser un número entero")
    .positive("El tiempo de preparación debe ser mayor que 0 minutos")
    .max(10080, "El tiempo de preparación no puede superar 10080 minutos (7 días)"),
  cookTime: z.coerce
    .number({ message: "Introduce el tiempo de cocinado en minutos" })
    .int("Debe ser un número entero")
    .nonnegative("No puede ser negativo")
    .max(10080, "El tiempo de cocinado no puede superar 10080 minutos (7 días)")
    .optional()
    .nullable(),
  servings: z.coerce
    .number({ message: "Introduce el número de raciones" })
    .int("Las raciones deben ser un número entero")
    .positive("Debe ser al menos 1 ración")
    .max(500, "El número de raciones no puede superar 500")
    .optional()
    .nullable(),
  difficulty: difficultyEnum.default("FACIL"),
  category: categoryEnum,
  region: z
    .string()
    .trim()
    .max(60, "El nombre de la comarca o región no puede superar los 60 caracteres")
    .refine(
      (val) => val === "" || /^[\p{L}\s,'’\-·]+$/u.test(val),
      {
        message:
          "La región solo puede contener letras, espacios y signos básicos (sin emojis ni números)",
      }
    )
    .transform((val) => normalizeRegion(val))
    .optional()
    .nullable(),
  familyStory: z
    .string()
    .trim()
    .max(800, "La historia familiar no puede superar los 800 caracteres")
    .optional()
    .nullable()
    .or(z.literal("")),
  imageUrl: z
    .string()
    .url("La URL de la imagen no es válida")
    .optional()
    .nullable()
    .or(z.literal("")),
  isPublished: z.boolean().default(true),
  ingredients: z
    .array(ingredientSchema)
    .min(1, "Debes añadir al menos un ingrediente a la receta"),
  steps: z
    .array(stepSchema)
    .min(1, "Debes incluir al menos un paso de preparación"),
});

export type RecipeInput = z.infer<typeof recipeSchema>;
export type IngredientInput = z.infer<typeof ingredientSchema>;
export type StepInput = z.infer<typeof stepSchema>;