import { google } from "@ai-sdk/google";
import { streamText, Output } from "ai";
import { pokemonSchema } from "./schema";

export async function POST(request: Request) {
  try {
    const { type } = await request.json();

    const result = streamText({
      model: google("gemini-2.5-flash"),
      output: Output.array({
        element: pokemonSchema,
      }),
      prompt: "Generate a list of 5 " + type + "type pokemon",
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Error generating pokemon list", error);
    return Response.json(
      {
        error: "Failed to stream pokemon list.",
      },
      { status: 500 },
    );
  }
}
