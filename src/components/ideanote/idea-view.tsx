'use client';

import * as React from 'react';
import {
  FileCode,
  Lightbulb,
  LoaderCircle,
  Save,
  Rocket,
  ExternalLink,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { type Project } from '@/lib/data';
import { CodeEditor } from './code-editor';
import { PaymentDialog } from './payment-dialog';
import {
  getGuidedQuestionsAction,
  generatePrototypeAction,
} from '@/app/actions';
import { Skeleton } from '../ui/skeleton';

export function IdeaView({ project }: { project: Project }) {
  const { toast } = useToast();
  const { token, isAuthenticated } = useAuth();
  const [ideaDescription, setIdeaDescription] = React.useState(
    project.description
  );
  const [guidedQuestions, setGuidedQuestions] = React.useState<string[]>([]);
  const [prototypeCode, setPrototypeCode] = React.useState('');
  // const [previewPrototype, setPreviewPrototype] = React.useState(false);
  const [isLoadingQuestions, setIsLoadingQuestions] = React.useState(false);
  const [isLoadingPrototype, setIsLoadingPrototype] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isPaid, setIsPaid] = React.useState(true);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = React.useState(false);
  const [lastSaved, setLastSaved] = React.useState<Date | null>(null);
  const saveTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const handleOpenPreview = () => {
    if (prototypeCode) {
      // 1. Mở một cửa sổ/tab trống mới
      const previewWindow = window.open('/preview?code=' + encodeURIComponent(prototypeCode), '_blank');

      // 2. Ghi nội dung HTML vào document của cửa sổ mới
      if (previewWindow) {
        // Mở document
        previewWindow.document.open();

        // Ghi chuỗi HTML (prototypeCode) vào
        previewWindow.document.write(prototypeCode);

        // Đóng document để trình duyệt biên dịch và render
        previewWindow.document.close();
      }
    }
  };
  // const handleOpenPreview = () => {
  //   if (prototypeCode) {
  //     // 1. Tạo iframe
  //     const iframe = document.createElement('iframe');

  //     // 2. Thiết lập thuộc tính sandbox để vô hiệu hóa script
  //     //    Chỉ cho phép: hiển thị (allow-forms, allow-modals, v.v. nếu cần)
  //     iframe.setAttribute('sandbox', 'allow-popups');
  //     iframe.style.width = '100%';
  //     iframe.style.height = '600px';

  //     // 3. Chèn iframe vào DOM của trang hiện tại (ví dụ: vào một div container)
  //     if (document.getElementById('preview-container')) {
  //       document.getElementById('preview-container')?.appendChild(iframe);
  //     }

  //     // 4. Ghi nội dung vào iframe
  //     const iframeDoc = iframe.contentWindow.document;
  //     iframeDoc.open();
  //     iframeDoc.write(prototypeCode);
  //     iframeDoc.close();
  //   }
  // };
  
  // Load saved data when project changes
  React.useEffect(() => {
    const loadProjectData = async () => {
      if (!isAuthenticated || !token || !project.id) return;

      try {
        const response = await fetch(`/api/projects/${project.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.project) {
            if (data.project.ideaDescription) {
              setIdeaDescription(data.project.ideaDescription);
            }
            if (data.project.guidedQuestions?.length > 0) {
              setGuidedQuestions(data.project.guidedQuestions);
            }
            if (data.project.prototypeCode) {
              setPrototypeCode(data.project.prototypeCode);
            }
            if (data.project.paymentStatus === 'paid') {
              setIsPaid(true);
            }
            if (data.project.updatedAt) {
              setLastSaved(new Date(data.project.updatedAt));
            }
          }
        }
      } catch (error) {
        console.error('Error loading project data:', error);
      }
    };

    loadProjectData();
  }, [project.id, isAuthenticated, token]);

  // Reset state when project changes
  React.useEffect(() => {
    if (!project.id) {
      setIdeaDescription(project.description);
      setGuidedQuestions([]);
      setPrototypeCode('');
      setIsPaid(false);
      setLastSaved(null);
    }
  }, [project.id]);

  // Cleanup timeout on unmount
  React.useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Save function
  const saveProject = async (fieldsToSave: {
    ideaDescription?: string;
    guidedQuestions?: string[];
    prototypeCode?: string;
  }) => {
    if (!isAuthenticated || !token || !project.id) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(fieldsToSave),
      });

      if (response.ok) {
        setLastSaved(new Date());
        return true;
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save');
      }
    } catch (error: any) {
      console.error('Save error:', error);
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: error.message || 'Failed to save project data.',
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Auto-save with debouncing
  const handleSetIdeaDescription = (value: string) => {
    setIdeaDescription(value);

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set new timeout for auto-save (2 seconds after user stops typing)
    saveTimeoutRef.current = setTimeout(() => {
      if (isAuthenticated && token && project.id) {
        saveProject({ ideaDescription: value });
      }
    }, 2000);
  };

  const handleGetQuestions = async () => {
    setIsLoadingQuestions(true);
    setGuidedQuestions([]);
    try {
      const { questions } = await getGuidedQuestionsAction(ideaDescription);
      setGuidedQuestions(questions);

      // Save guided questions immediately after generation
      if (isAuthenticated && token && project.id) {
        await saveProject({ guidedQuestions: questions });
      }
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

      // Save prototype code immediately after generation
      if (isAuthenticated && token && project.id) {
        await saveProject({ prototypeCode });
      }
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

  const handlePaymentSuccess = () => {
    setIsPaid(true);
  }

  const handleManualSave = async () => {
    if (!isAuthenticated || !token) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'Please login to save your work.',
      });
      return;
    }

    const success = await saveProject({
      ideaDescription,
      guidedQuestions,
      prototypeCode,
    });

    if (success) {
      toast({
        title: 'Saved',
        description: 'Your project has been saved successfully.',
      });
    }
  };

  // const handleOpenPreview = () => {
  //   setPreviewPrototype(true);  
  // };

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between p-4 border-b bg-card">
        <div className="flex flex-col">
          <h2 className="text-2xl font-bold font-headline">{project.name}</h2>
          {lastSaved && (
            <p className="text-xs text-muted-foreground mt-1">
              Last saved: {lastSaved.toLocaleTimeString()}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!isPaid && (
            <Button
              variant="default"
              onClick={() => setIsPaymentDialogOpen(true)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 100 100"
                className="mr-2"
                fill="currentColor"
              >
                <path d="M78.65,22.4a2.9,2.9,0,0,0-2.3-.24,3,3,0,0,0-1.87,1.35L52.26,58.34,44.93,48.8a3,3,0,0,0-4.59.93L23,76.53a3,3,0,1,0,5.18,3L42.54,55.17,49.87,64.7a3,3,0,0,0,4.6-1L76.68,28.88a3,3,0,0,0-1.35-4.6A3,3,0,0,0,78.65,22.4Zm17.6,54.12a3,3,0,0,0-4.24-4.24L83,81.31a29.8,29.8,0,0,1-33,15,30,30,0,0,1,0-60,29.8,29.8,0,0,1,15,.37l9.06-15.1A45,45,0,1,0,96.25,72.28ZM50,25a5,5,0,1,0,5,5A5,5,0,0,0,50,25Z" />
              </svg>
              Pay to Generate
            </Button>
          )}
          {isPaid && (
            <Button variant="secondary" disabled>
              Payment Complete
            </Button>
          )}
          <Button
            variant="outline"
            onClick={handleManualSave}
            disabled={isSaving || !isAuthenticated}
            title={isAuthenticated ? 'Save project' : 'Login to save'}
          >
            {isSaving ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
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
                      onChange={(e) => handleSetIdeaDescription(e.target.value)}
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
                  <div className="flex gap-2 flex-wrap">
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
                    {prototypeCode && (
                      <Button
                        variant="outline"
                        onClick={handleOpenPreview}
                        disabled={!prototypeCode}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Open Preview
                      </Button>
                    )}
                  </div>
                  {/* {previewPrototype ? (
                    <div className="w-full h-[500px] rounded-md border p-4 flex flex-col gap-4 bg-muted/30">
                      <iframe src={prototypeCode} className="w-full h-full" />
                    </div>
                  ) : */}
                    <CodeEditor
                      code={prototypeCode}
                      isLoading={isLoadingPrototype}
                      onCodeChange={async (code) => {
                        setPrototypeCode(code);
                        if (isAuthenticated && token && project.id) {
                          await saveProject({ prototypeCode: code });
                        }
                      }}
                    />
                  {/* } */}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </ScrollArea>

      <PaymentDialog
        open={isPaymentDialogOpen}
        onOpenChange={setIsPaymentDialogOpen}
        projectId={project.id}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
