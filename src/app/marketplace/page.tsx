'use client'
import IdeaNoteLayout from '@/components/ideanote/ideanote-layout';
import { Marketplace } from '@/components/ideanote/marketplace';
// import { useProjects } from '@/contexts/project-context';
// import { useSearchParams } from 'next/navigation';
//sui
import '@mysten/dapp-kit/dist/index.css';
import { SuiClientProvider, WalletProvider } from '@mysten/dapp-kit';
import { getFullnodeUrl } from '@mysten/sui/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RegisterEnokiWallets from '@/components/enoki/registerEnoki';

function App() {
  return (
    <IdeaNoteLayout>
      <Marketplace />
    </IdeaNoteLayout>
  );
}

const queryClient = new QueryClient();
const networks = {
  testnet: { url: getFullnodeUrl('testnet') },
  mainnet: { url: getFullnodeUrl('mainnet') },
}

const MarketplacePage = () => {
  return (
    <QueryClientProvider client={queryClient}>
			<SuiClientProvider networks={networks} defaultNetwork="testnet">
        <RegisterEnokiWallets/>
				<WalletProvider autoConnect>
					<App />
				</WalletProvider>
			</SuiClientProvider>
		</QueryClientProvider>
  );
};

export default MarketplacePage;