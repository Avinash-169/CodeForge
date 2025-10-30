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

  const editorStyles: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    padding: '1rem',
    margin: 0,
    fontFamily: '"Source Code Pro", monospace',
    fontSize: '1rem', // 16px
    lineHeight: '1.5', // 24px
    whiteSpace: 'pre',
    overflowWrap: 'normal',
    wordSpacing: 'normal',
    wordBreak: 'normal',
    tabSize: 4,
    hyphens: 'none',
  };

  return (
    <div 
      className="relative flex-grow w-full h-full min-h-[400px] bg-[#1d1f21] rounded-md overflow-hidden"
    >
      <textarea
        ref={textareaRef}
        name="sourceCode"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onScroll={handleScroll}
        placeholder="Enter your code here"
        className="bg-transparent text-transparent caret-white resize-none outline-none z-10"
        style={{
            ...editorStyles,
        }}
        spellCheck="false"
        wrap="off"
      />

      <SyntaxHighlighter
        ref={preRef}
        language={language}
        style={tomorrowNight}
        customStyle={{
          ...editorStyles,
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
          minWidth: '3.5rem',
          width: '3.5rem',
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
