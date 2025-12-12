'use client';

import * as React from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Eye, Search, Star, ThumbsUp, GitFork, Lightbulb, Play, Clock, Heart, Download, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../ui/carousel';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClient } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { KioskClient, KioskTransaction, Network, KioskOwnerCap } from '@mysten/kiosk';
import { toast } from '@/hooks/use-toast';
import { ListIdeaModal } from './list-idea-modal';
import { MyKiosks } from './my-kiosks'; // Import the new component

const placeholderIdeas = [
  {
    id: '1',
    name: 'AI-Powered Personal Assistant',
    description: 'A personal assistant that learns from your habits and proactively helps you with your daily tasks.',
    teaser: 'Imagine an assistant that anticipates your needs before you even ask...',
    price: '85 $SUI',
    code: `console.log("Hello from AI Personal Assistant!");`,
    image: '/placeholder.svg',
    author: 'Sarah Lee',
    authorAvatar: '/avatars/01.png',
    rating: 4.8,
    reviews: 34,
    views: 1250,
    likes: 87,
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
    price: '70 $SUI',
    code: `console.log("Hello from Decentralized Social Network!");`,
    image: '/placeholder.svg',
    author: 'John Doe',
    authorAvatar: '/avatars/02.png',
    rating: 4.5,
    reviews: 41,
    views: 2200,
    likes: 87,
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
    price: '92 $SUI',
    code: `console.log("Hello from Gamified Fitness App!");`,
    image: '/placeholder.svg',
    author: 'Jane Smith',
    authorAvatar: '/avatars/03.png',
    rating: 4.7,
    reviews: 28,
    views: 1450,
    likes: 87,
    forks: 31,
    tags: ['Fitness', 'Mobile App', 'Gamification'],
    level: 'Beginner',
    updatedAt: '4 months ago'
  },
];

export interface IdeaStock {
  name: string;
  imageUrl: string; //tusky url
  tags: string[]; //for everyone easy to find
  description: string; //small description - not the same origin
  difficulty: string;
  ownerName: string;
  price: number;
}
//old
// export interface KioskInfo {
//   kioskId: string,
//   kioskOwnerCap: string
// }
//new
export interface KioskInfo {
  kioskId: string,
  kioskOwnerCap: KioskOwnerCap
}


