'use client';

import * as React from 'react';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { KioskInfo, IdeaStock } from './marketplace'; // Assuming types are exported from marketplace.tsx

interface ListIdeaModalProps {
  isOpen: boolean;
  onClose: () => void;
  kiosks: KioskInfo[] | undefined;
  onListIdea: (idea: IdeaStock, kiosk: KioskInfo) => void;
  choosenKiosk: KioskInfo | undefined;
  setChoosenKiosk: (kiosk: KioskInfo) => void;
  createNewKiosk: () => void;
}

export function ListIdeaModal({
  isOpen,
  onClose,
  kiosks,
  onListIdea,
  choosenKiosk,
  setChoosenKiosk,
  createNewKiosk,
}: ListIdeaModalProps) {
  const [idea, setIdea] = React.useState<IdeaStock>({
    name: 'AI-Powered Personal Assistant',
    imageUrl: 'https://pbs.twimg.com/profile_images/1906714743576100864/69Xf_4dJ_400x400.jpg',
    tags: ['AI', 'Sui Blockchain'],
    description: 'A personal assistant that learns from your habits and proactively helps you with your daily tasks.',
    difficulty: 'difficult',
    ownerName: 'Sarah Lee',
    price: 85,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setIdea((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleTagChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIdea(prev => ({...prev, tags: e.target.value.split(',').map(tag => tag.trim())}));
  }

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIdea(prev => ({...prev, price: Number(e.target.value)}));
  }

  const handleSubmit = () => {
    if (choosenKiosk) {
      onListIdea(idea, choosenKiosk);
      onClose();
    } else {
      // Maybe show a toast notification
      console.error("No kiosk selected");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>List Your Idea</DialogTitle>
          <DialogDescription>
            Fill out the details below to list your idea on the marketplace.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input id="name" name="name" value={idea.name} onChange={handleInputChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="imageUrl" className="text-right">
              Image URL
            </Label>
            <Input id="imageUrl" name="imageUrl" value={idea.imageUrl} onChange={handleInputChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="tags" className="text-right">
              Tags (comma-separated)
            </Label>
            <Input id="tags" name="tags" value={idea.tags.join(', ')} onChange={handleTagChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Input id="description" name="description" value={idea.description} onChange={handleInputChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="difficulty" className="text-right">
              Difficulty
            </Label>
            <Input id="difficulty" name="difficulty" value={idea.difficulty} onChange={handleInputChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="ownerName" className="text-right">
              Owner Name
            </Label>
            <Input id="ownerName" name="ownerName" value={idea.ownerName} onChange={handleInputChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="price" className="text-right">
              Price (in SUI)
            </Label>
            <Input id="price" name="price" type="number" value={idea.price} onChange={handlePriceChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="kiosk" className="text-right">
              Kiosk
            </Label>
            {kiosks 
            // && kiosks.length > 0 
            && (
              <Select onValueChange={(value) => {
                const selected = kiosks.find(k => k.kioskId === value);
                if (selected) {
                    setChoosenKiosk(selected);
                }
              }}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a kiosk" />
                </SelectTrigger>
                <SelectContent>
                  {kiosks.map((kiosk) => (
                    <SelectItem key={kiosk.kioskId} value={kiosk.kioskId}>
                      {kiosk.kioskId}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
             )} 
             {/* : ( */}
                <div className="col-span-3">
                    {(!kiosks || kiosks.length === 0) && (<p className="text-sm text-gray-500">You don't have any kiosks. </p>)}
                    <Button variant="link" className="p-0 h-auto" onClick={createNewKiosk}>Create a new kiosk now.</Button>
                </div>
             {/* )} */}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" onClick={handleSubmit}>List Idea</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
