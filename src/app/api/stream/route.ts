import { streamText } from "ai";
import { google } from "@ai-sdk/google";

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    const result = streamText({
      model: google("gemini-2.5-flash"),
      prompt,
    });

    //GET token usage after streaming
    result.usage.then((usage) => {
      console.log({
        totalTokens: usage.totalTokens, //sum of both
        inputTokens: usage.inputTokens, //no. of tokens we sent
        outputTokens: usage.outputTokens, //no of tokens the model generated
      });
    });

    //toUIMessageStreamResponse() creates HTTP response that the UI(client) can understand
    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Error streaming chat completion", error);
    return Response.json(
      {
        error: "Failed to stream chat completion.",
      },
      { status: 500 },
    );
  }
}
