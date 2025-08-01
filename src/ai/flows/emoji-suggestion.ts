// Emoji suggestion flow
'use server';

/**
 * @fileOverview Suggests relevant emojis based on message content.
 *
 * - suggestEmojis - A function that suggests emojis for a given message.
 * - EmojiSuggestionInput - The input type for the suggestEmojis function.
 * - EmojiSuggestionOutput - The return type for the suggestEmojis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EmojiSuggestionInputSchema = z.object({
  message: z.string().describe('The message to suggest emojis for.'),
});
export type EmojiSuggestionInput = z.infer<typeof EmojiSuggestionInputSchema>;

const EmojiSuggestionOutputSchema = z.object({
  emojis: z
    .array(z.string())
    .describe('An array of suggested emojis for the message.'),
});
export type EmojiSuggestionOutput = z.infer<typeof EmojiSuggestionOutputSchema>;

export async function suggestEmojis(input: EmojiSuggestionInput): Promise<EmojiSuggestionOutput> {
  return emojiSuggestionFlow(input);
}

const emojiSuggestionPrompt = ai.definePrompt({
  name: 'emojiSuggestionPrompt',
  input: {schema: EmojiSuggestionInputSchema},
  output: {schema: EmojiSuggestionOutputSchema},
  prompt: `Suggest relevant emojis for the following message:

Message: {{{message}}}

Please provide the emojis as a JSON array of strings. Do not include any explanation.
Example: ["👍", "😄", "🎉"]`,
});

const emojiSuggestionFlow = ai.defineFlow(
  {
    name: 'emojiSuggestionFlow',
    inputSchema: EmojiSuggestionInputSchema,
    outputSchema: EmojiSuggestionOutputSchema,
  },
  async input => {
    const {output} = await emojiSuggestionPrompt(input);
    return output!;
  }
);
