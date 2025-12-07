'use client';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { LoaderCircle } from 'lucide-react';
import * as React from 'react';

type CodeEditorProps = {
  code: string;
  isLoading: boolean;
  onCodeChange?: (code: string) => void;
};

export function CodeEditor({ code, isLoading, onCodeChange }: CodeEditorProps) {
  const [currentCode, setCurrentCode] = React.useState(code);
  const saveTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    setCurrentCode(code);
  }, [code]);

  const handleCodeChange = (value: string) => {
    setCurrentCode(value);
    
    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Auto-save after 2 seconds
    if (onCodeChange) {
      saveTimeoutRef.current = setTimeout(() => {
        onCodeChange(value);
      }, 2000);
    }
  };

  React.useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  if (isLoading) {
    return (
      <div className="w-full h-[500px] rounded-md border p-4 flex flex-col gap-4 bg-muted/30">
        <div className="flex items-center gap-2 text-muted-foreground">
          <LoaderCircle className="animate-spin h-4 w-4" />
          <span>Generating code...</span>
        </div>
        <Skeleton className="h-5 w-1/4" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-5 w-2/3" />
      </div>
    );
  }

  return (
    <Textarea
      value={currentCode}
      onChange={(e) => handleCodeChange(e.target.value)}
      placeholder={
        !code ? 'Click "Generate Prototype" to see code here.' : ''
      }
      className="font-code text-sm h-[500px] bg-background border-2 focus-visible:ring-accent"
      aria-label="Code Editor"
    />
  );
}
