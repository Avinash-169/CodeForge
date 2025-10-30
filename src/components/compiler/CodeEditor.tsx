'use client';

import { useRef, useEffect } from 'react';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrowNight } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import js from 'react-syntax-highlighter/dist/esm/languages/hljs/javascript';
import python from 'react-syntax-highlighter/dist/esm/languages/hljs/python';
import cpp from 'react-syntax-highlighter/dist/esm/languages/hljs/cpp';
import java from 'react-syntax-highlighter/dist/esm/languages/hljs/java';
import csharp from 'react-syntax-highlighter/dist/esm/languages/hljs/csharp';
import go from 'react-syntax-highlighter/dist/esm/languages/hljs/go';
import rust from 'react-syntax-highlighter/dist/esm/languages/hljs/rust';
import typescript from 'react-syntax-highlighter/dist/esm/languages/hljs/typescript';
import { Textarea } from '@/components/ui/textarea';

SyntaxHighlighter.registerLanguage('javascript', js);
SyntaxHighlighter.registerLanguage('python', python);
SyntaxHighlighter.registerLanguage('cpp', cpp);
SyntaxHighlighter.registerLanguage('java', java);
SyntaxHighlighter.registerLanguage('csharp', csharp);
SyntaxHighlighter.registerLanguage('go', go);
SyntaxHighlighter.registerLanguage('rust', rust);
SyntaxHighlighter.registerLanguage('typescript', typescript);

type CodeEditorProps = {
  language: string;
  code: string;
  setCode: (code: string) => void;
};

export function CodeEditor({ language, code, setCode }: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);

  const handleScroll = () => {
    if (textareaRef.current && preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  useEffect(() => {
    handleScroll();
  }, [code]);

  return (
    <div className="relative flex-grow w-full h-full min-h-[400px] lg:min-h-[600px]">
      <Textarea
        ref={textareaRef}
        name="sourceCode"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onScroll={handleScroll}
        placeholder="Enter your code here"
        className="font-code text-base absolute inset-0 w-full h-full p-4 bg-transparent text-transparent caret-white resize-none z-10"
        spellCheck="false"
      />
      <div className="absolute inset-0 w-full h-full rounded-md overflow-hidden bg-[#1d1f21]" aria-hidden="true">
        <SyntaxHighlighter
          ref={preRef}
          language={language}
          style={tomorrowNight}
          customStyle={{
            width: '100%',
            height: '100%',
            margin: 0,
            padding: '1rem',
            fontSize: '0.9375rem',
            lineHeight: '1.5rem',
            fontFamily: '"Source Code Pro", monospace',
            backgroundColor: '#1d1f21',
            overflow: 'hidden',
          }}
          codeTagProps={{
             style: {
                fontFamily: 'inherit'
             }
          }}
          showLineNumbers
          wrapLines={false} // Disable built-in wrapping to sync with textarea
          lineNumberStyle={{ opacity: 0.5, userSelect: 'none' }}
        >
          {code + ' '}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
