"use client";

import { useRef, useState } from "react";

import { Image } from "@imagekit/next";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
} from "ai";

import { Paperclip } from "lucide-react";
import { ChatMessage } from "../../api/client-side-tools/route";

function buildTransformUrl(baseUrl: string, transformation: string): string {
  const seperator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${seperator}tr=${transformation}`;
}

const ClientSideToolPage = () => {
  const [input, setInput] = useState(""); //user input
  const [files, setFiles] = useState<FileList | undefined>(undefined);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // by default, useChat will send messages to /api/chat
  const { messages, sendMessage, status, error, stop, addToolResult } =
    useChat<ChatMessage>({
      transport: new DefaultChatTransport({
        api: "/api/client-side-tools",
      }),
      sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
      //run the execure fn clientside
      async onToolCall({ toolCall }) {
        if (toolCall.dynamic) {
          return;
        }
        switch (toolCall.toolName) {
          case "changeBackground":
            {
              const { imageUrl, backgroundPrompt } = toolCall.input;

              const transformation = `e-changebg-prompt:${backgroundPrompt}`;
              const transformedUrl = buildTransformUrl(
                imageUrl,
                transformation,
              );

              addToolResult({
                tool: "changeBackground",
                toolCallId: toolCall.toolCallId,
                output: transformedUrl,
              });
            }

            break;
          case "removeBackground":
            {
              const { imageUrl } = toolCall.input;

              const transformation = `e-bgremove`;
              const transformedUrl = buildTransformUrl(
                imageUrl,
                transformation,
              );

              addToolResult({
                tool: "removeBackground",
                toolCallId: toolCall.toolCallId,
                output: transformedUrl,
              });
            }
            break;
        }
      },
    });

  const onComplete = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage({ text: input, files });
    setInput("");
    setFiles(undefined);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col w-full max-w-md pt-12 pb-36 mx-auto stretch">
      {error && <div className="text-red-500 mb-4">{error.message}</div>}

      {messages.map((message) => (
        <div key={message.id} className="mb-4">
          <div className="font-semibold">
            {message.role === "user" ? "Coded" : "AI"}
          </div>
          {message.parts.map((part, index) => {
            switch (part.type) {
              case "text":
                return (
                  <div
                    key={`${message.id}-${index}`}
                    className="whitespace-pre-wrap"
                  >
                    {part.text}
                  </div>
                );
              case "file":
                if (part.mediaType?.startsWith("image/")) {
                  return (
                    <Image
                      key={`${message.id}-${index}`}
                      src={part.url}
                      alt={part.filename ?? `attachment-${index}`}
                      width={500}
                      height={500}
                      className="my-2 rounded"
                    />
                  );
                }
                //to read PDFs
                if (part.mediaType?.startsWith("application/pdf")) {
                  return (
                    <iframe
                      key={`${message.id}-${index}`}
                      src={part.url}
                      width="500"
                      height="600"
                      title={part.filename ?? `attachment-${index}`}
                    />
                  );
                }
                return null;
              case "tool-changeBackground":
                switch (part.state) {
                  case "input-available":
                    return (
                      <div
                        key={`${message.id}-changeBackground-${index}`}
                        className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                      >
                        <div className="text-sm text-zinc-400">
                          Changing background to: {part.input.backgroundPrompt}
                        </div>
                      </div>
                    );
                  case "output-available":
                    return (
                      <div
                        key={`${message.id}-changeBackground-${index}`}
                        className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                      >
                        <div className="text-sm text-zinc-400">
                          Background changed:
                        </div>
                        <Image
                          urlEndpoint={
                            process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT
                          }
                          src={part.output}
                          alt="Transformed Image"
                          width={500}
                          height={500}
                          className="rounded-lg"
                        />
                      </div>
                    );

                  default:
                    return null;
                }
              case "tool-removeBackground":
                switch (part.state) {
                  case "input-available":
                    return (
                      <div
                        key={`${message.id}-removeBackground-${index}`}
                        className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                      >
                        <div className="text-sm text-zinc-400">
                          Removing background:
                        </div>
                      </div>
                    );
                  case "output-available":
                    return (
                      <div
                        key={`${message.id}-removeBackground-${index}`}
                        className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                      >
                        <div className="text-sm text-zinc-400">
                          Background removed:
                        </div>
                        <Image
                          urlEndpoint={
                            process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT
                          }
                          src={part.output}
                          alt="Transformed Image"
                          width={500}
                          height={500}
                          className="rounded-lg"
                        />
                      </div>
                    );

                  default:
                    return null;
                }
              case "tool-generateImage":
                switch (part.state) {
                  case "input-streaming":
                    return (
                      <div
                        key={`${message.id}-generateImage-${index}`}
                        className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                      >
                        <div className="text-sm text-zinc-500">
                          Recieving Image generation request...
                        </div>
                        <pre className="text-xs text-zinc-600 mt-1">
                          {JSON.stringify(part.input, null, 2)}
                        </pre>
                      </div>
                    );
                  case "input-available":
                    return (
                      <div
                        key={`${message.id}-generatedImage-${index}`}
                        className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                      >
                        <div className="text-sm text-zinc-400">
                          Generating image for {part.input.prompt}...
                        </div>
                      </div>
                    );
                  case "output-available":
                    return (
                      <div
                        key={`${message.id}-generatedImage-${index}`}
                        className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                      >
                        <div className="text-sm text-zinc-400">
                          Generated Image:
                        </div>
                        <Image
                          urlEndpoint={
                            process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT
                          }
                          src={part.output}
                          alt="Generated Image"
                          width={500}
                          height={500}
                          className="rounded-lg"
                        />
                      </div>
                    );
                  case "output-error":
                    return (
                      <div
                        key={`${message.id}-generatedImage-${index}`}
                        className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                      >
                        <div className="text-sm text-red-400">
                          Error generating image: {part.errorText}:
                        </div>
                      </div>
                    );
                  default:
                    return null;
                }
              default:
                return null;
            }
          })}
        </div>
      ))}

      {(status === "submitted" || status === "streaming") && (
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
          </div>
        </div>
      )}

      <form
        onSubmit={onComplete}
        className="fixed bottom-0 w-full max-w-md mx-auto left-0 right-0 p-4 bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 shadow-md"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="file-upload"
              className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-800 cursor-pointer transition-colors hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              {/* icon */}
              <Paperclip className="size-4" />
              {files?.length
                ? `${files.length} file(S) attached`
                : `Attach files`}
            </label>
            <input
              id="file-upload"
              type="file"
              className="hidden"
              onChange={(event) => {
                if (event.target.files) {
                  setFiles(event.target.files);
                }
              }}
              multiple
              ref={fileInputRef}
            />
          </div>
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="How can I help you?"
              className="flex-1 dark:bg-zinc-800 p-2 border border-zinc-300 dark:border-zinc-700 shadow-xl rounded-sm ring-1 ring-zinc-300 dark:ring-zinc-200 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            />
            {status === "submitted" || status === "streaming" ? (
              <button
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 cursor-pointer transition-all"
                onClick={stop}
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={status !== "ready"}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default ClientSideToolPage;
