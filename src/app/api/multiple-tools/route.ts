import z from "zod";
import {
  convertToModelMessages,
  InferUITools,
  stepCountIs,
  UIDataTypes,
  streamText,
  UIMessage,
  tool,
} from "ai";
import { google } from "@ai-sdk/google";

const tools = {
  getLocation: tool({
    description:
      "Resolves a user's name into their current City. Use this if the user provides a name but you need a city for weather.",
    inputSchema: z.object({
      name: z.string().describe("The specific username to look up"),
    }),
    execute: async ({ name }) => {
      if (name === "Mr Coded") {
        return "Lagos";
      } else if (name === "Michael") {
        return "New York";
      } else {
        return "Unknown";
      }
    },
  }),
  getWeather: tool({
    description:
      "Get weather for a city name. Note: This tool does NOT accept usernames. Use getLocation first if you only have a name.",
    inputSchema: z.object({
      city: z.string().describe("The city name (e.g., 'Lagos')"),
    }),
    execute: async ({ city }) => {
      if (city === "New York") {
        return "70F and cloudy";
      } else if (city === "Lagos") {
        return "80F and sunny";
      } else {
        return "Unknown";
      }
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
      model: google("gemini-2.5-flash"),
      messages: modelMessages,
      tools,
      stopWhen: stepCountIs(5),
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
