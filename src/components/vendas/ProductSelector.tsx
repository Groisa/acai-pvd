import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import AcaiCustomizer from "./AcaiCustomizer";
import type { CartItem } from "@/pages/Vendas";

interface ProductSelectorProps {
  onAddToCart: (item: CartItem) => void;
}

const ProductSelector = ({ onAddToCart }: ProductSelectorProps) => {
  const [selectedSize, setSelectedSize] = useState<{ name: string; price: number } | null>(null);

  const acaiSizes = [
    { name: "300ml", price: 15.00, description: "Individual" },
    { name: "500ml", price: 22.00, description: "Médio" },
    { name: "700ml", price: 30.00, description: "Grande" },
  ];

  const beverages = [
    { name: "Água 500ml", price: 3.00 },
    { name: "Refrigerante Lata", price: 5.00 },
    { name: "Suco Natural", price: 8.00 },
  ];

  const handleSizeSelect = (size: { name: string; price: number }) => {
    setSelectedSize(size);
  };

  const handleBeverageAdd = (beverage: { name: string; price: number }) => {
    onAddToCart({
      id: Date.now().toString(),
      name: beverage.name,
      price: beverage.price,
      quantity: 1,
    });
  };

  return (
    <div className="space-y-6">
      {/* Açaí Sizes */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl">Tamanhos de Açaí</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {acaiSizes.map((size) => (
              <Card
                key={size.name}
                className="cursor-pointer hover:shadow-glow transition-all hover:scale-105 border-2 hover:border-primary"
                onClick={() => handleSizeSelect(size)}
              >
                <CardContent className="p-6 text-center space-y-3">
                  <div className="text-5xl">🍇</div>
                  <div>
                    <h3 className="font-bold text-2xl">{size.name}</h3>
                    <p className="text-sm text-muted-foreground">{size.description}</p>
                  </div>
                  <div className="text-xl font-bold text-primary">
                    R$ {size.price.toFixed(2)}
                  </div>
                  <Button className="w-full" size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    Personalizar
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Beverages */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl">Bebidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {beverages.map((beverage) => (
              <Card key={beverage.name} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{beverage.name}</p>
                    <p className="text-primary font-bold">R$ {beverage.price.toFixed(2)}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => handleBeverageAdd(beverage)}
                  >
                    <Plus className="h-5 w-5" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Açaí Customizer Modal */}
      {selectedSize && (
        <AcaiCustomizer
          size={selectedSize}
          onClose={() => setSelectedSize(null)}
          onAdd={onAddToCart}
        />
      )}
    </div>
  );
};

export default ProductSelector;
