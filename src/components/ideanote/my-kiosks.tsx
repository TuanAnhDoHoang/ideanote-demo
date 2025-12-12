
'use client';

import * as React from 'react';
import { useSuiClient } from '@mysten/dapp-kit';
import { KioskInfo, IdeaStock } from './marketplace';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { toast } from '@/hooks/use-toast';
import { X } from 'lucide-react';


// Helper to convert bytes to string
const fromBytes = (bytes: number[]) => new TextDecoder().decode(new Uint8Array(bytes));

interface MyKiosksProps {
  kiosks: KioskInfo[] | undefined;
  onDeleteIdeaStock: (iteamId: string, kioskInfo: KioskInfo) => Promise<void>;
}

interface IdeaObject {
  id: { id: string };
  name: string;
  image_url: string;
  tags: string[];
  description: string;
  difficulty: string;
  owner_name: string;
  price: string; // u64 is returned as string
  num_download: string; // u64 is returned as string
  created_time: string;
  updated_time: string;
}

export function MyKiosks({ kiosks, onDeleteIdeaStock }: MyKiosksProps) {
  const client = useSuiClient();
  const [ideasByKiosk, setIdeasByKiosk] = React.useState<Record<string, IdeaObject[]>>({});
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (kiosks && kiosks.length > 0) {
      fetchAllKioskIdeas();
    }
  }, [kiosks]);

  //Get ideas were listed in kiosk
  const fetchAllKioskIdeas = async () => {
    if (!kiosks) return;
    setLoading(true);

    try {
      const allIdeas: Record<string, IdeaObject[]> = {};
      for (const kiosk of kiosks) {
        const kioskIdeas = await fetchIdeasForKiosk(kiosk.kioskId);
        allIdeas[kiosk.kioskId] = kioskIdeas;
      }
      setIdeasByKiosk(allIdeas);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error Fetching Kiosk Data',
        description: 'Could not fetch ideas for your kiosks.',
      });
      console.error("Error fetching all kiosk ideas:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchIdeasForKiosk = async (kioskId: string): Promise<IdeaObject[]> => {
    const pid = process.env.NEXT_PUBLIC_PACKAGE_ID;
    if (!pid) {
      toast({
        variant: 'destructive',
        title: 'Configuration Error',
        description: 'Package ID is not configured.',
      });
      return [];
    }
    const ideaType = `${pid}::ideanote_contract::Idea`;

    try {
      // Kiosks list their items as dynamic fields.
      // We need to fetch the dynamic fields to find the ideas.
      let ideaObjects: IdeaObject[] = [];

      const response = await client.getDynamicFields({ parentId: kioskId });
      console.log("1.Get dynamic fields: ", response);
      const objectIds = response.data.filter((obj: any) => obj.objectType === ideaType).map((obj: any) => obj.objectId);
      console.log("2.Get objectIds: ", objectIds);
      if (objectIds.length > 0) {
        const objects = await client.multiGetObjects({
          ids: objectIds,
          options: { showContent: true },
        });
        console.log("3.Get objects: ", objects);
        ideaObjects = objects.map(obj => (obj.data?.content as any).fields);
      }

      const ideas: IdeaObject[] = ideaObjects.map((fields: IdeaObject) => {
        return {
          id: fields.id,
          name: fields.name,
          image_url: fields.image_url,
          tags: fields.tags,
          description: fields.description,
          difficulty: fields.difficulty,
          owner_name: fields.owner_name,
          price: fields.price,
          num_download: fields.num_download,
          created_time: fields.created_time,
          updated_time: fields.updated_time,
        };
      });
      return ideas;

    } catch (error) {
      console.error(`Error fetching ideas for kiosk ${kioskId}:`, error);
      toast({
        variant: 'destructive',
        title: `Error fetching ideas for kiosk ${kioskId.slice(0, 6)}...`,
      });
      return [];
    }
  };

  if (loading) {
    return <div className="text-center my-8"><p>Loading your kiosks and ideas...</p></div>
  }

  if (!kiosks || kiosks.length === 0) {
    return (
      <div className="text-center my-8 py-10 bg-gray-100 rounded-lg">
        <h3 className="text-2xl font-semibold text-gray-700">No Kiosks Found</h3>
        <p className="text-gray-500 mt-2">You don't have any kiosks yet. Create one to start selling your ideas!</p>
      </div>
    );
  }


  return (
    <div className="w-full max-w-7xl mx-auto my-12">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">My Kiosk Status</h2>
      <Accordion type="single" collapsible className="w-full bg-white rounded-lg border shadow-sm">
        {kiosks.map(kiosk => (
          <AccordionItem value={kiosk.kioskId} key={kiosk.kioskId}>
            <AccordionTrigger className="p-6">
              <div className="flex justify-between items-center w-full">
                <span className="font-semibold text-lg">Kiosk: <span className="font-mono text-sm bg-gray-100 p-1 rounded">{kiosk.kioskId.slice(0, 12)}...</span></span>
                <span className="text-sm text-gray-600 bg-gray-200 px-3 py-1 rounded-full">
                  {ideasByKiosk[kiosk.kioskId] ? `${ideasByKiosk[kiosk.kioskId].length} ideas` : 'Loading...'}
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="p-6 border-t">
              {ideasByKiosk[kiosk.kioskId] && ideasByKiosk[kiosk.kioskId].length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {ideasByKiosk[kiosk.kioskId].map((idea, index) => (
                    <Card key={index} className="shadow-md hover:shadow-lg transition-shadow">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-xl">{idea.name}</CardTitle>
                        <X onClick={() => onDeleteIdeaStock(idea.id.id, kiosk)}/>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600">{idea.description}</p>
                        <div className="flex justify-between items-center mt-4">
                          <span className="text-lg font-bold text-indigo-600">{idea.price} $SUI</span>
                          <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-md">{idea.difficulty}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-4">This kiosk doesn't have any ideas for sale right now.</p>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
