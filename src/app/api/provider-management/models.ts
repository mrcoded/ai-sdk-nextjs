import {
  createProviderRegistry,
  customProvider,
  defaultSettingsMiddleware,
  wrapLanguageModel,
} from "ai";
import { google as originalGeminiAI } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";

//google:fast
const customGoogle = customProvider({
  languageModels: {
    fast: originalGeminiAI("gemini-2.5-flash-lite"),
    smart: originalGeminiAI("gemini-2.5-flash"),
    reasoning: wrapLanguageModel({
      model: originalGeminiAI("gemini-2.5-flash-lite"),
      middleware: defaultSettingsMiddleware({
        settings: {
          providerOptions: {
            google: {
              reasoningSummary: "auto",
              reasoningEffort: "low",
            },
          },
        },
      }),
    }),
  },
  fallbackProvider: originalGeminiAI,
});

//openai:smart
const customOpenAI = customProvider({
  languageModels: {
    fast: openai("gpt-5-nano"),
    smart: openai("gpt-5-mini"),
    reasoning: wrapLanguageModel({
      model: originalGeminiAI("gpt-5-mini"),
      middleware: defaultSettingsMiddleware({
        settings: {
          providerOptions: {
            google: {
              reasoningEffort: "low",
            },
          },
        },
      }),
    }),
  },
});

export const registry = createProviderRegistry({
  openai: customOpenAI,
  google: customGoogle,
});
