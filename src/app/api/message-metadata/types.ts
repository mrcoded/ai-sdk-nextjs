import { UIMessage } from "ai";
import z from "zod";

export const messageMetaDataSchema = z.object({
  createdAt: z.number().optional(),
  totalTokens: z.number().optional(),
});

export type MessageMetaData = z.infer<typeof messageMetaDataSchema>;

export type MyUIMessage = UIMessage<MessageMetaData>;
