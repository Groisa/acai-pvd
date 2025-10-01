import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check } from "lucide-react";
import type { CartItem } from "@/pages/Vendas";

interface AcaiCustomizerProps {
  size: { name: string; price: number };
  onClose: () => void;
  onAdd: (item: CartItem) => void;
}

const AcaiCustomizer = ({ size, onClose, onAdd }: AcaiCustomizerProps) => {
  const [selectedFruits, setSelectedFruits] = useState<string[]>([]);
  const [selectedExtras, setSelectedExtras] = useState<{ name: string; price: number }[]>([]);

  const freeFruits = [
    "Banana", "Morango", "Kiwi", "Manga", "Uva", "Abacaxi"
  ];

  const paidExtras = [
    { name: "Nutella", price: 5.00 },
    { name: "Leite em Pó", price: 3.00 },
    { name: "Paçoca", price: 2.50 },
    { name: "M&Ms", price: 4.00 },
    { name: "Granola", price: 2.00 },
    { name: "Amendoim", price: 2.00 },
  ];

  const toggleFruit = (fruit: string) => {
    if (selectedFruits.includes(fruit)) {
      setSelectedFruits(selectedFruits.filter(f => f !== fruit));
    } else if (selectedFruits.length < 3) {
      setSelectedFruits([...selectedFruits, fruit]);
    }
  };

  const toggleExtra = (extra: { name: string; price: number }) => {
    const exists = selectedExtras.find(e => e.name === extra.name);
    if (exists) {
      setSelectedExtras(selectedExtras.filter(e => e.name !== extra.name));
    } else {
      setSelectedExtras([...selectedExtras, extra]);
    }
  };

  const handleAdd = () => {
    const extrasTotal = selectedExtras.reduce((sum, e) => sum + e.price, 0);
    const fruitsList = selectedFruits.length > 0 ? ` + ${selectedFruits.join(', ')}` : '';
    
    onAdd({
      id: Date.now().toString(),
      name: `Açaí ${size.name}${fruitsList}`,
      price: size.price,
      quantity: 1,
      extras: selectedExtras,
    });
    onClose();
  };

  const total = size.price + selectedExtras.reduce((sum, e) => sum + e.price, 0);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Monte seu Açaí {size.name}</DialogTitle>
          <DialogDescription>
            Escolha até 3 frutas grátis e adicionais pagos
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Free Fruits */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-lg">Frutas (Grátis)</h3>
              <Badge variant="secondary">
                {selectedFruits.length}/3 selecionadas
              </Badge>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {freeFruits.map((fruit) => {
                const isSelected = selectedFruits.includes(fruit);
                return (
                  <Button
                    key={fruit}
                    variant={isSelected ? "default" : "outline"}
                    className={`h-auto py-4 relative ${isSelected ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => toggleFruit(fruit)}
                    disabled={!isSelected && selectedFruits.length >= 3}
                  >
                    {isSelected && (
                      <Check className="absolute top-2 right-2 h-4 w-4" />
                    )}
                    <span className="text-lg">{fruit}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <Separator />

          {/* Paid Extras */}
          <div>
            <h3 className="font-semibold text-lg mb-3">Adicionais</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {paidExtras.map((extra) => {
                const isSelected = selectedExtras.some(e => e.name === extra.name);
                return (
                  <Button
                    key={extra.name}
                    variant={isSelected ? "default" : "outline"}
                    className={`h-auto py-4 flex-col gap-1 relative ${isSelected ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => toggleExtra(extra)}
                  >
                    {isSelected && (
                      <Check className="absolute top-2 right-2 h-4 w-4" />
                    )}
                    <span className="font-semibold">{extra.name}</span>
                    <span className="text-sm">+R$ {extra.price.toFixed(2)}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <Separator />

          {/* Total and Add Button */}
          <div className="space-y-3">
            <div className="flex justify-between items-center text-lg">
              <span className="font-semibold">Total:</span>
              <span className="text-2xl font-bold text-primary">
                R$ {total.toFixed(2)}
              </span>
            </div>
            <Button
              className="w-full shadow-glow-accent"
              size="lg"
              onClick={handleAdd}
            >
              Adicionar ao Carrinho
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AcaiCustomizer;
