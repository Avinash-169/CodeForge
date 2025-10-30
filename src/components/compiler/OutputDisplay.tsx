'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles } from 'lucide-react';
import type { SubmissionResult } from '@/app/actions';
import { explainCodeError } from '@/ai/flows/explain-code-error';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '../ui/textarea';

type OutputDisplayProps = {
  data: SubmissionResult | null;
  isLoading: boolean;
  code: string;
  languageName: string;
  stdin: string;
  setStdin: (stdin: string) => void;
};

export function OutputDisplay({ data, isLoading, code, languageName, stdin, setStdin }: OutputDisplayProps) {
  const [activeTab, setActiveTab] = useState('output');
  const [isAskingAI, setIsAskingAI] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (data) {
      if (data.compile_output) {
        setActiveTab('compilation');
      } else if (data.stderr) {
        setActiveTab('error');
      } else {
        setActiveTab('output');
      }
      setAiExplanation(null); // Clear previous AI explanation on new result
    }
  }, [data]);

  const getStatusBadgeVariant = (statusId: number) => {
    if (statusId <= 2) return 'secondary'; // In Queue or Processing
    if (statusId === 3) return 'default'; // Accepted
    return 'destructive'; // Error states
  };

  const handleAskAI = async () => {
    if (!data || (!data.stderr && !data.compile_output)) {
      toast({
        title: 'No Error Found',
        description: 'There is no error to explain.',
      });
      return;
    }
    
    setIsAskingAI(true);
    setAiExplanation(null);
    try {
      const result = await explainCodeError({
        code: code,
        errorMessage: data.stderr || data.compile_output || '',
        language: languageName
      });
      setAiExplanation(result.explanation);
    } catch(error) {
      console.error(error);
      toast({
        title: 'AI Explanation Failed',
        description: 'Could not get an explanation from the AI.',
        variant: 'destructive',
      });
    } finally {
      setIsAskingAI(false);
    }
  }

  const renderContent = (content: string | null, emptyMessage: string) => (
    <pre className="w-full text-sm p-4 bg-muted/50 dark:bg-muted/20 rounded-md h-full overflow-auto font-code">
      {content || emptyMessage}
    </pre>
  );

  if (isLoading) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Output <Loader2 className="animate-spin h-5 w-5" />
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-grow flex items-center justify-center text-muted-foreground">
          <p>Compiling and executing...</p>
        </CardContent>
      </Card>
    );
  }

  const hasError = !!data?.stderr || !!data?.compile_output;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
                <CardTitle>Result</CardTitle>
                {data?.status && (
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <Badge variant={getStatusBadgeVariant(data.status.id)}>{data.status.description}</Badge>
                      {data.time && <Badge variant="secondary">Time: {data.time}s</Badge>}
                      {data.memory && <Badge variant="secondary">Memory: {(data.memory / 1024).toFixed(2)} MB</Badge>}
                  </div>
                )}
            </div>
            {hasError && (
              <Button onClick={handleAskAI} variant="outline" size="sm" disabled={isAskingAI}>
                {isAskingAI ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Sparkles className="mr-2" />}
                Ask AI to Explain
              </Button>
            )}
        </div>
      </CardHeader>
      <CardContent className="flex-grow pt-0 flex flex-col min-h-0">
        {(isAskingAI || aiExplanation) && (
            <div className='mb-4'>
                {isAskingAI && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="animate-spin h-4 w-4" />Analyzing...</div>}
                {aiExplanation && (
                    <Alert>
                      <Sparkles className="h-4 w-4" />
                      <AlertTitle>AI Explanation</AlertTitle>
                      <AlertDescription>
                        {aiExplanation}
                      </AlertDescription>
                    </Alert>
                )}
            </div>
        )}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-grow flex flex-col min-h-0">
          <TabsList className="w-full grid grid-cols-4">
            <TabsTrigger value="input">Input</TabsTrigger>
            <TabsTrigger value="output">Output</TabsTrigger>
            <TabsTrigger value="error" disabled={!data?.stderr}>Error</TabsTrigger>
            <TabsTrigger value="compilation" disabled={!data?.compile_output}>Compilation</TabsTrigger>
          </TabsList>
           <TabsContent value="input" className="flex-grow mt-2 relative">
             <Textarea 
                placeholder="Enter program input (stdin)" 
                className="w-full h-full font-code resize-none"
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
              />
          </TabsContent>
          <TabsContent value="output" className="flex-grow mt-2 relative">
            {renderContent(data?.stdout ?? null, data ? "No output (stdout)." : "Run code to see the output here.")}
          </TabsContent>
          <TabsContent value="error" className="flex-grow mt-2 relative">
            {renderContent(data?.stderr ?? null, "No error output (stderr).")}
          </TabsContent>
           <TabsContent value="compilation" className="flex-grow mt-2 relative">
            {renderContent(data?.compile_output ?? null, "No compilation output.")}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
