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

  try {
    const response = await fetch(
      'https://api.jdoodle.com/v1/execute',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          script: sourceCode,
          language: mapLanguageToJdoodle(Number(languageId)),
          versionIndex: '0', // latest version
          clientId: process.env.JDOODLE_CLIENT_ID,
          clientSecret: process.env.JDOODLE_CLIENT_SECRET,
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
    
    const result = await response.json();

    const data: SubmissionResult = {
        stdout: result.output,
        time: result.cpuTime,
        memory: result.memory ? parseInt(result.memory) : null,
        stderr: result.statusCode >= 400 ? result.output : null, // Jdoodle puts errors in output
        token: 'jdoodle-token',
        compile_output: result.statusCode === 200 ? null : result.output,
        message: 'Execution finished',
        status: {
            id: result.statusCode === 200 ? 3 : 4, // 3: Accepted, 4: some error
            description: result.statusCode === 200 ? 'Accepted' : 'Compilation or Runtime Error'
        }
    }

    if (result.error) {
        data.stderr = result.error;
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

function mapLanguageToJdoodle(languageId: number): string {
    switch(languageId) {
        case 63: return 'nodejs'; // Javascript
        case 71: return 'python3';
        case 74: return 'typescript';
        case 54: return 'cpp';
        case 62: return 'java';
        case 51: return 'csharp';
        case 60: return 'go';
        case 73: return 'rust';
        default: return 'nodejs';
    }
}
