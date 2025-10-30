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
    <div 
      className="relative flex-grow w-full h-full min-h-[400px] bg-[#1d1f21] rounded-md overflow-hidden font-code text-base leading-6"
      style={{
        '--editor-padding': '1rem',
        '--line-number-width': '3.5rem',
        '--editor-padding-left': 'calc(var(--editor-padding) + var(--line-number-width))',
      } as React.CSSProperties}
    >
      <textarea
        ref={textareaRef}
        name="sourceCode"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onScroll={handleScroll}
        placeholder="Enter your code here"
        className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-white resize-none outline-none z-10 p-[var(--editor-padding)] pl-[var(--editor-padding-left)] font-code text-base leading-6"
        spellCheck="false"
        wrap="off"
      />

      <SyntaxHighlighter
        ref={preRef}
        language={language}
        style={tomorrowNight}
        customStyle={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          padding: 'var(--editor-padding)',
          margin: 0,
          overflow: 'hidden',
          backgroundColor: 'transparent',
          pointerEvents: 'none',
        }}
        codeTagProps={{
          style: {
            fontFamily: 'inherit',
            lineHeight: 'inherit',
            fontSize: 'inherit',
          },
        }}
        showLineNumbers
        wrapLines={false}
        lineNumberStyle={{
          opacity: 0.5,
          userSelect: 'none',
          width: 'var(--line-number-width)',
          paddingRight: '1rem',
          textAlign: 'left',
          boxSizing: 'content-box',
        }}
      >
        {code + ' \n'}
      </SyntaxHighlighter>
    </div>
  );
}
