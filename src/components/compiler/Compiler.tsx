'use client';

import { useState, useEffect, useTransition, useCallback } from 'react';
import { useFormState } from 'react-dom';
import { compileCode } from '@/app/actions';
import { LANGUAGES, type Language } from '@/lib/languages';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { OutputDisplay } from './OutputDisplay';
import { Code, Loader2, Play, Sparkles, Trash2, Bug, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import AIChat from './AIChat';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { analyzeAndFixCode } from '@/ai/flows/analyze-and-fix-code';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CodeEditor } from './CodeEditor';

const initialState = {
  message: '',
  data: null,
  error: null,
};

export function Compiler() {
  const [code, setCode] = useState(LANGUAGES[0].template);
  const [stdin, setStdin] = useState('');
  const [language, setLanguage] = useState<Language>(LANGUAGES[0]);
  const [state, formAction] = useFormState(compileCode, initialState);
  const [isPending, startTransition] = useTransition();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{ explanation: string; fixedCode: string } | null>(null);
  const { toast } = useToast();
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [animateRun, setAnimateRun] = useState(false);
  const [animateAnalyze, setAnimateAnalyze] = useState(false);

  useEffect(() => {
    if (state.message && state.error) {
      toast({
        title: 'Error',
        description: typeof state.error === 'string' ? state.error : state.message,
        variant: 'destructive',
      });
    }
  }, [state, toast]);

  const handleLanguageChange = (value: string) => {
    const selectedLanguage = LANGUAGES.find((l) => l.value === value);
    if (selectedLanguage) {
      setLanguage(selectedLanguage);
      setCode(selectedLanguage.template);
      setAnalysisResult(null);
    }
  };

  const handleClearCode = () => {
    setCode(language.template);
    setAnalysisResult(null);
  };
  
  const handleAnalyzeAndFix = async () => {
    if (!code || code.trim() === '' || code.trim() === language.template.trim()) {
      toast({ title: 'Code is empty', description: 'Please enter some code to analyze.' });
      return;
    }
    setAnimateAnalyze(true);
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const result = await analyzeAndFixCode({ code, language: language.name });
      if (result.fixedCode && result.explanation) {
        setAnalysisResult(result);
        setCode(result.fixedCode);
        toast({ title: 'AI Analysis Complete', description: 'Bugs have been identified and fixed.' });
      } else {
        toast({ title: 'Analysis Complete', description: "The AI didn't find any issues to fix.", });
      }
    } catch (error) {
      console.error(error);
      toast({ title: 'Analysis Failed', description: 'Could not analyze the code.', variant: 'destructive' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSetCode = useCallback((newCode: string) => {
    setCode(newCode);
    setAnalysisResult(null);
  }, []);
  
  const onRunClick = (e: React.MouseEvent) => {
    setAnimateRun(true);
  }

  const onFormSubmit = (formData: FormData) => {
    startTransition(() => formAction(formData));
  };


  return (
    <div className="flex flex-col h-full gap-4">
      <Card>
        <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-2">
                <Select onValueChange={handleLanguageChange} value={language.value}>
                <SelectTrigger className="w-full md:w-[180px]">
                    <div className="flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    <SelectValue placeholder="Language" />
                    </div>
                </SelectTrigger>
                <SelectContent>
                    {LANGUAGES.map((lang) => (
                    <SelectItem key={lang.id} value={lang.value}>
                        {lang.name}
                    </SelectItem>
                    ))}
                </SelectContent>
                </Select>
                 <Button onClick={() => setIsAiChatOpen(true)} variant="outline">
                  <Sparkles />
                  AI Edit
                </Button>
                <div className="flex-grow" />
                <Button 
                    onClick={handleAnalyzeAndFix} 
                    variant="outline" 
                    disabled={isAnalyzing || isPending}
                    className={`relative overflow-hidden ${animateAnalyze ? 'animate-shine' : ''}`}
                    onAnimationEnd={() => setAnimateAnalyze(false)}
                >
                    {isAnalyzing ? <Loader2 className="animate-spin" /> : <Bug />}
                    Find & Fix Bugs
                </Button>
                <Button onClick={handleClearCode} variant="outline" disabled={isPending}>
                    <Trash2 />
                    Clear
                </Button>
                <Button 
                    type="submit" 
                    form="code-form" 
                    disabled={isPending} 
                    className={`bg-accent hover:bg-accent/90 text-accent-foreground relative overflow-hidden ${animateRun ? 'animate-shine' : ''}`}
                    onAnimationEnd={() => setAnimateRun(false)}
                    onClick={onRunClick}
                >
                    {isPending ? <Loader2 className="animate-spin" /> : <Play />}
                    Run
                </Button>
            </div>
        </CardContent>
      </Card>
      
      <div className={`grid md:grid-cols-2 gap-4 flex-grow min-h-0`}>
        <div className="flex flex-col gap-4 min-h-0">
             {analysisResult && (
              <Alert>
                <Bug className="h-4 w-4" />
                <AlertTitle className="flex justify-between items-center">
                  AI Bug Analysis
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setAnalysisResult(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </AlertTitle>
                <AlertDescription>
                  {analysisResult.explanation}
                </AlertDescription>
              </Alert>
            )}
            <form id="code-form" action={onFormSubmit} className="flex flex-col flex-grow min-h-0">
              <input type="hidden" name="languageId" value={language.id} />
              <input type="hidden" name="stdin" value={stdin} />
              <CodeEditor
                language={language.value}
                code={code}
                setCode={(newCode) => {
                  setCode(newCode);
                  if (analysisResult) setAnalysisResult(null);
                }}
              />
            </form>
        </div>
        <div className="flex flex-col h-full min-h-[400px]">
            <OutputDisplay data={state.data} isLoading={isPending} code={code} languageName={language.name} stdin={stdin} setStdin={setStdin} />
        </div>
      </div>
      <Sheet open={isAiChatOpen} onOpenChange={setIsAiChatOpen}>
        <SheetContent className="md:max-w-md lg:max-w-lg p-0">
           <AIChat 
            code={code} 
            setCode={handleSetCode} 
            languageName={language.name} 
            onClose={() => setIsAiChatOpen(false)}
           />
        </SheetContent>
      </Sheet>
    </div>
  );
}
