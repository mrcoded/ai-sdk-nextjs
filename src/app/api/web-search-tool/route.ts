import z from "zod";
import {
  convertToModelMessages,
  InferUITools,
  stepCountIs,
  UIDataTypes,
  streamText,
  UIMessage,
} from "ai";
import { google } from "@ai-sdk/google";

const tools = {
  google_search: google.tools.googleSearch({}),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(request: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await request.json();
    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: google("gemini-2.5-flash"),
      messages: modelMessages,
      toolChoice: "auto",
      tools,
      stopWhen: stepCountIs(4),
    });

    return result.toUIMessageStreamResponse({ sendSources: true });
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
