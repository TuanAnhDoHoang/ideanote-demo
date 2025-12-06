'use client';

import * as React from 'react';
import {
  FileCode,
  Lightbulb,
  LoaderCircle,
  Save,
  Rocket,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { type Project } from '@/lib/data';
import { CodeEditor } from './code-editor';
import {
  getGuidedQuestionsAction,
  generatePrototypeAction,
} from '@/app/actions';
import { Skeleton } from '../ui/skeleton';

export function IdeaView({ project }: { project: Project }) {
  const { toast } = useToast();
  const [ideaDescription, setIdeaDescription] = React.useState(
    project.description
  );
  const [guidedQuestions, setGuidedQuestions] = React.useState<string[]>([]);
  const [prototypeCode, setPrototypeCode] = React.useState('');
  const [isLoadingQuestions, setIsLoadingQuestions] = React.useState(false);
  const [isLoadingPrototype, setIsLoadingPrototype] = React.useState(false);
  const [isPaid, setIsPaid] = React.useState(false);

  React.useEffect(() => {
    setIdeaDescription(project.description);
    setGuidedQuestions([]);
    setPrototypeCode('');
    setIsPaid(false);
  }, [project]);

  const handleGetQuestions = async () => {
    setIsLoadingQuestions(true);
    setGuidedQuestions([]);
    try {
      const { questions } = await getGuidedQuestionsAction(ideaDescription);
      setGuidedQuestions(questions);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get guided questions.',
      });
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  const handleGeneratePrototype = async () => {
    if (!isPaid) {
        toast({
            variant: 'destructive',
            title: 'Payment Required',
            description: 'Please complete payment to generate a prototype.',
        });
        return;
    }
    setIsLoadingPrototype(true);
    setPrototypeCode('');
    try {
      const { prototypeCode } = await generatePrototypeAction(ideaDescription);
      setPrototypeCode(prototypeCode);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate prototype.',
      });
    } finally {
      setIsLoadingPrototype(false);
    }
  };
  
  const handlePayment = () => {
    setIsPaid(true);
    toast({
        title: 'Payment Successful',
        description: 'You can now generate prototypes.',
    });
  }

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between p-4 border-b bg-card">
        <h2 className="text-2xl font-bold font-headline">{project.name}</h2>
        <div className="flex items-center gap-2">
           <Dialog>
            <DialogTrigger asChild>
              <Button variant={isPaid ? "secondary" : "default"} disabled={isPaid}>
                <svg
                    width="20"
                    height="20"
                    viewBox="0 0 100 100"
                    className="mr-2"
                    fill="currentColor"
                >
                    <path d="M78.65,22.4a2.9,2.9,0,0,0-2.3-.24,3,3,0,0,0-1.87,1.35L52.26,58.34,44.93,48.8a3,3,0,0,0-4.59.93L23,76.53a3,3,0,1,0,5.18,3L42.54,55.17,49.87,64.7a3,3,0,0,0,4.6-1L76.68,28.88a3,3,0,0,0-1.35-4.6A3,3,0,0,0,78.65,22.4Zm17.6,54.12a3,3,0,0,0-4.24-4.24L83,81.31a29.8,29.8,0,0,1-33,15,30,30,0,0,1,0-60,29.8,29.8,0,0,1,15,.37l9.06-15.1A45,45,0,1,0,96.25,72.28ZM50,25a5,5,0,1,0,5,5A5,5,0,0,0,50,25Z" />
                </svg>
                {isPaid ? "Paid" : "Pay with Sui"}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Complete Payment</DialogTitle>
                <DialogDescription>
                  Pay a one-time fee with Sui to unlock prototype generation.
                  This is a mock payment for demo purposes.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4 text-center">
                <p className="text-4xl font-bold">10 SUI</p>
                <p className="text-muted-foreground">One-time fee</p>
              </div>
              <DialogFooter>
                <Button onClick={handlePayment} className="w-full">
                  Confirm Mock Payment
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: 'Saved to Walrus',
                description: 'Your idea has been securely saved (simulated).',
              })
            }
          >
            <Save />
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: 'Hosted on Walrus',
                description: 'Your prototype is now live (simulated).',
              })
            }
          >
            <Rocket />
          </Button>
        </div>
      </header>

      <ScrollArea className="flex-1">
        <div className="p-4 md:p-6">
          <Tabs defaultValue="idea">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="idea">
                <Lightbulb className="mr-2" />
                Idea
              </TabsTrigger>
              <TabsTrigger value="prototype">
                <FileCode className="mr-2" />
                Prototype
              </TabsTrigger>
            </TabsList>

            <TabsContent value="idea" className="mt-6">
              <div className="grid gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Core Idea</CardTitle>
                    <CardDescription>
                      Describe your application idea. The more detail, the
                      better the AI assistance will be.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder="e.g., A DeFi lending platform for niche digital assets..."
                      className="min-h-[200px] text-base"
                      value={ideaDescription}
                      onChange={(e) => setIdeaDescription(e.target.value)}
                    />
                  </CardContent>
                </Card>
                <Separator />
                <Card>
                  <CardHeader>
                    <CardTitle>Guided Questions</CardTitle>
                    <CardDescription>
                      Let our AI help you think through the critical aspects of
                      your idea.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={handleGetQuestions}
                      disabled={isLoadingQuestions}
                    >
                      {isLoadingQuestions && (
                        <LoaderCircle className="mr-2 animate-spin" />
                      )}
                      Refine with AI
                    </Button>

                    <div className="mt-6 space-y-4">
                      {isLoadingQuestions && (
                        <>
                          <Skeleton className="h-8 w-full" />
                          <Skeleton className="h-8 w-5/6" />
                          <Skeleton className="h-8 w-full" />
                        </>
                      )}
                      {guidedQuestions.map((q, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg"
                        >
                          <Lightbulb className="mt-1 flex-shrink-0 text-accent" />
                          <p className="text-muted-foreground">{q}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="prototype" className="mt-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Prototype Generation</CardTitle>
                        <CardDescription>
                        Generate a functional prototype based on your idea. You can edit the code afterwards.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Button
                            onClick={handleGeneratePrototype}
                            disabled={isLoadingPrototype || !isPaid}
                            variant="secondary"
                            size="lg"
                        >
                            {isLoadingPrototype && (
                                <LoaderCircle className="mr-2 animate-spin" />
                            )}
                            Generate Prototype
                        </Button>
                        <CodeEditor
                            code={prototypeCode}
                            isLoading={isLoadingPrototype}
                        />
                    </CardContent>
                </Card>
            </TabsContent>
          </Tabs>
        </div>
      </ScrollArea>
    </div>
  );
}
