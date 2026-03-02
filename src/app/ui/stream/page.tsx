"use client";

import { useCompletion } from "@ai-sdk/react";

const StreamPage = () => {
  //useCompletion hook manages the state and logic for handling user input, making API requests, and streaming responses
  const {
    input,
    handleInputChange,
    handleSubmit,
    error,
    stop,
    setInput,
    isLoading,
    completion,
  } = useCompletion({
    api: "/api/stream",
  });

  return (
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      {/* // Display any error messages */}
      {error && <div className="text-red-500 mb-4">{error.message}</div>}
      {/* // Show loading state while waiting for the first response from the API */}
      {isLoading && !completion && <div>Generating Response...</div>}
      {/* // Display the completion as it streams in */}
      {completion && <div className="whitespace-pre-wrap">{completion}</div>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setInput("");
          handleSubmit(e);
        }}
        className="fixed bottom-0 w-full max-w-md mx-auto left-0 right-0 p-4 bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 shadow-md"
      >
        <div className="flex gap-2">
          <input
            value={input}
            onChange={handleInputChange}
            placeholder="Ask me anything..."
            className="flex-1 dark:bg-zinc-800 p-2 border border-zinc-300 dark:border-zinc-700 shadow-xl rounded-sm ring-1 ring-zinc-300 dark:ring-zinc-200 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
          />
          {isLoading ? (
            <button
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 cursor-pointer transition-all"
              onClick={stop}
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={isLoading}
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

export default StreamPage;
