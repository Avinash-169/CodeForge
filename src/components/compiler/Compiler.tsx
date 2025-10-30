'use client';

import { useState, useEffect, useTransition, useCallback } from 'react';
import { useFormState } from 'react-dom';
import { suggestProgrammingLanguage } from '@/ai/flows/suggest-programming-language';
import { compileCode } from '@/app/actions';
import { LANGUAGES, type Language } from '@/lib/languages';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { OutputDisplay } from './OutputDisplay';
import { Code, Lightbulb, Loader2, Play, Sparkles, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import AIChat from './AIChat';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

const initialState = {
  message: '',
  data: null,
  error: null,
};

export function Compiler() {
  const [code, setCode] = useState(LANGUAGES[0].template);
  const [language, setLanguage] = useState<Language>(LANGUAGES[0]);
  const [state, formAction] = useFormState(compileCode, initialState);
  const [isPending, startTransition] = useTransition();
  const [isSuggesting, setIsSuggesting] = useState(false);
  const { toast } = useToast();
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);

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
    }
  };

  const handleClearCode = () => {
    setCode(language.template);
  };
  
  const handleSuggestLanguage = async () => {
    if (!code || code.trim() === '' || code.trim() === language.template.trim()) {
      toast({ title: 'Code is empty', description: 'Please enter some code to suggest a language.' });
      return;
    }
    setIsSuggesting(true);
    try {
      const result = await suggestProgrammingLanguage({ codeSnippet: code });
      const suggestedLang = LANGUAGES.find(l => l.name.toLowerCase() === result.language.toLowerCase());
      if (suggestedLang) {
        setLanguage(suggestedLang);
        toast({ title: 'Language Suggested', description: `Switched to ${suggestedLang.name}.` });
      } else {
        toast({ title: 'Suggestion Not Found', description: `Could not find a supported language matching "${result.language}".`, variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Suggestion Failed', description: 'Could not suggest a language.', variant: 'destructive' });
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleSetCode = useCallback((newCode: string) => {
    setCode(newCode);
  }, []);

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
                 <Button onClick={() => setIsAiChatOpen(prev => !prev)} variant="outline">
                  <Sparkles />
                  AI Edit
                </Button>
                <div className="flex-grow" />
                <Button onClick={handleSuggestLanguage} variant="outline" disabled={isSuggesting || isPending}>
                    {isSuggesting ? <Loader2 className="animate-spin" /> : <Lightbulb />}
                    Suggest
                </Button>
                <Button onClick={handleClearCode} variant="outline" disabled={isPending}>
                    <Trash2 />
                    Clear
                </Button>
                <Button type="submit" form="code-form" disabled={isPending} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    {isPending ? <Loader2 className="animate-spin" /> : <Play />}
                    Run
                </Button>
            </div>
        </CardContent>
      </Card>
      
      <div className={`grid md:grid-cols-2 gap-4 flex-grow min-h-0`}>
        <div className="flex flex-col gap-4">
            <Collapsible open={isAiChatOpen} onOpenChange={setIsAiChatOpen}>
                <CollapsibleContent>
                    <AIChat code={code} setCode={handleSetCode} />
                </CollapsibleContent>
            </Collapsible>
            <form id="code-form" action={(formData) => startTransition(() => formAction(formData))} className="flex flex-col h-full">
              <input type="hidden" name="languageId" value={language.id} />
              <Textarea
                name="sourceCode"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter your code here"
                className="font-code text-base flex-grow w-full h-full min-h-[400px] lg:min-h-[600px] resize-none"
                spellCheck="false"
              />
            </form>
        </div>
        <div className="h-full min-h-[400px] lg:min-h-[600px]">
            <OutputDisplay data={state.data} isLoading={isPending} code={code} languageName={language.name} />
        </div>
      </div>
    </div>
  );
}
