'use server';

import { z } from 'zod';

const schema = z.object({
  sourceCode: z.string(),
  languageId: z.string(),
});

export type SubmissionResult = {
    stdout: string | null;
    time: string | null;
    memory: number | null;
    stderr: string | null;
    token: string;
    compile_output: string | null;
    message: string | null;
    status: {
        id: number;
        description: string;
    };
};

type ActionState = {
  message: string;
  data: SubmissionResult | null;
  error: string | null | { [key: string]: string[] };
}

export async function compileCode(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const validatedFields = schema.safeParse({
    sourceCode: formData.get('sourceCode'),
    languageId: formData.get('languageId'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid form data.',
      error: validatedFields.error.flatten().fieldErrors,
      data: null,
    };
  }

  const { sourceCode, languageId } = validatedFields.data;

  const apiKey = process.env.JUDGE0_API_KEY;

  if (!apiKey) {
    return {
      message: 'API key for Judge0 is not configured.',
      error: 'Server configuration error.',
      data: null,
    };
  }

  try {
    const response = await fetch(
      'https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=false&wait=true',
      {
        method: 'POST',
        headers: {
          'x-rapidapi-key': apiKey,
          'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source_code: sourceCode,
          language_id: Number(languageId),
        }),
      }
    );

    if (!response.ok) {
        const errorText = await response.text();
        console.error("Judge0 API Error:", errorText);
        return {
            message: `API request failed with status ${response.status}.`,
            error: `Judge0 API Error: ${errorText}`,
            data: null
        }
    }

    const data: SubmissionResult = await response.json();
    return { message: 'Code compiled successfully', data, error: null };

  } catch (error) {
    console.error("Fetch Error:", error);
    return {
      message: 'An unexpected error occurred while communicating with the compilation service.',
      error: error instanceof Error ? error.message : 'Unknown error',
      data: null,
    };
  }
}
