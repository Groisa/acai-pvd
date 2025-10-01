import { useState } from "react";
import { ArrowLeft, Plus, Trash2, ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ProductSelector from "@/components/vendas/ProductSelector";
import Cart from "@/components/vendas/Cart";
import PaymentModal from "@/components/vendas/PaymentModal";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  extras?: { name: string; price: number }[];
}

const Vendas = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPayment, setShowPayment] = useState(false);

  const addToCart = (item: CartItem) => {
    setCart([...cart, { ...item, id: Date.now().toString() }]);
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const total = cart.reduce((sum, item) => {
    const extrasTotal = item.extras?.reduce((s, e) => s + e.price, 0) || 0;
    return sum + (item.price + extrasTotal) * item.quantity;
  }, 0);

  const handlePayment = () => {
    if (cart.length > 0) {
      setShowPayment(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Frente de Caixa</h1>
              <p className="text-sm text-muted-foreground">Adicione produtos ao carrinho</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-lg px-4 py-2">
            <ShoppingCart className="h-5 w-5 mr-2" />
            {cart.length} {cart.length === 1 ? 'item' : 'itens'}
          </Badge>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products Section */}
        <div className="lg:col-span-2">
          <ProductSelector onAddToCart={addToCart} />
        </div>

        {/* Cart Section */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 shadow-glow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Carrinho</span>
                {cart.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearCart}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Limpar
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground">Carrinho vazio</p>
                  <p className="text-sm text-muted-foreground">Adicione produtos para começar</p>
                </div>
              ) : (
                <>
                  <Cart items={cart} onRemove={removeFromCart} />
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total:</span>
                      <span className="text-primary">R$ {total.toFixed(2)}</span>
                    </div>
                    
                    <Button 
                      className="w-full shadow-glow-accent" 
                      size="lg"
                      onClick={handlePayment}
                    >
                      Finalizar Pedido
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <PaymentModal
          total={total}
          onClose={() => setShowPayment(false)}
          onComplete={() => {
            clearCart();
            setShowPayment(false);
          }}
        />
      )}
    </div>
  );
};

export default Vendas;
