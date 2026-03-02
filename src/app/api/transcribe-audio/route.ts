import { experimental_transcribe as transcribe } from "ai";
import {
  elevenlabs,
  type ElevenLabsTranscriptionModelOptions,
} from "@ai-sdk/elevenlabs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
      return new Response("No audio file provided", { status: 400 });
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const transcript = await transcribe({
      model: elevenlabs.transcription("scribe_v1"),
      audio: uint8Array,
      providerOptions: {
        elevenlabs: {
          languageCode: "en",
        } as ElevenLabsTranscriptionModelOptions,
      },
    });

    return Response.json(transcript);
  } catch (error) {
    console.error("Error transcribing audio", error);
    return Response.json(
      {
        error: "Failed to transcribe audio.",
      },
      { status: 500 },
    );
  }
}
