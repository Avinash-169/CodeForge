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

  // These styles must be perfectly synchronized between the textarea and the highlighter
  const sharedEditorStyle: React.CSSProperties = {
    fontFamily: '"Source Code Pro", monospace',
    fontSize: '1rem',
    lineHeight: '1.5rem',
    padding: '1rem',
    margin: 0,
    border: 0,
    boxSizing: 'border-box',
    whiteSpace: 'pre',
    overflowWrap: 'normal',
  };

  return (
    <div className="relative flex-grow w-full h-full min-h-[400px] lg:min-h-[600px] bg-[#1d1f21] rounded-md overflow-hidden">
      <textarea
        ref={textareaRef}
        name="sourceCode"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onScroll={handleScroll}
        placeholder="Enter your code here"
        className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-white resize-none outline-none z-10"
        style={{
          ...sharedEditorStyle,
          // Match padding exactly, especially for the line number gutter
          paddingLeft: '3.5rem',
        }}
        spellCheck="false"
        wrap="off"
      />
      <div className="absolute inset-0 w-full h-full overflow-auto" aria-hidden="true">
        <SyntaxHighlighter
          ref={preRef}
          language={language}
          style={tomorrowNight}
          customStyle={{
            ...sharedEditorStyle,
            width: '100%',
            height: '100%',
            backgroundColor: '#1d1f21',
            paddingLeft: '3.5rem',
            // Hide the syntaxhighlighter's own scrollbar
            overflow: 'hidden',
          }}
          codeTagProps={{
             style: {
                fontFamily: 'inherit',
                lineHeight: 'inherit',
                fontSize: 'inherit'
             }
          }}
          showLineNumbers
          wrapLines={false} 
          lineNumberStyle={{
            opacity: 0.5,
            userSelect: 'none',
            paddingRight: '1rem',
            // Ensure the line number gutter does not affect text alignment
            width: '3.5rem',
            textAlign: 'left'
          }}
        >
          {code + ' \n'}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
