import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Smartphone, DollarSign, Banknote, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PaymentModalProps {
  total: number;
  onClose: () => void;
  onComplete: () => void;
}

const PaymentModal = ({ total, onClose, onComplete }: PaymentModalProps) => {
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [cashAmount, setCashAmount] = useState("");
  const { toast } = useToast();

  const paymentMethods = [
    { id: "dinheiro", label: "Dinheiro", icon: Banknote },
    { id: "pix", label: "PIX", icon: Smartphone },
    { id: "credito", label: "Crédito", icon: CreditCard },
    { id: "debito", label: "Débito", icon: CreditCard },
  ];

  const handlePayment = () => {
    if (!selectedMethod) {
      toast({
        title: "Selecione uma forma de pagamento",
        variant: "destructive",
      });
      return;
    }

    if (selectedMethod === "dinheiro") {
      const amount = parseFloat(cashAmount);
      if (!amount || amount < total) {
        toast({
          title: "Valor insuficiente",
          description: "O valor em dinheiro deve ser maior ou igual ao total",
          variant: "destructive",
        });
        return;
      }
    }

    toast({
      title: "Pagamento realizado!",
      description: `Venda finalizada com sucesso`,
    });

    setTimeout(() => {
      onComplete();
    }, 1000);
  };

  const change = selectedMethod === "dinheiro" && cashAmount 
    ? parseFloat(cashAmount) - total 
    : 0;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">Finalizar Pagamento</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Total */}
          <div className="p-4 rounded-lg bg-primary/10 text-center">
            <p className="text-sm text-muted-foreground mb-1">Total a Pagar</p>
            <p className="text-3xl font-bold text-primary">
              R$ {total.toFixed(2)}
            </p>
          </div>

          {/* Payment Methods */}
          <div className="space-y-3">
            <Label className="text-base">Forma de Pagamento</Label>
            <div className="grid grid-cols-2 gap-3">
              {paymentMethods.map((method) => (
                <Button
                  key={method.id}
                  variant={selectedMethod === method.id ? "default" : "outline"}
                  className={`h-20 flex-col gap-2 relative ${
                    selectedMethod === method.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedMethod(method.id)}
                >
                  {selectedMethod === method.id && (
                    <Check className="absolute top-2 right-2 h-4 w-4" />
                  )}
                  <method.icon className="h-6 w-6" />
                  <span className="text-sm font-semibold">{method.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Cash Input */}
          {selectedMethod === "dinheiro" && (
            <div className="space-y-3">
              <div>
                <Label htmlFor="cash-amount">Valor Recebido</Label>
                <Input
                  id="cash-amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  className="text-lg h-12"
                />
              </div>
              {change > 0 && (
                <div className="p-3 rounded-lg bg-success/10">
                  <p className="text-sm text-muted-foreground">Troco</p>
                  <p className="text-2xl font-bold text-success">
                    R$ {change.toFixed(2)}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button 
              className="flex-1 shadow-glow-accent" 
              onClick={handlePayment}
            >
              <Check className="h-5 w-5 mr-2" />
              Confirmar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal;
