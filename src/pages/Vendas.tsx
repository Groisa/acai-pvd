// src/pages/Vendas.tsx

import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Minus, Trash2, ShoppingCart, Scale } from "lucide-react";

import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

// -------- TIPAGENS LOCAIS (ATUALIZADAS) --------
export interface CartItem {
  id: string; 
  productId: number;
  name: string;
  price: number;       // Preço final calculado (unitPrice * quantity ou unitPrice * weight)
  quantity: number;    // Quantidade para itens unitários
  unitPrice: number;   // Preço base (seja por unidade ou por KG)
  weight?: number;     // Peso em KG para itens vendidos por quilo
}
type Product = {
  id: number;
  name: string;
  sale_price: number;
  sold_by_weight: boolean; // Reintroduzido
  categories: { name: string } | null;
};
type Category = { id: number; name: string };
type PaymentMethod = 'Dinheiro' | 'Cartão' | 'Pix';

// -------- COMPONENTE PRINCIPAL --------
const Vendas = () => {
  const navigate = useNavigate();

  // --- ESTADOS GERAIS ---
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Dinheiro');
  const [paidAmount, setPaidAmount] = useState(0);

  // --- ESTADOS PARA VENDA POR PESO (REINTRODUZIDOS) ---
  const [productForWeight, setProductForWeight] = useState<Product | null>(null);
  const [weightInput, setWeightInput] = useState('');

  // --- CARREGAMENTO INICIAL DE DADOS (ATUALIZADO) ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [productsRes, categoriesRes] = await Promise.all([
        supabase.from('inventory_items').select(`id, name, sale_price, sold_by_weight, categories (name)`),
        supabase.from('categories').select('id, name')
      ]);
      if (productsRes.data) setProducts(productsRes.data as Product[]);
      if (categoriesRes.data) setCategories(categoriesRes.data);
      setLoading(false);
    };
    fetchData();
  }, []);

  // --- LÓGICA DO SELETOR DE PRODUTOS ---
  const filteredProducts = useMemo(() => {
    return products
      .filter(p => selectedCategory === null || p.categories?.name === categories.find(c => c.id === selectedCategory)?.name)
      .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [products, searchTerm, selectedCategory, categories]);

  // --- LÓGICA DO CARRINHO (ATUALIZADA) ---
  const handleProductClick = (product: Product) => {
    if (product.sold_by_weight) {
      setProductForWeight(product);
    } else {
      addToCart(product);
    }
  };

  const addToCart = (product: Product, weight?: number) => {
    const isWeightBased = !!weight;

    if (!isWeightBased) {
      const existingItem = cart.find(item => item.productId === product.id && !item.weight);
      if (existingItem) {
        updateQuantity(existingItem.id, existingItem.quantity + 1);
        return;
      }
    }

    setCart(prevCart => [...prevCart, { 
      id: Date.now().toString(), 
      productId: product.id,
      name: product.name,
      price: isWeightBased ? product.sale_price * weight! : product.sale_price,
      quantity: 1,
      unitPrice: product.sale_price,
      weight: weight,
    }]);
  };
  
  const handleConfirmWeight = () => {
    const numericWeight = parseFloat(weightInput);
    if (productForWeight && numericWeight > 0) {
      addToCart(productForWeight, numericWeight);
      setProductForWeight(null);
      setWeightInput('');
    } else {
      alert("Por favor, insira um peso válido.");
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const updateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCart(cart.map(item => 
        item.id === itemId 
          ? { ...item, quantity: newQuantity, price: newQuantity * item.unitPrice } 
          : item
      ));
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  // --- ALTERADO: Cálculo do total simplificado ---
  const total = cart.reduce((sum, item) => sum + item.price, 0);

  // --- LÓGICA DO PAGAMENTO (ATUALIZADA) ---
  const handleFinalizeOrder = async () => {
    setSubmittingOrder(true);
    
    const saleItems = cart.map(item => ({
      productId: item.productId,
      name: item.name,
      quantity: item.weight ? 1 : item.quantity, // Se for por peso, a quantidade é 1
      unitPrice: item.unitPrice,
      totalPrice: item.price,
      weight: item.weight || null,
    }));

    // 1. Primeiro, insere a ordem de serviço
    const { data: orderData, error: orderError } = await supabase
      .from('service_orders')
      .insert({
        total_value: total,
        items: saleItems,
        payment_method: paymentMethod,
        status: 'Concluído',
      })
      .select()
      .single();

    if (orderError) {
      alert(`Erro ao registrar a venda: ${orderError.message}`);
      setSubmittingOrder(false);
      return;
    }
    
    // 2. Se a venda foi registrada com sucesso, chama a função para dar baixa no estoque
    if (orderData) {
      const { error: stockError } = await supabase.rpc('decrement_stock_from_sale', {
        sale_items: saleItems,
      });

      if (stockError) {
        // Alerta de erro crítico: a venda foi registrada mas o estoque não foi atualizado!
        alert(`ATENÇÃO: A venda foi registrada (ID: ${orderData.id}), mas houve um erro ao atualizar o estoque: ${stockError.message}`);
      } else {
        alert('Venda registrada e estoque atualizado com sucesso!');
      }
    }

    setSubmittingOrder(false);
    clearCart();
    setShowPayment(false);
  };
  
  const change = paidAmount > total ? paidAmount - total : 0;

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Carregando Frente de Caixa...</div>;
  }

  // -------- RENDERIZAÇÃO --------
  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
        <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate("/")}><ArrowLeft className="h-5 w-5" /></Button>
              <div><h1 className="text-2xl font-bold">Frente de Caixa</h1><p className="text-sm text-muted-foreground">Adicione produtos ao carrinho</p></div>
            </div>
            {/* --- ALTERADO: Botão do carrinho com novo design --- */}
            <Button className="rounded-2xl h-12 px-4 bg-pink-500 text-white hover:bg-pink-600 shadow-lg">
              <ShoppingCart className="h-5 w-5 mr-2" />
              {cart.length} {cart.length === 1 ? 'item' : 'itens'}
            </Button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Input placeholder="Buscar produto..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            <div className="flex flex-wrap gap-2">
              <Button variant={selectedCategory === null ? 'default' : 'secondary'} onClick={() => setSelectedCategory(null)}>Todos</Button>
              {categories.map(cat => (<Button key={cat.id} variant={selectedCategory === cat.id ? 'default' : 'secondary'} onClick={() => setSelectedCategory(cat.id)}>{cat.name}</Button>))}
            </div>
            <ScrollArea className="h-[60vh] pr-4">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProducts.map(product => (
                  <Card key={product.id} className="cursor-pointer hover:border-primary transition-colors flex flex-col justify-between" onClick={() => handleProductClick(product)}>
                    <CardContent className="p-4"><p className="font-semibold">{product.name}</p><p className="text-sm text-primary font-bold">R$ {product.sale_price.toFixed(2)} {product.sold_by_weight && '/kg'}</p></CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>
          <div className="lg:col-span-1">
            <Card className="sticky top-24 shadow-glow">
              <CardHeader><CardTitle className="flex items-center justify-between"><span>Carrinho</span>{cart.length > 0 && (<Button variant="ghost" size="sm" onClick={clearCart}><Trash2 className="h-4 w-4 mr-1" />Limpar</Button>)}</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-12"><ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground/50 mb-3" /><p className="text-muted-foreground">Carrinho vazio</p></div>
                ) : (
                  <>
                    <ScrollArea className="h-[40vh] pr-4">
                      <div className="space-y-4">
                        {cart.map((item, index) => (
                          <div key={item.id}>
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-semibold">{item.name}</p>
                                {item.weight ? (
                                    <p className="text-sm text-muted-foreground">{item.weight.toFixed(3)} kg x R$ {item.unitPrice.toFixed(2)}/kg</p>
                                ) : (
                                    <div className="flex items-center gap-2 mt-1">
                                      <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus className="h-3 w-3" /></Button>
                                      <span className="w-5 text-center">{item.quantity}</span>
                                      <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus className="h-3 w-3" /></Button>
                                      <span className="text-sm text-muted-foreground ml-2">x R$ {item.unitPrice.toFixed(2)}</span>
                                    </div>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-lg">R$ {item.price.toFixed(2)}</span>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => removeFromCart(item.id)}><Trash2 className="h-4 w-4" /></Button>
                              </div>
                            </div>
                            {index < cart.length - 1 && <Separator className="mt-4" />}
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                    <Separator />
                    <div className="space-y-2">
                      <div className="flex justify-between text-lg font-semibold"><span>Total:</span><span className="text-primary">R$ {total.toFixed(2)}</span></div>
                      <Button className="w-full shadow-glow-accent" size="lg" onClick={() => setShowPayment(true)} disabled={cart.length === 0}>Finalizar Pedido</Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent>
          <DialogHeader><DialogTitle>Finalizar Pagamento</DialogTitle><DialogDescription>Total a pagar: <span className="font-bold text-xl text-primary">R$ {total.toFixed(2)}</span></DialogDescription></DialogHeader>
          <div className="space-y-4">
            <Label>Forma de Pagamento</Label>
            <RadioGroup defaultValue="Dinheiro" onValueChange={(value: PaymentMethod) => setPaymentMethod(value)}><div className="flex items-center space-x-2"><RadioGroupItem value="Dinheiro" id="dinheiro" /><Label htmlFor="dinheiro">Dinheiro</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="Cartão" id="cartao" /><Label htmlFor="cartao">Cartão</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="Pix" id="pix" /><Label htmlFor="pix">Pix</Label></div></RadioGroup>
            {paymentMethod === 'Dinheiro' && (<div><Label htmlFor="paidAmount">Valor Entregue</Label><Input id="paidAmount" type="number" onChange={e => setPaidAmount(parseFloat(e.target.value) || 0)} />{paidAmount > total && (<p className="mt-2 text-lg">Troco: <span className="font-bold text-blue-500">R$ {change.toFixed(2)}</span></p>)}</div>)}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowPayment(false)}>Cancelar</Button><Button onClick={handleFinalizeOrder} disabled={submittingOrder}>{submittingOrder ? 'Processando...' : 'Confirmar Pagamento'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={!!productForWeight} onOpenChange={() => setProductForWeight(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="flex items-center"><Scale className="mr-2" />Pesar Produto: {productForWeight?.name}</DialogTitle><DialogDescription>Digite o peso em quilos (ex: 0.450 para 450g). O preço por quilo é R$ {productForWeight?.sale_price.toFixed(2)}.</DialogDescription></DialogHeader>
          <div className="py-4"><Label htmlFor="weight">Peso (kg)</Label><Input id="weight" type="number" value={weightInput} onChange={(e) => setWeightInput(e.target.value)} placeholder="Ex: 0.450" autoFocus /></div>
          <DialogFooter><Button variant="outline" onClick={() => setProductForWeight(null)}>Cancelar</Button><Button onClick={handleConfirmWeight}>Adicionar ao Carrinho</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Vendas;