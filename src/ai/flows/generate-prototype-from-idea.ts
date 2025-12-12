'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a prototype from a user's idea description.
 *
 * The flow takes an idea description as input and returns a working demo/prototype.
 * It includes the `generatePrototypeFromIdea` function, the `GeneratePrototypeFromIdeaInput` type, and the `GeneratePrototypeFromIdeaOutput` type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePrototypeFromIdeaInputSchema = z.object({
  ideaDescription: z
    .string()
    .describe('A detailed description of the user`s idea for an application.'),
});
export type GeneratePrototypeFromIdeaInput = z.infer<typeof GeneratePrototypeFromIdeaInputSchema>;

const GeneratePrototypeFromIdeaOutputSchema = z.object({
  prototypeCode: z
    .string()
    .describe(
      'The generated code for the prototype, including front-end and back-end components.'
    ),
});
export type GeneratePrototypeFromIdeaOutput = z.infer<typeof GeneratePrototypeFromIdeaOutputSchema>;

export async function generatePrototypeFromIdea(
  input: GeneratePrototypeFromIdeaInput
): Promise<GeneratePrototypeFromIdeaOutput> {
  return generatePrototypeFromIdeaFlow(input);
}

const generatePrototypePrompt = ai.definePrompt({
  name: 'generatePrototypePrompt',
  input: {schema: GeneratePrototypeFromIdeaInputSchema},
  output: {schema: GeneratePrototypeFromIdeaOutputSchema},
  prompt: `You are an AI assistant that helps developers generate prototypes of their ideas.

  Based on the following idea description, generate a working demo/prototype.

  Idea Description: {{{ideaDescription}}}

  The prototype should include front-end code (HTML and Tailwind and JavaScript) in a single file.
  Focus on creating a functional UI with basic interactivity.
  The generated code must be complete and ready to run without any additional modifications.
  Return the code as a JSON object with a "prototypeCode" property containing the code as a string.
`,
});

const generatePrototypeFromIdeaFlow = ai.defineFlow(
  {
    name: 'generatePrototypeFromIdeaFlow',
    inputSchema: GeneratePrototypeFromIdeaInputSchema,
    outputSchema: GeneratePrototypeFromIdeaOutputSchema,
  },
  async input => {
    const {output} = await generatePrototypePrompt(input);
    return output? output : {prototypeCode: "Fail generating prototype."};
  }
);
