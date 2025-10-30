'use server';

/**
 * @fileOverview A flow to edit code based on user instructions.
 *
 * - editCode - A function that edits code.
 * - editCodeStream - A function that streams the edited code.
 * - EditCodeInput - The input type for the editCode function.
 * - EditCodeOutput - The return type for the editCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EditCodeInputSchema = z.object({
  code: z.string().describe('The source code to edit.'),
  instruction: z.string().describe("The user's instruction on how to edit the code."),
  language: z.string().describe('The programming language of the code.'),
});
export type EditCodeInput = z.infer<typeof EditCodeInputSchema>;

const EditCodeOutputSchema = z.object({
  editedCode: z.string().describe('The complete, edited code.'),
});
export type EditCodeOutput = z.infer<typeof EditCodeOutputSchema>;


export async function editCode(input: EditCodeInput): Promise<EditCodeOutput> {
  return editCodeFlow(input);
}

export async function editCodeStream(input: EditCodeInput): Promise<ReadableStream<string>> {
    const {stream} = editCodeFlow.stream(input);
    const textStream = new ReadableStream({
        async start(controller) {
            for await (const chunk of stream) {
                controller.enqueue(chunk.editedCode);
            }
            controller.close();
        },
    });
    return textStream;
}

const prompt = ai.definePrompt({
  name: 'editCodePrompt',
  input: {schema: EditCodeInputSchema},
  output: {schema: EditCodeOutputSchema},
  prompt: `You are an expert AI programming assistant. Your primary task is to edit the provided code based on the user's instruction.

Follow these rules strictly:
1.  **Preserve Formatting:** Maintain the original code's indentation and formatting style exactly.
2.  **Complete Code Only:** Your output MUST be the complete, raw, edited code.
3.  **No Extra Text:** Do NOT add any commentary, explanations, or markdown formatting (like \`\`\`) around the code. Your response should only be the code itself.

Language: {{{language}}}

Instruction:
'''
{{{instruction}}}
'''

Code to edit:
'''
{{{code}}}
'''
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
