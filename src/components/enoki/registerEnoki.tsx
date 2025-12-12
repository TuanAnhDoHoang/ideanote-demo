'use client'
import { useSuiClientContext } from "@mysten/dapp-kit";
import { useEffect } from "react";
import { isEnokiNetwork, registerEnokiWallets } from '@mysten/enoki';

function RegisterEnokiWallets() {
	const { client, network } = useSuiClientContext();
	useEffect(() => {
		// if (!isEnokiNetwork(network)) return;
		const { unregister } = registerEnokiWallets({
			apiKey: process.env.NEXT_PUBLIC_ENOKI_API_KEY ?? '',
			providers: {
				// Provide the client IDs for each of the auth providers you want to use:
				google: {
					clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '',
				},
				facebook: {
					clientId: 'YOUR_FACEBOOK_CLIENT_ID',
				},
				twitch: {
					clientId: 'YOUR_TWITCH_CLIENT_ID',
				},
			},
			client,
			network: 'testnet',
		});
		return unregister;
	}, [client, network]);
	return null;
}
export default RegisterEnokiWallets;