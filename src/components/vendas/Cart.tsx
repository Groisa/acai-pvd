import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import type { CartItem } from "@/pages/Vendas";

interface CartProps {
  items: CartItem[];
  onRemove: (id: string) => void;
}

const Cart = ({ items, onRemove }: CartProps) => {
  return (
    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
      {items.map((item) => {
        const extrasTotal = item.extras?.reduce((sum, e) => sum + e.price, 0) || 0;
        const itemTotal = (item.price + extrasTotal) * item.quantity;
        
        return (
          <div key={item.id} className="p-3 rounded-lg bg-muted/50 space-y-2">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-muted-foreground">
                  R$ {item.price.toFixed(2)}
                </p>
                {item.extras && item.extras.length > 0 && (
                  <div className="mt-1 space-y-1">
                    {item.extras.map((extra, idx) => (
                      <p key={idx} className="text-xs text-muted-foreground">
                        + {extra.name} (R$ {extra.price.toFixed(2)})
                      </p>
                    ))}
                  </div>
                )}
              </div>
              <div className="text-right space-y-2">
                <p className="font-bold text-primary">R$ {itemTotal.toFixed(2)}</p>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={() => onRemove(item.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Cart;
