import { convertToModelMessages, streamText, UIMessage } from "ai";
import { google } from "@ai-sdk/google";

export async function POST(request: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await request.json();

    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: google("gemini-2.5-flash"),
      // messages: await convertToModelMessages(messages),
      messages: [
        {
          role: "system",
          content:
            "You are a helpful coding assistant, keep responses under 3 sentences and focus on practical examples.",
        }, //tell the ai what it is, length constraint, focus area of response.
        ...modelMessages,
      ],
      // strips away metadata like timestamps and
      //convert UI messages to format that ai model expects
    });

    //GET token usage after streaming
    result.usage.then((usage) => {
      console.log({
        messageCount: messages.length,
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
