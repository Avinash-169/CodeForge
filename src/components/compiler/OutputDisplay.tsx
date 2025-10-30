'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import type { SubmissionResult } from '@/app/actions';

type OutputDisplayProps = {
  data: SubmissionResult | null;
  isLoading: boolean;
};

export function OutputDisplay({ data, isLoading }: OutputDisplayProps) {
  const getStatusBadgeVariant = (statusId: number) => {
    if (statusId <= 2) return 'secondary'; // In Queue or Processing
    if (statusId === 3) return 'default'; // Accepted
    return 'destructive'; // Error states
  };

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

  if (!data) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle>Output</CardTitle>
        </CardHeader>
        <CardContent className="flex-grow flex items-center justify-center text-muted-foreground">
          <p>Run code to see the output here.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle>Result</CardTitle>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <Badge variant={getStatusBadgeVariant(data.status.id)}>{data.status.description}</Badge>
                    {data.time && <Badge variant="secondary">Time: {data.time}s</Badge>}
                    {data.memory && <Badge variant="secondary">Memory: {data.memory} KB</Badge>}
                </div>
            </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow pt-0 flex flex-col min-h-0">
        <Tabs defaultValue="output" className="flex-grow flex flex-col">
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="output">Output</TabsTrigger>
            <TabsTrigger value="error" disabled={!data.stderr}>Error</TabsTrigger>
            <TabsTrigger value="compilation" disabled={!data.compile_output}>Compilation</TabsTrigger>
          </TabsList>
          <TabsContent value="output" className="flex-grow mt-2 relative">
            {renderContent(data.stdout, "No output (stdout).")}
          </TabsContent>
          <TabsContent value="error" className="flex-grow mt-2 relative">
            {renderContent(data.stderr, "No error output (stderr).")}
          </TabsContent>
           <TabsContent value="compilation" className="flex-grow mt-2 relative">
            {renderContent(data.compile_output, "No compilation output.")}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
