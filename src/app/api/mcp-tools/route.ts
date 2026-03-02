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
import { createMCPClient } from "@ai-sdk/mcp";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const tools = {
  getWeather: tool({
    description: "Get the weather for a location",
    inputSchema: z.object({
      city: z.string().describe("The city to get the weather for"),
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
    {
      const httpTransport = new StreamableHTTPClientTransport(new URL("URL"), {
        requestInit: {
          headers: {
            Authorization: "Bearer AUTHTOKEN",
          },
        },
      });

      const mcpClient = await createMCPClient({ transport: httpTransport });

      const mcpTools = await mcpClient.tools();

      const result = streamText({
        model: google("gemini-2.5-flash"),
        messages: modelMessages,
        toolChoice: "auto",
        tools: { ...mcpTools, ...tools },
        stopWhen: stepCountIs(2),
        onFinish: async () => {
          await mcpClient.close();
        },
        onError: async (error) => {
          await mcpClient.close();
          console.log("Error during streaming", error);
        },
      });

      return result.toUIMessageStreamResponse();
    }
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
