import { z } from "zod";

// schema.ts
export const pokemonSchema = z.object({
  name: z.string(),
  abilities: z.array(z.string()),
});

export const pokemonUISchema = z.object({
  elements: z.array(pokemonSchema),
});
