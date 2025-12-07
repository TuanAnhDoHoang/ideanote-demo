'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { Wallet, CreditCard, LoaderCircle } from 'lucide-react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  onPaymentSuccess: () => void;
}

export function PaymentDialog({
  open,
  onOpenChange,
  projectId,
  onPaymentSuccess,
}: PaymentDialogProps) {
  const { token } = useAuth();
  const { toast } = useToast();
  const [paymentMethod, setPaymentMethod] = React.useState<'traditional' | 'sui'>('traditional');
  const [isLoading, setIsLoading] = React.useState(false);
  
  // Traditional payment fields
  const [cardNumber, setCardNumber] = React.useState('');
  const [expiryDate, setExpiryDate] = React.useState('');
  const [cvv, setCvv] = React.useState('');
  const [cardholderName, setCardholderName] = React.useState('');

  const handleTraditionalPayment = async () => {
    if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please fill in all payment fields',
      });
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Integrate with actual payment processor (Stripe, etc.)
      // For now, simulate payment
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectId,
          paymentMethod: 'traditional',
          transactionId: `txn_${Date.now()}`,
          amount: 10, // 10 SUI equivalent
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Payment failed');
      }

      toast({
        title: 'Payment Successful',
        description: 'You can now generate prototypes.',
      });
      onPaymentSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Payment Failed',
        description: error.message || 'Please try again',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuiPayment = async () => {
    setIsLoading(true);
    try {
      // TODO: Implement Sui wallet payment
      // This should:
      // 1. Connect to Sui wallet
      // 2. Request payment transaction
      // 3. Get transaction ID
      // 4. Send to API

      toast({
        variant: 'destructive',
        title: 'Not Implemented',
        description: 'Sui wallet payment will be implemented with Sui SDK',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Payment Failed',
        description: error.message || 'Please try again',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogDescription>
            Pay 10 SUI to unlock prototype generation for this project
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="text-center mb-6">
            <p className="text-4xl font-bold">10 SUI</p>
            <p className="text-muted-foreground">One-time fee per project</p>
          </div>

          <Tabs value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as any)}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="traditional">
                <CreditCard className="h-4 w-4 mr-2" />
                Card
              </TabsTrigger>
              <TabsTrigger value="sui">
                <Wallet className="h-4 w-4 mr-2" />
                Sui Wallet
              </TabsTrigger>
            </TabsList>

            <TabsContent value="traditional" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="cardholder">Cardholder Name</Label>
                <Input
                  id="cardholder"
                  placeholder="John Doe"
                  value={cardholderName}
                  onChange={(e) => setCardholderName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cardnumber">Card Number</Label>
                <Input
                  id="cardnumber"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry Date</Label>
                  <Input
                    id="expiry"
                    placeholder="MM/YY"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    placeholder="123"
                    type="password"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                  />
                </div>
              </div>
              <Button
                onClick={handleTraditionalPayment}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                Pay with Card
              </Button>
            </TabsContent>

            <TabsContent value="sui" className="space-y-4 mt-4">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Connect your Sui wallet to complete payment
                </p>
                <Button
                  onClick={handleSuiPayment}
                  disabled={isLoading}
                  className="w-full"
                  variant="outline"
                >
                  {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                  <Wallet className="mr-2 h-4 w-4" />
                  Pay with Sui Wallet
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

