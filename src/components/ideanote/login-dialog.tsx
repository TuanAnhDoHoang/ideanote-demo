'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { Wallet, Key, LoaderCircle } from 'lucide-react';
import { ConnectModal, useCurrentAccount } from '@mysten/dapp-kit';
import type { WalletAccount } from '@mysten/wallet-standard';

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LoginDialog({ open, onOpenChange }: LoginDialogProps) {
  const { login, register } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = React.useState<'login' | 'register'>('login');
  const [authMethod, setAuthMethod] = React.useState<'traditional' | 'web3' | 'enoki'>('traditional');
  const [isLoading, setIsLoading] = React.useState(false);

  // Traditional login form
  const [username, setUsername] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [registerEmail, setRegisterEmail] = React.useState('');
  const [registerUsername, setRegisterUsername] = React.useState('');
  const [registerPassword, setRegisterPassword] = React.useState('');

  // Web3 login
  const currentAccount = useCurrentAccount();
  const [isOpenWalletConnect, setOpenWalletConnect] = React.useState(false);

  React.useEffect(() => {

  }, [currentAccount]);

  const handleTraditionalLogin = async () => {
    if (!username || !password) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please fill in all fields',
      });
      return;
    }

    setIsLoading(true);
    try {
      await login('traditional', { username, password });
      toast({
        title: 'Success',
        description: 'Logged in successfully',
      });
      onOpenChange(false);
      setUsername('');
      setPassword('');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Login failed',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!registerUsername || !registerEmail || !registerPassword) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please fill in all fields',
      });
      return;
    }

    setIsLoading(true);
    try {
      await register(registerUsername, registerEmail, registerPassword);
      toast({
        title: 'Success',
        description: 'Account created successfully',
      });
      onOpenChange(false);
      setRegisterUsername('');
      setRegisterEmail('');
      setRegisterPassword('');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Registration failed',
      });
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (currentAccount) {
      handleWeb3Login(currentAccount);
    }
  }, [currentAccount])
  const handleWeb3Login = async (currentAccount: WalletAccount) => {
    // TODO: Implement Sui wallet connection
    // This should connect to Sui wallet and get the address
    if (currentAccount) {
      setIsLoading(true);
      try {
        await login('web3', { walletAddress: currentAccount.address });
        toast({
          title: 'Success',
          description: 'Logged in successfully',
        });
        onOpenChange(false);
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error.message || 'Login failed',
        });
      } finally {
        setIsLoading(false);
      }
    }
    // toast({
    //   variant: 'destructive',
    //   title: 'Not Implemented',
    //   description: 'Web3 wallet login will be implemented with Sui SDK',
    // });
  };

  const handleEnokiLogin = async () => {
    // TODO: Implement Enoki passkey login
    toast({
      variant: 'destructive',
      title: 'Not Implemented',
      description: 'Enoki passkey login will be implemented with Enoki SDK',
    });
  };

  const handleOpenWalletConnect = () => {
    setOpenWalletConnect(true);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Login to IdeaNote</DialogTitle>
          <DialogDescription>
            Choose your preferred authentication method
          </DialogDescription>
        </DialogHeader>

        <Tabs value={authMethod} onValueChange={(v) => setAuthMethod(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="traditional">
              <Key className="h-4 w-4 mr-2" />
              Traditional
            </TabsTrigger>
            <TabsTrigger value="web3">
              <Wallet className="h-4 w-4 mr-2" />
              Wallet
              {isOpenWalletConnect &&
                <ConnectModal
                  trigger={
                    <button disabled={!!currentAccount}> {currentAccount ? 'Connected' : 'Connect'}</button>
                  }
                  open={isOpenWalletConnect}
                  onOpenChange={() => setOpenWalletConnect(false)}
                />
              }
            </TabsTrigger>
            <TabsTrigger value="enoki">
              <Key className="h-4 w-4 mr-2" />
              Passkey
            </TabsTrigger>
          </TabsList>

          <TabsContent value="traditional" className="space-y-4 mt-4">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username or Email</Label>
                  <Input
                    id="username"
                    placeholder="Enter your username or email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleTraditionalLogin();
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleTraditionalLogin();
                    }}
                  />
                </div>
                <Button
                  onClick={handleTraditionalLogin}
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                  Login
                </Button>
              </TabsContent>

              <TabsContent value="register" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="register-username">Username</Label>
                  <Input
                    id="register-username"
                    placeholder="Choose a username"
                    value={registerUsername}
                    onChange={(e) => setRegisterUsername(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-email">Email</Label>
                  <Input
                    id="register-email"
                    type="email"
                    placeholder="Enter your email"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-password">Password</Label>
                  <Input
                    id="register-password"
                    type="password"
                    placeholder="Choose a password"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRegister();
                    }}
                  />
                </div>
                <Button
                  onClick={handleRegister}
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                  Register
                </Button>
              </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="web3" className="space-y-4 mt-4">
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Connect your Sui wallet to login
              </p>
              <Button
                onClick={handleOpenWalletConnect}
                disabled={isLoading}
                className="w-full"
                variant="outline"
              >
                {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                <Wallet className="mr-2 h-4 w-4" />
                Connect Wallet
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="enoki" className="space-y-4 mt-4">
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Login with Enoki passkey (WebAuthn)
              </p>
              <Button
                onClick={handleEnokiLogin}
                disabled={isLoading}
                className="w-full"
                variant="outline"
              >
                {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                <Key className="mr-2 h-4 w-4" />
                Login with Passkey
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

