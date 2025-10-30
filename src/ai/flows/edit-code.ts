'use server';

/**
 * @fileOverview A flow to edit code based on user instructions.
 *
 * - editCode - A function that edits code.
 * - EditCodeInput - The input type for the editCode function.
 * - EditCodeOutput - The return type for the editCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EditCodeInputSchema = z.object({
  code: z.string().describe('The source code to edit.'),
  instruction: z.string().describe('The user\'s instruction on how to edit the code.'),
  language: z.string().describe('The programming language of the code.'),
});
export type EditCodeInput = z.infer<typeof EditCodeInputSchema>;

const EditCodeOutputSchema = z.object({
  editedCode: z
    .string()
    .describe('The complete, edited code.'),
});
export type EditCodeOutput = z.infer<typeof EditCodeOutputSchema>;

export async function editCode(
  input: EditCodeInput
): Promise<EditCodeOutput> {
  return editCodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'editCodePrompt',
  input: {schema: EditCodeInputSchema},
  output: {schema: EditCodeOutputSchema},
  prompt: `You are an expert AI programming assistant. Your task is to edit the provided code based on the user's instruction.
Ensure the code is well-formatted and respects the original indentation.
Only output the raw, complete, edited code. Do not add any commentary, explanations, or markdown formatting around the code.

Language: {{{language}}}

Instruction:
\'\'\'
{{{instruction}}}
\'\'\'

Code to edit:
\'\'\'
{{{code}}}
\'\'\'
`,
});

const editCodeFlow = ai.defineFlow(
  {
    name: 'editCodeFlow',
    inputSchema: EditCodeInputSchema,
    outputSchema: EditCodeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
