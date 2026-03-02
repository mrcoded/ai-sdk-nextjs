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
import { openai } from "@ai-sdk/openai";
import z from "zod";
import ImageKit from "imagekit";

const uploadImage = async (image: string) => {
  const imageKit = new ImageKit({
    urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT as string,
    publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY as string,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY as string,
  });

  const response = await imageKit.upload({
    file: image,
    fileName: "generated_image.jpg",
  });

  return response.url;
};

const tools = {
  generateImage: tool({
    description: "Generate an image from a prompt",
    inputSchema: z.object({
      prompt: z.string().describe("The prompt to generate an image for"),
    }),
    execute: async ({ prompt }) => {
      const { image } = await generateImage({
        model: openai.imageModel("dall-e-3"),
        prompt,
        size: "1024x1024",
        providerOptions: {
          google: {
            style: "vivid",
            quality: "hd",
          },
        },
      });

      const imageUrl = await uploadImage(image.base64);

      return imageUrl;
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

  changeBackground: tool({
    description:
      "Replace image background with AI-generated scenes based on text prompt",
    inputSchema: z.object({
      imageUrl: z.string().describe("URL of the uploaded image"),
      backgroundPrompt: z
        .string()
        .describe(
          "Description of the new background (e.g., 'modern office', 'tropical beach sunset', 'A city in the future')",
        ),
    }),
    outputSchema: z.string().describe("URL of the transformed image"),
  }),

  removeBackground: tool({
    description: "Remove the image background",
    inputSchema: z.object({
      imageUrl: z.string().describe("URL of the uplodaed image"),
    }),
    outputSchema: z.string().describe("URL of the transformed image"),
  }),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(request: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await request.json();

    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: openai("gpt-5-mini"),
      messages: modelMessages,
      tools,
      stopWhen: stepCountIs(3),
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Error processing client side tools", error);
    return Response.json(
      {
        error: "Failed to process client side tools.",
      },
      { status: 500 },
    );
  }
}
