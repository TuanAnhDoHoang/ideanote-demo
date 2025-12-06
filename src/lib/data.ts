export type Project = {
  id: string;
  name: string;
  description: string;
};

export const projects: Project[] = [
  {
    id: '1',
    name: 'DeFi Lending Platform',
    description: 'A decentralized finance (DeFi) lending platform that allows users to borrow and lend various cryptocurrencies. It will feature competitive interest rates, collateralized loans, and a user-friendly interface to make DeFi accessible to a wider audience.',
  },
  {
    id: '2',
    name: 'AI-Powered Meal Planner',
    description: 'A mobile app that generates personalized weekly meal plans based on user dietary preferences, allergies, and health goals. It will include recipes, automated grocery lists, and integration with grocery delivery services.',
  },
  {
    id: '3',
    name: 'NFT Marketplace for Artists',
    description: 'A niche NFT marketplace focused on empowering independent digital artists. It will offer low transaction fees, a curated artist discovery section, and tools for artists to create and manage their collections.',
  },
  {
    id: '4',
    name: 'Gamified Language Learning',
    description: 'An interactive language learning app that uses gamification, storytelling, and augmented reality to make learning a new language fun and engaging. Users will progress through levels, earn rewards, and practice with real-world scenarios.',
  },
];
