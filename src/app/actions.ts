'use server';

import { z } from 'zod';

const schema = z.object({
  sourceCode: z.string(),
  languageId: z.string(),
  stdin: z.string(),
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
    stdin: formData.get('stdin'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid form data.',
      error: validatedFields.error.flatten().fieldErrors,
      data: null,
    };
  }

  const { sourceCode, languageId, stdin } = validatedFields.data;

  try {
    const response = await fetch(
      'https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=false&fields=*',
      {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-RapidAPI-Key': process.env.RAPIDAPI_KEY || '',
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
        },
        body: JSON.stringify({
          source_code: sourceCode,
          language_id: Number(languageId),
          stdin: stdin,
        }),
      }
    );
    
    if (!response.ok) {
        const errorText = await response.text();
        console.error("Compiler API Error:", errorText);
        return {
            message: `API request failed with status ${response.status}.`,
            error: `Compiler API Error: ${errorText}`,
            data: null
        }
    }
    
    const submission = await response.json();
    let result;
    // Poll for result
    while(true) {
        const resultResponse = await fetch(`https://judge0-ce.p.rapidapi.com/submissions/${submission.token}?base64_encoded=false&fields=*`, {
             headers: {
                'X-RapidAPI-Key': process.env.RAPIDAPI_KEY || '',
                'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
            },
        });
        result = await resultResponse.json();
        if (result.status.id > 2) { // Not in Queue or Processing
            break;
        }
        await new Promise(resolve => setTimeout(resolve, 250)); // wait 250ms
    }
    
    const data: SubmissionResult = {
        stdout: result.stdout,
        time: result.time,
        memory: result.memory,
        stderr: result.stderr,
        token: result.token,
        compile_output: result.compile_output,
        message: result.message,
        status: {
            id: result.status.id,
            description: result.status.description
        }
    }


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
