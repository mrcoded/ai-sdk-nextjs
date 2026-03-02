import { convertToModelMessages, streamText, UIMessage } from "ai";
import { google } from "@ai-sdk/google";

export async function POST(request: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await request.json();

    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: google("gemini-3-flash-preview"),
      messages: modelMessages,
      providerOptions: {
        google: {
          reasoningSummary: "auto",
          reasoningEffort: "low",
        },
      },
    });

    return result.toUIMessageStreamResponse({ sendReasoning: true });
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
