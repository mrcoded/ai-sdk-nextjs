import { google } from "@ai-sdk/google";
import { streamText, Output } from "ai";
import { recipeSchema } from "./schema";

export async function POST(request: Request) {
  try {
    const { dish } = await request.json();

    const result = streamText({
      model: google("gemini-2.5-flash"),
      output: Output.object({
        schema: recipeSchema,
      }),
      prompt: "Generate a recipe for " + dish,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Error generating recipe", error);
    return Response.json(
      {
        error: "Failed to stream recipe.",
      },
      { status: 500 },
    );
  }
}
