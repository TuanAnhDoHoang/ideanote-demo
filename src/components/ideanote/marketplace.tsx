'use client';

import * as React from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { ArrowRight, Eye, Search, Star, ThumbsUp, GitFork, Lightbulb } from 'lucide-react';
import Link from 'next/link';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../ui/carousel';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

const placeholderIdeas = [
  {
    id: '1',
    name: 'AI-Powered Personal Assistant',
    description: 'A personal assistant that learns from your habits and proactively helps you with your daily tasks.',
    teaser: 'Imagine an assistant that anticipates your needs before you even ask...',
    price: '85 SUI',
    code: `console.log("Hello from AI Personal Assistant!");`,
    image: '/placeholder.svg',
    author: 'Sarah Lee',
    authorAvatar: '/avatars/01.png',
    rating: 4.8,
    reviews: 34,
    views: 1250,
    forks: 34,
    tags: ['AI', 'Productivity', 'SaaS'],
    level: 'Advanced',
    updatedAt: '3 months ago'
  },
  {
    id: '2',
    name: 'Decentralized Social Network',
    description: 'A social network where users own their data and control their privacy.',
    teaser: 'Tired of centralized social media? Build the future of social with us.',
    price: '70 SUI',
    code: `console.log("Hello from Decentralized Social Network!");`,
    image: '/placeholder.svg',
    author: 'John Doe',
    authorAvatar: '/avatars/02.png',
    rating: 4.5,
    reviews: 41,
    views: 2200,
    forks: 58,
    tags: ['Blockchain', 'Social', 'Web3'],
    level: 'Intermediate',
    updatedAt: '2 months ago'
  },
  {
    id: '3',
    name: 'Gamified Fitness App',
    description: 'A fitness app that makes working out fun and rewarding.',
    teaser: 'Level up your fitness journey with our gamified app.',
    price: '92 SUI',
    code: `console.log("Hello from Gamified Fitness App!");`,
    image: '/placeholder.svg',
    author: 'Jane Smith',
    authorAvatar: '/avatars/03.png',
    rating: 4.7,
    reviews: 28,
    views: 1450,
    forks: 31,
    tags: ['Fitness', 'Mobile App', 'Gamification'],
    level: 'Beginner',
    updatedAt: '4 months ago'
  },
];

export function Marketplace() {
  return (
    <div className="flex flex-col items-center min-h-full p-4 sm:p-8 bg-gray-50/50">
      <div className="w-full max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center my-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">Community Marketplace</h1>
          <p className="text-lg md:text-xl text-gray-500 mt-2">Explore, purchase, and sell high-quality software ideas from the community.</p>
        </div>

        {/* Search & Filters */}
        <div className="mb-8 px-4 py-3 bg-white rounded-lg border border-gray-200/70 shadow-sm">
          <div className="flex items-center gap-2">
            <Search className="text-gray-400" />
            <Input placeholder="Search for ideas by keyword, category, or tag..." className="border-0 shadow-none focus-visible:ring-0" />
          </div>
        </div>

        {/* Featured Section */}
        <div className="mb-12">
            <Carousel className="w-full">
              <CarouselContent>
                {placeholderIdeas.map((idea, index) => (
                    <CarouselItem key={index}>
                    <div className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
                        <div className="flex-1 space-y-4">
                        <div className="flex items-center gap-2 text-sm bg-white/20 px-3 py-1 rounded-full w-fit">
                            <Star className="w-4 h-4 text-yellow-300" />
                            <span>Featured Idea</span>
                        </div>
                        <h2 className="text-4xl font-bold">{idea.name}</h2>
                        <p className="text-lg opacity-90">{idea.description}</p>
                        <div className="flex items-center gap-4 text-sm pt-4">
                            <Button variant="secondary" size="lg">View Details</Button>
                            <Button variant="outline" size="lg" className="bg-transparent text-white hover:bg-white/10">Demo</Button>
                        </div>
                        </div>
                        <div className="hidden md:block">
                            <img src="/placeholder.svg" alt={idea.name} className="w-64 h-64 object-cover rounded-lg shadow-2xl"/>
                        </div>
                    </div>
                    </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-4"/>
              <CarouselNext className="right-4"/>
            </Carousel>
        </div>

        {/* Filter Toolbar */}
        <div className="mb-8 p-4 bg-white rounded-lg border border-gray-200/70 shadow-sm">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Select>
                <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="ai">AI</SelectItem>
                    <SelectItem value="blockchain">Blockchain</SelectItem>
                    <SelectItem value="saas">SaaS</SelectItem>
                    <SelectItem value="mobile">Mobile App</SelectItem>
                    <SelectItem value="e-commerce">E-commerce</SelectItem>
                </SelectContent>
                </Select>
                <Select>
                <SelectTrigger><SelectValue placeholder="Price" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
                </Select>
                <Select>
                <SelectTrigger><SelectValue placeholder="Complexity" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
                </Select>
                <Select>
                <SelectTrigger><SelectValue placeholder="Sort by" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="popular">Popular</SelectItem>
                    <SelectItem value="price-asc">Price: Low to High</SelectItem>
                    <SelectItem value="price-desc">Price: High to Low</SelectItem>
                </SelectContent>
                </Select>
            </div>
        </div>

        {/* Idea Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {placeholderIdeas.map((idea) => (
            <Card key={idea.id} className="overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col">
                <CardHeader className="p-0">
                    <img src={idea.image} alt={idea.name} className="w-full h-48 object-cover"/>
                    <div className="p-4">
                        <div className="flex gap-2 mb-2">
                            {idea.tags.map(tag => (
                                <span key={tag} className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">{tag}</span>
                            ))}
                        </div>
                        <CardTitle className="text-xl">{idea.name}</CardTitle>
                    </div>
                </CardHeader>
              <CardContent className="flex-grow p-4">
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={idea.authorAvatar} />
                        <AvatarFallback>{idea.author.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>{idea.author}</span>
                    <span className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-500" /> {idea.rating} ({idea.reviews})</span>
                </div>
                <p className="text-sm text-gray-600 line-clamp-3">{idea.description}</p>
              </CardContent>
              <CardFooter className="p-4 bg-gray-50/70 flex justify-between items-center">
                <div className="text-2xl font-bold text-indigo-600">{idea.price}</div>
                <div className="flex items-center gap-2">
                    <Link href={`/preview?code=${encodeURIComponent(idea.code)}`} target="_blank">
                        <Button variant="ghost" size="sm"><Eye className="mr-1.5 h-4 w-4"/>View</Button>
                    </Link>
                    <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700"><ThumbsUp className="mr-1.5 h-4 w-4"/>Buy</Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
        
        {/* CTA Section */}
        <div className="mt-24 text-center bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl p-12">
            <Lightbulb className="mx-auto h-12 w-12 opacity-80 mb-4"/>
            <h2 className="text-3xl font-bold mb-2">Have a great idea?</h2>
            <p className="text-lg opacity-90 mb-6 max-w-2xl mx-auto">Share your idea with the community and earn from your creativity.</p>
            <div className="flex justify-center gap-4">
                <Button size="lg" variant="secondary">+ Submit an Idea</Button>
                <Button size="lg" variant="outline" className="bg-transparent text-white hover:bg-white/10">How it Works</Button>
            </div>
        </div>

      </div>
    </div>
  );
}
