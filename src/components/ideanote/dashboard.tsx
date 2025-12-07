'use client';

import * as React from 'react';
import { Logo } from './logo';
import { Button } from '../ui/button';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

export function Dashboard() {
  const router = useRouter();
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    // Trigger animation after mount
    setIsVisible(true);
  }, []);

  const handleGetStarted = () => {
    // Just navigate to home - user can create a project from there
    router.push('/');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-full p-8">
      <div
        className={`flex flex-col items-center justify-center space-y-8 transition-all duration-1000 ${
          isVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-10'
        }`}
      >
        {/* Animated Logo */}
        <div
          className={`transition-all duration-1000 delay-300 ${
            isVisible ? 'scale-100 rotate-0' : 'scale-75 rotate-12'
          }`}
        >
          <div className="relative">
            <Logo size={80} />
            <div className="absolute inset-0 animate-pulse opacity-20">
              <Logo size={80} />
            </div>
          </div>
        </div>

        {/* Slogan with scroll animation */}
        <div
          className={`text-center space-y-4 transition-all duration-1000 delay-500 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <h1 className="text-5xl md:text-6xl font-headline font-bold text-primary">
            IdeaNote
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl">
            Transform your ideas into reality
          </p>
          <p className="text-base md:text-lg text-muted-foreground/80 max-w-xl">
            Capture, refine, and prototype your next big idea with AI-powered
            guidance
          </p>
        </div>

        {/* Scroll indicator */}
        <div
          className={`flex flex-col items-center space-y-2 transition-all duration-1000 delay-700 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="flex flex-col items-center space-y-1 animate-bounce">
            <div className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex justify-center">
              <div className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full mt-2 animate-pulse" />
            </div>
            <p className="text-xs text-muted-foreground">Scroll to explore</p>
          </div>
        </div>

        {/* CTA Button */}
        <div
          className={`transition-all duration-1000 delay-900 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <Button
            size="lg"
            onClick={handleGetStarted}
            className="text-lg px-8 py-6 h-auto"
          >
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Scrollable content area for animation effect */}
      <div className="mt-32 w-full max-w-4xl space-y-12">
        <div
          className={`text-center space-y-6 transition-all duration-1000 delay-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <h2 className="text-3xl font-headline font-bold">Features</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <div className="p-6 rounded-lg border bg-card">
              <h3 className="font-semibold mb-2">Idea Vault</h3>
              <p className="text-sm text-muted-foreground">
                Securely store and organize your ideas with project-based
                categorization
              </p>
            </div>
            <div className="p-6 rounded-lg border bg-card">
              <h3 className="font-semibold mb-2">AI Guidance</h3>
              <p className="text-sm text-muted-foreground">
                Get curated questions to help refine and develop your ideas
              </p>
            </div>
            <div className="p-6 rounded-lg border bg-card">
              <h3 className="font-semibold mb-2">Prototype Generation</h3>
              <p className="text-sm text-muted-foreground">
                Automatically generate working demos based on your ideas
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

