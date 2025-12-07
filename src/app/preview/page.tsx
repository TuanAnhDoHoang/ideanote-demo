'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PreviewPage() {
  const searchParams = useSearchParams();
  const code = searchParams.get('code') || '';
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card p-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold font-headline">Prototype Code Preview</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!code}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2" />
                Copy Code
              </>
            )}
          </Button>
        </div>
      </div>
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          {code ? (
            <div className="border rounded-lg overflow-hidden bg-card">
              <div className="bg-muted px-4 py-2 border-b text-sm text-muted-foreground">
                Code Preview
              </div>
              <div className="overflow-auto max-h-[calc(100vh-200px)]">
                <pre className="p-4 m-0">
                  <code className="text-sm font-mono whitespace-pre-wrap break-words text-foreground">
                    {code}
                  </code>
                </pre>
              </div>
            </div>
          ) : (
            <div className="border rounded-lg p-8 text-center text-muted-foreground">
              <p>No code to preview</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

