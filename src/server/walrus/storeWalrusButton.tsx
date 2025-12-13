'use client';

import { WalrusStorageOptions } from '.';
import { Button } from '@/components/ui/button';
import { useCurrentAccount, useSignPersonalMessage } from '@mysten/dapp-kit';
import { Link, Rocket } from 'lucide-react';
import { Tusky } from "@tusky-io/ts-sdk/web";
import React, { useState } from 'react';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { set } from 'mongoose';
import { Label } from '@/components/ui/label';
import { Description } from '@radix-ui/react-toast';
import { toast } from '@/hooks/use-toast';

const StoreWalrusButton = ({ options }: { options: WalrusStorageOptions }) => {
    const currAccount = useCurrentAccount();
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [isStoringDialogOpen, setIsStoringDialogOpen] = React.useState(false);

    //tusky
    const [vaultName, setVaultName] = useState("ideanote");
    const [vaultPassword, setVaultPassword] = useState<string | null>(null);
    const [vaults, setVaults] = useState<string[]>([]);
    const [tuskyInstance, setTuskyInstance] = useState<Tusky | null>(null);
    const { mutateAsync: signPersonalMessage } = useSignPersonalMessage();

    //display
    const [mode, setMode] = useState<'select' | 'create'>('select');

    const handleStoreOnWalrus = async () => {
        if (currAccount) {
            if (!options.files?.length) return;

            setUploading(true);
            setResult(null);

            try {
                let tusky: Tusky;
                if (tuskyInstance) {
                    tusky = tuskyInstance;
                }
                else{
                    tusky = new Tusky({
                        wallet: {
                            signPersonalMessage,
                            account: {
                                address: currAccount.address,
                                publicKey: new Uint8Array(currAccount.publicKey),
                            },
                        },
                    });

                    await tusky.auth.signIn();
                }
                
                // sign-in to Tusky (this will prompt the wallet & ask for user signature)
                // const tusky = new Tusky({
                //     apiKey: '',
                // });

                if (vaultPassword) {
                    await tusky.addEncrypter({
                        password: vaultPassword, // đổi thành input nếu muốn
                    });
                }

                // CORRECT: chỉ truyền string hoặc không truyền
                const { id: vaultId } = await tusky.vault.create(vaultName, { encrypted: !!vaultPassword });

                console.log("Vault created:", vaultId);

                // Upload tất cả file
                const uploadPromises = options.files.map(async (file) => {
                    let blob: Blob;

                    if (typeof file.content === 'string') {
                        blob = new Blob([file.content], { type: 'text/plain' });
                    } else if (file.content as any instanceof Uint8Array || file.content as any instanceof ArrayBuffer) {
                        blob = new Blob([file.content]);
                    } else if (file.content as any instanceof Blob) {
                        blob = file.content;
                    } else {
                        blob = new Blob([JSON.stringify(file.content)]);
                    }

                    return tusky.file.upload(vaultId, blob, {
                        name: file.filename,
                        // path: file.path.startsWith('/') ? file.path.slice(1) : file.path,
                    });
                });

                const uploadIds = await Promise.all(uploadPromises);
                const fileMetadata = await Promise.all(uploadIds.map(id => tusky.file.get(id)));
                console.log("File Sui object id: " + fileMetadata.map(meta => meta.blobObjectId).join(", "));

                const publicUrl = `https://app.tusky.io/vault/${vaultId}`;
                setResult(publicUrl);
                alert("Upload thành công! Mở vault: " + publicUrl);
                toast({
                    title: "Upload thành công!",
                    description: <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="underline">Mở vault</a>,
                });

            } catch (err: any) {
                console.error("Tusky error:", err);
                alert("Lỗi: " + (err.message || "Upload thất bại"));
                toast({
                    variant: 'destructive',
                    title: 'Lỗi khi upload lên Walrus',
                    description: err.message || 'Vui lòng thử lại',
                });
            } finally {
                setUploading(false);
                setIsStoringDialogOpen(false);
            }

        }
    };

    const handleUpload = async () => {
        if (currAccount) {
            try {
                const tusky = new Tusky({
                    wallet: {
                        signPersonalMessage,
                        account: {
                            address: currAccount.address,
                            publicKey: new Uint8Array(currAccount.publicKey),
                        },
                    },
                });
                // sign-in to Tusky (this will prompt the wallet & ask for user signature)
                await tusky.auth.signIn();

                //get vault list of user
                const vaults = await tusky.vault.listAll();
                setVaults(vaults.map(v => v.name));
                setIsStoringDialogOpen(true);
            }
            catch (e) { console.error("Error beforce upload process: ", e) };
        }
        else{
            toast({
                variant: 'destructive',
                title: 'Not Wallet found',
                description: 'Please login by wallet to upload',
            })
        }
    }
    return (
        <div className="flex gap-2">
            <Button
                variant="outline"
                onClick={handleUpload}
                disabled={!currAccount}
                className="relative"
            >
                <Rocket className="w-4 h-4 mr-2" />
                {uploading ? "Uploading..." : "Upload on Walrus"}
            </Button>

            {result && (
                <Button>
                    <a href={result} target="_blank" rel="noopener noreferrer"
                        className="text-sm text-blue-600 underline">
                        Open uploaded vault
                    </a>
                </Button>
            )}
            <Dialog open={isStoringDialogOpen} onOpenChange={setIsStoringDialogOpen}>
                {/* <DialogTrigger asChild>
                    <Button variant="outline">Mở Vault đã upload</Button>
                </DialogTrigger> */}
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Mở Vault đã upload</DialogTitle>
                        <DialogDescription>
                            Fill vault infomation
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4">
                        <Button
                            onClick={() => setMode(mode === 'select' ? 'create' : 'select')}
                            // disabled={!isValid}
                            className="w-full"
                        >
                            {mode === 'select' ? 'Create new vault' : 'Select existing vault'}
                        </Button>
                        {mode === 'select' ? (
                            <div className='grid gap-4 mt-4'>
                                <Label>Chọn Vault</Label>
                                <select
                                    className="w-full p-2 border border-gray-300 rounded"
                                    value={vaultName}
                                    onChange={(e) => setVaultName(e.target.value)}
                                >
                                    {vaults.map((vaultName, index) => (
                                        <option key={index} value={vaultName}>
                                            {vaultName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        ) : (
                            <div className='grid gap-4 mt-4'>
                                <Label>Tên Vault</Label>
                                <Input
                                    placeholder="Tên vault"
                                    value={vaultName}
                                    onChange={(e) => setVaultName(e.target.value)}
                                />
                            </div>
                        )}
                    </div>
                    <div className="grid gap-4 mt-4">
                        <Label>Mật khẩu Vault (nếu có)</Label>
                        <Input
                            placeholder="Mật khẩu vault"
                            type="password"
                            value={vaultPassword || ""}
                            onChange={(e) => setVaultPassword(e.target.value)}
                        />
                        <Description className="text-sm text-muted-foreground">
                            If you haven't password before, create in <a href="https://tusky.io/" target="_blank" rel="noopener noreferrer">tusky</a>
                        </Description>
                        <Description className="text-sm text-muted-foreground">
                            Your password in tusky vault
                        </Description>
                        <Description className="text-sm text-muted-foreground">
                            !!Not fill if you want public
                        </Description>
                    </div>

                    <DialogFooter>
                        <Button onClick={handleStoreOnWalrus}>Upload</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default StoreWalrusButton;