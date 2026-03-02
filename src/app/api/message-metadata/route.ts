import { convertToModelMessages, streamText } from "ai";
import { google } from "@ai-sdk/google";
import { MyUIMessage } from "./types";

export async function POST(request: Request) {
  //metadata adds additional context like timestamps or token used,
  // important for debugging
  try {
    const { messages }: { messages: MyUIMessage[] } = await request.json();

    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: google("gemini-2.5-flash"),
      messages: modelMessages,
    });

    return result.toUIMessageStreamResponse({
      messageMetadata({ part }) {
        if (part.type === "start") {
          return {
            createdAt: Date.now(),
          };
        }
        if (part.type === "finish") {
          console.log(part.totalUsage);
          return {
            totalTokens: part.totalUsage.totalTokens,
          };
        }
      },
    });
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
