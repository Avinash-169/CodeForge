'use client';

import { useRef, useEffect, CSSProperties, KeyboardEvent, useState } from 'react';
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

  const [history, setHistory] = useState<string[]>([code]);
  const [historyIndex, setHistoryIndex] = useState(0);

  useEffect(() => {
    // When code is changed from outside (e.g., AI edit), reset history
    if (code !== history[historyIndex]) {
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(code);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    }
  }, [code, history, historyIndex]);

  const updateCodeAndHistory = (newCode: string, cursorOffset: number = 0) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newCode);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCode(newCode);

    const textarea = textareaRef.current;
    if(textarea) {
        const newCursorPos = (textarea.selectionStart || 0) + cursorOffset;
         setTimeout(() => {
            textarea.selectionStart = newCursorPos;
            textarea.selectionEnd = newCursorPos;
        }, 0);
    }
  };
  
  const handleScroll = () => {
    if (textareaRef.current && preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };
  
  useEffect(() => {
    handleScroll();
  }, [code]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const { selectionStart, selectionEnd, value } = textarea;
    const key = e.key;

    // Undo/Redo
    if ((e.ctrlKey || e.metaKey) && key.toLowerCase() === 'z') {
        e.preventDefault();
        if(e.shiftKey) { // Redo
             if (historyIndex < history.length - 1) {
                const newIndex = historyIndex + 1;
                setHistoryIndex(newIndex);
                setCode(history[newIndex]);
            }
        } else { // Undo
             if (historyIndex > 0) {
                const newIndex = historyIndex - 1;
                setHistoryIndex(newIndex);
                setCode(history[newIndex]);
            }
        }
        return;
    }


    if (key === 'Enter') {
      e.preventDefault();
      const currentLineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
      const currentLine = value.substring(currentLineStart, selectionStart);
      const indentationMatch = currentLine.match(/^\s*/);
      const indentation = indentationMatch ? indentationMatch[0] : '';
      
      const newCode = `${value.substring(0, selectionStart)}\n${indentation}${value.substring(selectionEnd)}`;
      updateCodeAndHistory(newCode, indentation.length + 1);

    } else if (key === '(' || key === '[' || key === '{') {
      e.preventDefault();
      const closingChar = { '(': ')', '[': ']', '{': '}' }[key];
      const newCode = `${value.substring(0, selectionStart)}${key}${closingChar}${value.substring(selectionEnd)}`;
      updateCodeAndHistory(newCode, 1);
    }
  };
  
  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newCode = e.target.value;
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newCode);

      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setCode(newCode);
  }

  const sharedEditorStyles: CSSProperties = {
    fontFamily: '"Source Code Pro", monospace',
    fontSize: '1rem',
    lineHeight: '1.5',
    whiteSpace: 'pre',
    wordSpacing: 'normal',
    wordBreak: 'normal',
    tabSize: 4,
    hyphens: 'none',
    margin: 0,
    padding: '1rem',
    width: '100%',
    height: '100%',
    boxSizing: 'border-box',
    backgroundColor: 'transparent',
    overflow: 'auto',
    letterSpacing: 'normal',
  };

  const lineNumberWidth = '3rem';

  const textareaStyles: CSSProperties = {
    ...sharedEditorStyles,
    position: 'absolute',
    inset: 0,
    color: 'transparent',
    caretColor: 'white',
    resize: 'none',
    outline: 'none',
    zIndex: 1,
    paddingLeft: `calc(${lineNumberWidth} + 1rem)`,
  };

  const syntaxHighlighterStyles: CSSProperties = {
    ...sharedEditorStyles,
    position: 'relative',
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex: 0,
    paddingLeft: `calc(${lineNumberWidth} + 1rem)`,
  };

  return (
    <div 
      className="relative flex-grow w-full h-full min-h-[400px] bg-[#1d1f21] rounded-md overflow-hidden"
    >
      <textarea
        ref={textareaRef}
        name="sourceCode"
        value={code}
        onChange={handleCodeChange}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        placeholder="Enter your code here"
        className="bg-transparent text-transparent caret-white resize-none outline-none z-10"
        style={textareaStyles}
        spellCheck="false"
        wrap="off"
      />

      <SyntaxHighlighter
        ref={preRef}
        language={language}
        style={tomorrowNight}
        customStyle={syntaxHighlighterStyles}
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
          minWidth: lineNumberWidth,
          width: lineNumberWidth,
          paddingRight: '1rem',
          textAlign: 'left',
          color: 'rgba(255, 255, 255, 0.3)',
          userSelect: 'none',
          position: 'absolute',
          left: 0,
          top: 0,
          paddingTop: '1rem',
          height: '100%',
          boxSizing: 'border-box',
          zIndex: 2,
        }}
      >
        {code + ' \n'}
      </SyntaxHighlighter>
    </div>
  );
}
