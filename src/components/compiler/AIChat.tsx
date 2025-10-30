'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { editCodeStream } from '@/ai/flows/edit-code';


type AIChatProps = {
  code: string;
  setCode: (code: string) => void;
  languageName: string;
  onClose: () => void;
};

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export default function AIChat({ code, setCode, languageName, onClose }: AIChatProps) {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);


  const handleSendMessage = async () => {
    if (!prompt.trim()) return;

    const userMessage: Message = { role: 'user', content: prompt };
    setMessages((prev) => [...prev, userMessage]);
    const currentPrompt = prompt;
    setPrompt('');
    setIsLoading(true);
    setCode(''); // Clear the editor for streaming

    try {
      const stream = await editCodeStream({
        code: code,
        instruction: currentPrompt,
        language: languageName
      });

      let accumulatedCode = "";
      for await (const chunk of stream) {
        accumulatedCode += chunk;
        setCode(accumulatedCode);
      }
      
      const assistantMessage: Message = { role: 'assistant', content: "I've updated the code for you." };
      setMessages((prev) => [...prev, assistantMessage]);
      onClose(); // Close the chat on success
      
    } catch (error) {
      console.error(error);
      const errorMessage: Message = { role: 'assistant', content: 'Sorry, I was unable to edit the code.' };
      setMessages((prev) => [...prev, errorMessage]);
      setCode(code); // Restore original code on error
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
    <div className="flex flex-col h-full bg-card text-card-foreground">
      <CardHeader className="border-b">
        <CardTitle>AI Assistant</CardTitle>
        <CardDescription>Use AI to edit your code. It's like magic!</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col gap-4 p-4">
        <div className="flex-grow space-y-4 overflow-y-auto pr-2">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`rounded-lg px-3 py-2 max-w-sm break-words ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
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
          <div ref={messagesEndRef} />
        </div>
        <div className="flex gap-2 border-t pt-4">
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. 'add a comment at the top'"
            rows={3}
            className="resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            disabled={isLoading}
          />
          <Button onClick={handleSendMessage} disabled={isLoading || !prompt.trim()} size="icon">
            {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
          </Button>
        </div>
      </CardContent>
    </div>
  );
}
