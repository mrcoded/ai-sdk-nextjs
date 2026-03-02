import { convertToModelMessages, streamText, UIMessage } from "ai";
import { registry } from "./models";

export async function POST(request: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await request.json();

    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: registry.languageModel("openai:fast"),
      messages: modelMessages,
    });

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
