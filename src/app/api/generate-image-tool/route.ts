import {
  convertToModelMessages,
  generateImage,
  InferUITools,
  stepCountIs,
  streamText,
  tool,
  UIDataTypes,
  UIMessage,
} from "ai";
import { google } from "@ai-sdk/google";
import z from "zod";

const tools = {
  generateImage: tool({
    description: "Generate an image from a prompt",
    inputSchema: z.object({
      prompt: z.string().describe("The prompt to generate an image for"),
    }),
    execute: async ({ prompt }) => {
      const { image } = await generateImage({
        model: google.imageModel("gemini-3.1-flash-image-preview"),
        prompt,
        size: "1024x1024",
        providerOptions: {
          google: {
            style: "vivid",
            quality: "hd",
          },
        },
      });
      return image.base64;
    },
    toModelOutput() {
      //returned to ai to know how to respond in chat UI
      return {
        type: "content",
        value: [
          {
            type: "text",
            text: "generated image in base64",
          },
        ],
      };
    },
  }),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(request: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await request.json();

    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: google("gemini-2.5-flash-lite"),
      messages: modelMessages,
      tools,
      stopWhen: stepCountIs(2),
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Error generating image tool", error);
    return Response.json(
      {
        error: "Failed to generate image tool.",
      },
      { status: 500 },
    );
  }
}
