'use server';

import {
  generatePrototypeFromIdea,
  type GeneratePrototypeFromIdeaOutput,
} from '@/ai/flows/generate-prototype-from-idea';
import {
  suggestRefinementQuestions,
  type SuggestRefinementQuestionsOutput,
} from '@/ai/flows/suggest-refinement-questions';

export async function getGuidedQuestionsAction(
  ideaDescription: string
): Promise<SuggestRefinementQuestionsOutput> {
  if (!ideaDescription) {
    throw new Error('Idea description cannot be empty.');
  }
  try {
    const response = await suggestRefinementQuestions({ ideaDescription });
    return response;
  } catch (error) {
    console.error('Error getting guided questions:', error);
    throw new Error('Failed to get guided questions from the AI model.');
  }
}

export async function generatePrototypeAction(
  ideaDescription: string
): Promise<GeneratePrototypeFromIdeaOutput> {
  if (!ideaDescription) {
    throw new Error('Idea description cannot be empty.');
  }
  try {
    const response = await generatePrototypeFromIdea({ ideaDescription });
    return response;
  } catch (error) {
    console.error('Error generating prototype:', error);
    throw new Error('Failed to generate prototype from the AI model.');
  }
}
