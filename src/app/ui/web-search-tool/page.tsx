"use client";

import React, { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { ChatMessage } from "../../api/web-search-tool/route";

const WebSearchToolPage = () => {
  const [input, setInput] = useState(""); //user input

  // by default, useChat will send messages to /api/chat
  const { messages, sendMessage, status, error, stop } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: "/api/web-search-tool",
    }),
  });

  const onComplete = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage({ text: input });
    setInput("");
  };
  return (
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      {error && <div className="text-red-500 mb-4">{error.message}</div>}

      {messages.map((message) => {
        const sources = message.parts.filter(
          (part) => part.type === "source-url",
        );
        console.log(sources);

        return (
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

                case "tool-google_search":
                  switch (part.state) {
                    case "input-streaming":
                      return (
                        <div
                          key={`${message.id}-getWeather-${index}`}
                          className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                        >
                          <div className="text-sm text-zinc-500">
                            Preparing to search...
                          </div>
                          <pre className="text-xs text-zinc-600 mt-1">
                            {JSON.stringify(part.input, null, 2)}
                          </pre>
                        </div>
                      );
                    case "input-available":
                      return (
                        <div
                          key={`${message.id}-getWeather-${index}`}
                          className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                        >
                          <div className="text-sm text-zinc-400">
                            Searching the web...
                          </div>
                          <pre className="text-xs text-zinc-600 mt-1">
                            {JSON.stringify(part.input, null, 2)}
                          </pre>
                        </div>
                      );
                    case "output-available":
                      return (
                        <React.Fragment
                          key={`${message.id}-getWeather-${index}`}
                        >
                          <div
                            key={`${message.id}-getWeather-${index}`}
                            className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                          >
                            <div className="text-sm text-zinc-400">
                              Web search complete
                            </div>
                          </div>

                          {message.role === "assistant" &&
                            sources.length > 0 && (
                              <div className="mb-2">
                                <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="text-blue-600 dark:text-blue-400 text-sm font-medium">
                                      Sources ({sources.length})
                                    </span>
                                  </div>

                                  <div className="space-y-2">
                                    {sources.map((part, i) => {
                                      if (part.type === "source-url") {
                                        return (
                                          <a
                                            title={part.url}
                                            key={`${message.id}-source-url-${i}`}
                                            href={part.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm underline truncate"
                                          >
                                            {part.title || part.url}
                                          </a>
                                        );
                                      }
                                    })}
                                  </div>
                                </div>
                              </div>
                            )}
                        </React.Fragment>
                      );
                    case "output-error":
                      return (
                        <div
                          key={`${message.id}-getWeather-${index}`}
                          className="bg-zinc-800/50 border border-zinc-700 p-2 rounded mt-1"
                        >
                          <div className="text-sm text-red-400">
                            Web search failed: {part.errorText}:
                          </div>
                        </div>
                      );
                    default:
                      return null;
                  }
                  return null;
                default:
                  return null;
              }
            })}
          </div>
        );
      })}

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
      </form>
    </div>
  );
};

export default WebSearchToolPage;
