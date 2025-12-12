'use server';
/**
 * @fileOverview An AI agent that suggests refinement questions for a given idea description.
 *
 * - suggestRefinementQuestions - A function that suggests refinement questions based on the idea description.
 * - SuggestRefinementQuestionsInput - The input type for the suggestRefinementQuestions function.
 * - SuggestRefinementQuestionsOutput - The return type for the suggestRefinementQuestions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SuggestRefinementQuestionsInputSchema = z.object({
  ideaDescription: z.string().describe('The description of the idea.'),
});
export type SuggestRefinementQuestionsInput = z.infer<
  typeof SuggestRefinementQuestionsInputSchema
>;

const SuggestRefinementQuestionsOutputSchema = z.object({
  questions: z
    .array(z.string())
    .describe('An array of questions to refine the idea.'),
});
export type SuggestRefinementQuestionsOutput = z.infer<
  typeof SuggestRefinementQuestionsOutputSchema
>;

export async function suggestRefinementQuestions(
  input: SuggestRefinementQuestionsInput
): Promise<SuggestRefinementQuestionsOutput> {
  return suggestRefinementQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRefinementQuestionsPrompt',
  input: { schema: SuggestRefinementQuestionsInputSchema },
  output: { schema: SuggestRefinementQuestionsOutputSchema },
    prompt: `You are an idea development assistant. Given the following idea description, suggest key questions and contributions that would help refine and mature the idea. Return the questions as a JSON object with a "questions" property containing an array of strings.

  Idea Description: {{{ideaDescription}}} `,
});

const suggestRefinementQuestionsFlow = ai.defineFlow(
  {
    name: 'suggestRefinementQuestionsFlow',
    inputSchema: SuggestRefinementQuestionsInputSchema,
    outputSchema: SuggestRefinementQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output ? output : {questions: ["Fail suggesting questions."]}
  }
);
