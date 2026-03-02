import { generateImage } from "ai";
import { google } from "@ai-sdk/google";

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    const { image } = await generateImage({
      model: google.image("gemini-2.5-flash-image"),
      prompt,
      size: "1024x1024",
      providerOptions: {
        google: {
          style: "vivid",
          quality: "hd",
        },
      },
    });

    return Response.json(image.base64);
  } catch (error) {
    console.error("Error generating image", error);
    return Response.json(
      {
        error: "Failed to generate image.",
      },
      { status: 500 },
    );
  }
}
