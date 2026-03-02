"use client";

import React, { useRef, useState } from "react";
import { Experimental_TranscriptionResult as TranscriptionResult } from "ai";

const TranscribeAudioPage = () => {
  const [transcript, setTranscript] = useState<TranscriptionResult | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(false); //loading state
  const [error, setError] = useState<string | null>(null); //error state

  const [selectedFile, setselectedFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setError("Please select a file to transcribe.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("audio", selectedFile);

      const response = await fetch("/api/transcribe-audio", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to transcribe auido.");
      }

      const data = await response.json();
      setTranscript(data);
      setselectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Error transcribing audio:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setError(null);
    setTranscript(null);
    setselectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setError(null);
      setTranscript(null);
      setselectedFile(file);
    }
  };

  return (
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      {error && <div className="text-red-500 mb-4">{error}</div>}

      {isLoading && (
        <div className="text-center mb-4">Transcribing audio...</div>
      )}

      <div className="relative w-full aspect-square mb-20">
        {isLoading && (
          <div className="w-full h-full animate-pulse bg-gray-300 rounded-lg" />
        )}
        {transcript && !isLoading && (
          <div className="mb-8 p-4 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
            <h3 className="font-semibold mb-2">Transcript</h3>
            <p className="whitespace-pre-wrap">{transcript.text}</p>

            {transcript.language && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                Language: {transcript.language}
              </p>
            )}

            {transcript.durationInSeconds && (
              <p className="text-sm text-gray-600 dark:text-gray-400 ">
                Duration: {transcript.durationInSeconds.toFixed(1)} seconds
              </p>
            )}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="fixed bottom-0 w-full max-w-md mx-auto left-0 right-0 p-4 bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 shadow-md"
      >
        <div className="flex flex-col gap-2">
          {selectedFile && (
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-grat-400">
              <span>Selected: {selectedFile.name}</span>
              <button
                type="button"
                onClick={resetForm}
                className="text-red-500 hover:text-red-600"
              >
                Remove
              </button>
            </div>
          )}
          <div className="flex gap-2">
            <input
              id="audio-upload"
              type="file"
              className="hidden"
              accept="audio/*"
              ref={fileInputRef}
              onChange={handleFileChange}
            />
            <label
              htmlFor="audio-upload"
              className="flex-1 p-2 border border-zinc-300 dark:border-zinc-700 shadow-xl rounded-sm text-zinc-600 dark:text-zinc-800 cursor-pointer transition-colors hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              {selectedFile ? `Change file` : `Select audio file (max. 5MB)`}
            </label>
            <button
              type="submit"
              disabled={isLoading || !selectedFile}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Transcribe
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default TranscribeAudioPage;
