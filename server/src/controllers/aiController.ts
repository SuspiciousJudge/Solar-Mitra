import type { Request, Response } from 'express';
import { chatWithAI, type ChatMessage } from '../services/aiService';
import { env } from '../config/env';
import { sendError, sendSuccess } from '../utils/apiResponse';

export async function postChat(req: Request, res: Response) {
  if (!env.groqApiKey) {
    sendError(res, 'AI assistant is not configured. Add GROQ_API_KEY to server/.env', 503);
    return;
  }

  const { messages } = req.body as { messages: ChatMessage[] };
  if (!Array.isArray(messages) || messages.length === 0) {
    sendError(res, 'messages array is required', 400);
    return;
  }

  // Keep last 10 turns to stay within context
  const trimmed = messages.slice(-10);
  const reply = await chatWithAI(trimmed);
  sendSuccess(res, { reply });
}
