import { experimental_generateSpeech as generateSpeech } from "ai";
import {
  elevenlabs,
  type ElevenLabsTranscriptionModelOptions,
} from "@ai-sdk/elevenlabs";

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    const { audio } = await generateSpeech({
      model: elevenlabs.speech("eleven_multilingual_v2"),
      text,
      // voice: "yj30vwTGJxSHezdAGsv9", //required for 11Labs
      providerOptions: {
        elevenlabs: {
          languageCode: "en",
        } as ElevenLabsTranscriptionModelOptions,
      },
    });

    const cleanUint8Array = new Uint8Array(audio.uint8Array);

    // Now 'BlobPart' will accept it because the buffer is a strict ArrayBuffer
    const audioBlob = new Blob([cleanUint8Array], {
      type: audio.mediaType || "audio/mpeg",
    });

    return new Response(audioBlob, {
      headers: {
        "Content-Type": audio.mediaType || "audio/mpeg",
        "Content-Length": audio.uint8Array.length.toString(),
      },
    });
  } catch (error) {
    console.error("Error generating audio", error);
    return Response.json(
      {
        error: "Failed to generate audio.",
      },
      { status: 500 },
    );
  }
}
