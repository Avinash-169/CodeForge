'use server';

/**
 * @fileOverview A flow to analyze code for bugs, explain them, and provide a fix.
 *
 * - analyzeAndFixCode - A function that analyzes and fixes code.
 * - AnalyzeAndFixCodeInput - The input type for the analyzeAndFixCode function.
 * - AnalyzeAndFixCodeOutput - The return type for the analyzeAndFixCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeAndFixCodeInputSchema = z.object({
  code: z.string().describe('The source code to analyze.'),
  language: z.string().describe('The programming language of the code.'),
});
export type AnalyzeAndFixCodeInput = z.infer<typeof AnalyzeAndFixCodeInputSchema>;

const AnalyzeAndFixCodeOutputSchema = z.object({
  explanation: z
    .string()
    .describe('A simple, friendly explanation of any bugs found and the fixes applied.'),
  fixedCode: z
    .string()
    .describe('The complete, corrected code. If no bugs are found, return the original code.'),
});
export type AnalyzeAndFixCodeOutput = z.infer<typeof AnalyzeAndFixCodeOutputSchema>;

export async function analyzeAndFixCode(
  input: AnalyzeAndFixCodeInput
): Promise<AnalyzeAndFixCodeOutput> {
  return analyzeAndFixCodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeAndFixCodePrompt',
  input: {schema: AnalyzeAndFixCodeInputSchema},
  output: {schema: AnalyzeAndFixCodeOutputSchema},
  prompt: `You are an expert AI programming assistant. Your task is to analyze the provided code for any bugs, syntax errors, or logical issues.

If you find any issues:
1. Provide a simple, friendly explanation of the bugs you found and how you fixed them.
2. Provide the complete, corrected code with the fixes applied. **Crucially, you must preserve the original code's indentation and formatting style.**
If you do not find any issues, set the explanation to a confirmation that no bugs were found and return the original code in the fixedCode field.

Language: {{{language}}}

Code to analyze:
\'\'\'
{{{code}}}
\'\'\'
`,
});

const analyzeAndFixCodeFlow = ai.defineFlow(
  {
    name: 'analyzeAndFixCodeFlow',
    inputSchema: AnalyzeAndFixCodeInputSchema,
    outputSchema: AnalyzeAndFixCodeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
