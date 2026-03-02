import { google } from "@ai-sdk/google";
import { embed, embedMany } from "ai";

export async function POST(request: Request) {
  //embed turns texts into vectors
  try {
    const body = await request.json();

    //instead of multiple api calls to get embeddings use embedMany
    if (Array.isArray(body.texts)) {
      const { embeddings, values, usage } = await embedMany({
        model: google.embeddingModel("gemini-embedding-001"),
        values: body.texts,
        maxParallelCalls: 5, //process up to 5 embeddings at the same time
      });

      return Response.json({
        values,
        usage,
        dimensions: embeddings[0].length,
        embeddings,
      });
    }

    const { embedding, value, usage } = await embed({
      model: google.embeddingModel("gemini-embedding-001"),
      value: body.text,
    });

    return Response.json({
      value,
      usage,
      dimensions: embedding.length,
      embedding,
    });
  } catch (error) {
    console.error("Error generating embeddings", error);
    return Response.json(
      {
        error: "Failed to generate embeddings.",
      },
      { status: 500 },
    );
  }
}
