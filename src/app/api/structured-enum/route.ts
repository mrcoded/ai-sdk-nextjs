import { google } from "@ai-sdk/google";
import { streamText, Output } from "ai";

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    const result = streamText({
      model: google("gemini-2.5-flash-lite"),
      output: Output.choice({
        options: ["positive", "negative", "neutral"],
      }),
      prompt: "Classify the sentiment in this text " + text,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Error analyzing sentiment", error);
    return Response.json(
      {
        error: "Failed to stream sentiment.",
      },
      { status: 500 },
    );
  }
}