export function Marketplace() {
  const currAccount = useCurrentAccount();
  const client = useSuiClient();
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();
  const [existKiosks, setExistKiosks] = React.useState<KioskInfo[]>();
  const [choosenKiosk, setChoosenKiosk] = React.useState<KioskInfo>();
  const [isModalOpen, setIsModalOpen] = React.useState(false);


  React.useEffect(() => {
    getExistKiosk();
  }, [currAccount])

  //TODO: crete a kiosk if has no kiosk first then set to state and proccess the idea to market

  //Get exist Kiosks for listing to user
  const getExistKiosk = async () => {
    if (!currAccount) {
      toast({
        variant: 'destructive',
        title: 'Wallet Login Required',
        description: 'Please login by wallet to list your idea.',
      });
    }
    else {
      toast({
        variant: 'default',
        title: 'Check Wallet Login Success',
      });
      try {
        //check if account has no kiosk, create new one
        const kioskClient = new KioskClient({
          client,
          network: Network.TESTNET
        });
        const ownedKiosks = await kioskClient.getOwnedKiosks({ address: currAccount.address });
        const existKiosks = ownedKiosks.kioskOwnerCaps.map(k => ({
          kioskId: k.kioskId,
          kioskOwnerCap: k
        }));
        setExistKiosks(existKiosks);

        // const response = await client.getOwnedObjects({
        //   owner: currAccount.address,
        //   filter: {
        //     MatchAll: [{
        //       StructType: '0x2::kiosk::KioskOwnerCap'
        //     }]
        //   },
        //   options: {
        //     showContent: true,
        //   }
        // });

        // const existKiosks: {
        //   kioskId: string,
        //   kioskOwnerCap: string
        // }[] = response.data.map(k => {
        //   if (k.data) {
        //     return {
        //       kioskId: ((k.data as any).content as { fields: { for: string } }).fields.for,
        //       kioskOwnerCap: k.data?.objectId
        //     }
        //   }
        // }).filter(k => k !== undefined);
        // setExistKiosks(existKiosks);
        return existKiosks;
      }
      catch (e) {
        console.error("Error create and list idea to market: ", e);
      }
    }
  }

  //create new kiosk and get exist kiosk
  const createNewKiosk = async () => {
    if (!currAccount) {
      toast({
        variant: 'destructive',
        title: 'Wallet Login Required',
        description: 'Please login by wallet to list your idea.',
      });
    }
    else {
      const tx = new Transaction();
      let [kiosk, kioskOwnerCap] = tx.moveCall({
        target: '0x2::kiosk::new',
      });

      //share kiosk
      tx.transferObjects([kioskOwnerCap], currAccount.address);
      tx.moveCall({
        target: '0x2::transfer::public_share_object',
        arguments: [kiosk],
        typeArguments: ['0x2::kiosk::Kiosk'],
      });
      signAndExecuteTransaction({
        transaction: tx
      }, {
        onSuccess(result) {
          toast({
            variant: 'default',
            title: 'Kiosk Created',
            description: `new Kiosk was created: ${result.digest}`,
          });
          console.log(result.effects);
          getExistKiosk(); // Refresh the kiosk list
        },
        onError(e) {
          toast({
            variant: 'destructive',
            title: 'Kiosk Created Failure',
            description: `Creating Kiosk Fail with error: ${e}`,
          })
        }
      })
    }
  }

  const validKioskInfo = (kioskInfo: KioskInfo) => {
    return true;
  }

  const toBytes = (s: string) => Array.from(new Uint8Array(
    new TextEncoder().encode(s)
  ));

  const createAndListIdeaToMarket = async (idea: IdeaStock, choosenExistKiosk: KioskInfo) => {
    if (!currAccount) {
      toast({
        variant: 'destructive',
        title: 'Wallet Login Required',
        description: 'Please login by wallet to list your idea.',
      });
    }
    else if (validKioskInfo(choosenExistKiosk)) {
      const tx = new Transaction();
      tx.setGasBudget(1_000_000_000);
      const pid = process.env.NEXT_PUBLIC_PACKAGE_ID;
      if (!pid) {
        console.log('PACKAGE_ID not found');
      }
      const moduleName = "ideanote_contract";
      const functionName = "create_and_place_idea_to_kiosk";
      //create time
      const createdTime = new Date().getTime();

      tx.moveCall({
        target: `${pid}::${moduleName}::${functionName}`,
        arguments: [
          //new idea
          tx.pure.string(idea.name),
          tx.pure.vector('u8', toBytes(idea.imageUrl)),
          tx.pure.vector('string', idea.tags),
          tx.pure.string(idea.description),
          tx.pure.string(idea.difficulty),
          tx.pure.string(idea.ownerName),
          tx.pure.u64(idea.price),
          tx.pure.u64(0), //num_download
          tx.pure.string(createdTime.toString()),
          tx.pure.string(createdTime.toString()), //updatedTime == createdTime.
          //kiosk
          tx.object(choosenExistKiosk.kioskId),
          tx.object(choosenExistKiosk.kioskOwnerCap.objectId)
        ],
      });

      signAndExecuteTransaction({
        transaction: tx
      }, {
        async onSuccess(result) {
          toast({
            variant: 'default',
            title: 'Listting Success',
            description: `Your idea was listed successfully: ${result.digest}`,
          })
          await getExistKiosk();
        },
        onError(e) {
          toast({
            variant: 'destructive',
            title: 'Listting Failure',
            description: `Your idea was listed fail: ${e}`,
          })
        }
      })
    }
  }

  const getObjectById = async (id: string) => {
    try {
      const response = await client.getObject({
        id,
        options: {
          showContent: true,
        }
      });
      console.log("(*) From getObjectById: ", response);
    }
    catch (e) {
      console.error(e);
    }

  }
  const handlePurchaseIdeaStock = async (ideaId: string, ideaPrice: string) => {
    /* Thực hiên lưu trữ NFT của mọi người vào database và hiển thị globa thay vì hardcode */
    console.log('');
    await getObjectById(ideaId);

    // const pid = process.env.NEXT_PUBLIC_PACKAGE_ID;

    // const item = {
    //   itemType: `${pid}::ideanote_contract::Idea`,
    //   itemId: ideaId,
    //   price: ideaPrice,
    //   sellerKiosk: '0xSellerKiosk',
    // };
    // // Assume `kioskClient` and `cap` are supplied to the function as explained in the previous section.
    // const tx = new Transaction();
    // const kioskClient = new KioskClient({
    //   client,
    //   network: Network.TESTNET
    // });

    // const kioskTx = new KioskTransaction({ transaction: tx, kioskClient, cap: kioskInfo.kioskOwnerCap });

    // await kioskTx.purchaseAndResolve({
    //   itemType: item.itemType,
    //   itemId: item.itemId,
    //   price: item.price,
    //   sellerKiosk: item.sellerKiosk,
    // });
    // kioskTx.finalize();
    // // Sign and execute transaction.
    // await signAndExecuteTransaction({ tx: tx });
  }

  const handleTakeFromKiosk = async (iteamId: string, kioskInfo: KioskInfo) => {
    if (!currAccount) {
      toast({
        variant: 'destructive',
        title: 'Wallet Login Required',
        description: 'Please login by wallet to list your idea.',
      });
    }
    else {
      const pid = process.env.NEXT_PUBLIC_PACKAGE_ID;
      // const ideaType = `${pid}::ideanote_contract::Idea`;
      let tx = new Transaction();

      // let itemId = tx.pure.id(iteamId);
      // let kioskArg = tx.object(kioskInfo.kioskId);
      // let kioskOwnerCapArg = tx.object(kioskInfo.kioskOwnerCap.objectId);

      // let item = tx.moveCall({
      //   target: '0x2::kiosk::take',
      //   arguments: [kioskArg, kioskOwnerCapArg, itemId],
      //   typeArguments: [ideaType],
      // });
      // tx.transferObjects([item], currAccount.address);



      // idea_id: ID,
      // kiosk: &mut Kiosk,
      // kiosk_owner_cap: &KioskOwnerCap,
      tx.moveCall({
        target: `${pid}::ideanote_contract::take_from_kiosk_and_burn_idea`,
        arguments: [
          tx.pure.id(iteamId),
          tx.object(kioskInfo.kioskId),
          tx.object(kioskInfo.kioskOwnerCap.objectId)
        ]
      });
      signAndExecuteTransaction(
        { transaction: tx },
        {
          async onSuccess(result) {
            toast({
              variant: 'default',
              title: 'Remove Success',
              description: `Your idea was removed successfully: ${result.digest}`,
            })
            await getExistKiosk();
          },
          onError(e) {
            toast({
              variant: 'destructive',
              title: 'Remove Failure',
              description: `Your idea was removed fail: ${e}`,
            })
          }
        })
    }
  }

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
                      <img src="/placeholder.svg" alt={idea.name} className="w-64 h-64 object-cover rounded-lg shadow-2xl" />
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-4" />
            <CarouselNext className="right-4" />
          </Carousel>
        </div>

        {/* My Kiosks Section */}
        {currAccount && <MyKiosks kiosks={existKiosks} onDeleteIdeaStock={handleTakeFromKiosk} />}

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
              <div className="relative">
                <img src={idea.image} alt={idea.name} className="w-full h-48 object-cover" />
                <Button className="absolute top-2 right-2 bg-green-500 hover:bg-green-600 text-white">
                  <Play className="mr-2 h-4 w-4" /> Demo
                </Button>
              </div>
              <div className="p-4 flex-grow">
                <div className="flex gap-2 mb-2">
                  {idea.tags.map(tag => (
                    <span key={tag} className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">{tag}</span>
                  ))}
                </div>
                <h2 className="text-xl font-bold">{idea.name}</h2>
                <p className="text-sm text-gray-600 mt-2 flex-grow">{idea.description}</p>
                <div className="flex items-center text-sm text-gray-500 mt-4">
                  <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-md text-xs font-medium">{idea.level}</span>
                  <Clock className="ml-4 mr-1 h-4 w-4" />
                  <span>{idea.updatedAt}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-4">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={idea.authorAvatar} />
                    <AvatarFallback>{idea.author.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <span>{idea.author}</span>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-500 mr-1" /> {idea.rating} ({idea.reviews} reviews)
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4 border-t flex justify-between items-center">
                <div className="text-2xl font-bold text-indigo-600">{idea.price}</div>
                <div className="flex items-center gap-2">
                  <Link href={`/preview?code=${encodeURIComponent(idea.code)}`} target="_blank">
                    <Button variant="outline" size="sm"><Eye className="mr-1.5 h-4 w-4" />View</Button>
                  </Link>
                  <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white" onClick={() => handlePurchaseIdeaStock(idea.id, idea.price)}>
                    <ShoppingCart className="mr-1.5 h-4 w-4" />
                    Buy
                  </Button>
                </div>
              </div>
              <div className="p-4 border-t flex justify-start items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  <span>{idea.views}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Heart className="h-4 w-4" />
                  <span>{idea.likes}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Download className="h-4 w-4" />
                  <span>{idea.forks}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-24 text-center bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl p-12">
          <Lightbulb className="mx-auto h-12 w-12 opacity-80 mb-4" />
          <h2 className="text-3xl font-bold mb-2">Have a great idea?</h2>
          <p className="text-lg opacity-90 mb-6 max-w-2xl mx-auto">Share your idea with the community and earn from your creativity.</p>
          <div className="flex justify-center gap-4">
            <Button size="lg" variant="secondary" onClick={() => setIsModalOpen(true)}>+ List an Idea</Button>
            <Button size="lg" variant="outline" className="bg-transparent text-white hover:bg-white/10">How it Works</Button>
          </div>
        </div>

      </div>
      <ListIdeaModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        kiosks={existKiosks}
        onListIdea={createAndListIdeaToMarket}
        choosenKiosk={choosenKiosk}
        setChoosenKiosk={setChoosenKiosk}
        createNewKiosk={createNewKiosk}
      />
    </div>
  );
}
