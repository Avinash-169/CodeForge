'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Send } from 'lucide-react';
import { editCode } from '@/ai/flows/edit-code';
import { useToast } from '@/hooks/use-toast';
import { LANGUAGES } from '@/lib/languages';

type AIChatProps = {
  code?: string;
  setCode?: (code: string) => void;
};

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export default function AIChat({ code, setCode }: AIChatProps) {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSendMessage = async () => {
    if (!prompt.trim() || !code || !setCode) return;

    const userMessage: Message = { role: 'user', content: prompt };
    setMessages((prev) => [...prev, userMessage]);
    setPrompt('');
    setIsLoading(true);

    try {
      const currentLanguage = LANGUAGES.find(lang => code.includes(lang.template.split('(')[0]))?.name || 'javascript';

      const result = await editCode({
        code: code,
        instruction: prompt,
        language: currentLanguage
      });

      if (result.editedCode) {
        setCode(result.editedCode);
        const assistantMessage: Message = { role: 'assistant', content: "I've updated the code for you." };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        throw new Error("The AI didn't return any code.");
      }
    } catch (error) {
      console.error(error);
      const errorMessage: Message = { role: 'assistant', content: 'Sorry, I was unable to edit the code.' };
      setMessages((prev) => [...prev, errorMessage]);
      toast({
        title: 'AI Edit Failed',
        description: 'Could not apply the changes.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <CardHeader>
        <CardTitle>AI Assistant</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col gap-4">
        <div className="flex-grow space-y-4 overflow-y-auto p-1">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`rounded-lg px-3 py-2 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                {msg.content}
              </div>
            </div>
          ))}
           {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-lg px-3 py-2 bg-muted flex items-center gap-2">
                <Loader2 className="animate-spin h-4 w-4" /> Thinking...
              </div>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. 'add a comment at the top'"
            rows={2}
            className="resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            disabled={isLoading}
          />
          <Button onClick={handleSendMessage} disabled={isLoading || !prompt.trim()}>
            {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
          </Button>
        </div>
      </CardContent>
    </div>
  );
}
