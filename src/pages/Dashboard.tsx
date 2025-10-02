import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { ShoppingCart, Package, DollarSign, TrendingUp, BarChart3, Users, MoreHorizontal, Pen, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Database } from "@/lib/types";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Sale = Database['public']['Tables']['service_orders']['Row'];
type SaleItem = { name: string; quantity: number; unitPrice: number; totalPrice: number; weight: number | null; [key: string]: any; };

const OrderDetailsModal = ({ sale, open, onOpenChange }: {
    sale: Sale | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) => {
    if (!sale) return null;
    const items = (sale.items as unknown as SaleItem[]) || [];
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Detalhes do Pedido #{sale.id}</DialogTitle>
                    <DialogDescription>
                        Realizado em {new Date(sale.created_at).toLocaleString('pt-BR')} via {sale.payment_method}
                    </DialogDescription>
                </DialogHeader>
                <div className="py-2">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Produto</TableHead>
                                <TableHead className="text-center">Qtd/Peso</TableHead>
                                <TableHead className="text-right">Subtotal</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{item.name}</TableCell>
                                    <TableCell className="text-center">
                                        {item.weight ? `${item.weight.toFixed(3)} kg` : item.quantity}
                                    </TableCell>
                                    <TableCell className="text-right">R$ {item.totalPrice.toFixed(2)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TableCell colSpan={2} className="text-right font-bold text-lg">Total</TableCell>
                                <TableCell className="text-right font-bold text-lg text-primary">R$ {sale.total_value.toFixed(2)}</TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Fechar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

const OrdersModal = ({ open, onOpenChange, sales, onOrdersUpdate }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sales: Sale[];
  onOrdersUpdate: () => void;
}) => {
  const [orderToDelete, setOrderToDelete] = useState<Sale | null>(null);
  const [orderToEdit, setOrderToEdit] = useState<Sale | null>(null);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [newPrice, setNewPrice] = useState("");

  const handleDelete = async () => {
    if (!orderToDelete || !orderToDelete.items) return;
    await supabase.rpc('increment_stock_from_sale', { sale_items: orderToDelete.items });
    const { error } = await supabase.from('service_orders').delete().eq('id', orderToDelete.id);
    if (error) {
      alert(`Erro ao deletar venda: ${error.message}`);
    } else {
      alert('Venda deletada e estoque devolvido com sucesso!');
      onOrdersUpdate();
    }
    setOrderToDelete(null);
  };
  
  const handleUpdate = async () => {
    const price = parseFloat(newPrice);
    if (!orderToEdit || isNaN(price) || price < 0) {
        alert("Valor inválido.");
        return;
    }
    const { error } = await supabase.from('service_orders').update({ total_value: price }).eq('id', orderToEdit.id);
    if (error) {
      alert(`Erro ao atualizar valor: ${error.message}`);
    } else {
      alert("Valor da venda atualizado com sucesso!");
      onOrdersUpdate();
    }
    setOrderToEdit(null);
    setNewPrice("");
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>Pedidos Realizados Hoje ({sales.length})</DialogTitle></DialogHeader>
          <ScrollArea className="h-[60vh]">
            <div className="space-y-3 pr-4">
              {sales.map(sale => (
                <div key={sale.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted/80 cursor-pointer transition-colors" onClick={() => setSelectedSale(sale)}>
                  <div className="flex-1">
                    <p className="font-bold">Pedido #{sale.id}</p>
                    <p className="text-sm text-muted-foreground">{new Date(sale.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                    <p className="text-xs text-muted-foreground mt-1">{(sale.items as unknown as SaleItem[])?.map(item => `${item.quantity}x ${item.name}`).join(', ')}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-lg text-primary">R$ {sale.total_value.toFixed(2)}</span>
                    <DropdownMenu>
                      
                       <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                         <Button variant="ghost" size="icon"><MoreHorizontal /></Button>
                       </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => { setOrderToEdit(sale); setNewPrice(String(sale.total_value)); }}>
                            <Pen className="mr-2 h-4 w-4"/> Editar Valor
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-500" onClick={() => setOrderToDelete(sale)}>
                            <Trash2 className="mr-2 h-4 w-4"/> Deletar Venda
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
      
      <OrderDetailsModal sale={selectedSale} open={!!selectedSale} onOpenChange={() => setSelectedSale(null)} />

      <AlertDialog open={!!orderToDelete} onOpenChange={() => setOrderToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle><AlertDialogDescription>Deseja realmente excluir o pedido #{orderToDelete?.id}? O estoque dos itens vendidos será devolvido. Esta ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">Excluir</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!orderToEdit} onOpenChange={() => setOrderToEdit(null)}>
          <DialogContent>
              <DialogHeader><DialogTitle>Editar Valor do Pedido #{orderToEdit?.id}</DialogTitle></DialogHeader>
              <div className="py-4"><Label htmlFor="new-price">Novo Valor Total (R$)</Label><Input id="new-price" type="number" step="0.01" value={newPrice} onChange={e => setNewPrice(e.target.value)} /></div>
              <DialogFooter><Button variant="outline" onClick={() => setOrderToEdit(null)}>Cancelar</Button><Button onClick={handleUpdate}>Salvar Alteração</Button></DialogFooter>
          </DialogContent>
      </Dialog>
    </>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [todaySales, setTodaySales] = useState<Sale[]>([]);
  const [productCount, setProductCount] = useState(0);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);

  const fetchDashboardData = async () => {
    const todayStart = new Date(new Date().setHours(0, 0, 0, 0)).toISOString();
    const todayEnd = new Date(new Date().setHours(23, 59, 59, 999)).toISOString();
    const [productsRes, salesRes] = await Promise.all([
      supabase.from("inventory_items").select('*', { count: 'exact', head: true }),
      supabase.from("service_orders").select('*').gte('created_at', todayStart).lte('created_at', todayEnd).order('created_at', { ascending: false })
    ]);
    if (productsRes.count !== null) setProductCount(productsRes.count);
    if (salesRes.data) setTodaySales(salesRes.data);
    setLoading(false);
  };
  
  useEffect(() => {
    setLoading(true);
    fetchDashboardData();
  }, []);

  const stats = useMemo(() => {
    const totalSalesValue = todaySales.reduce((sum, sale) => sum + sale.total_value, 0);
    const orderCount = todaySales.length;
    const avgTicket = orderCount > 0 ? totalSalesValue / orderCount : 0;
    return [
      { title: "Vendas Hoje", value: `R$ ${totalSalesValue.toFixed(2).replace('.', ',')}`, icon: DollarSign, trend: "+12%" },
      { title: "Pedidos", value: orderCount.toString(), icon: ShoppingCart, trend: "+8%" },
      { title: "Ticket Médio", value: `R$ ${avgTicket.toFixed(2).replace('.', ',')}`, icon: TrendingUp, trend: "+5%" },
      { title: "Produtos Ativos", value: productCount.toString(), icon: Package, trend: "" },
    ];
  }, [todaySales, productCount]);

  const recentSales = useMemo(() => {
    return todaySales.slice(0, 3).map(sale => {
      const items = (sale.items as unknown as SaleItem[]) || [];
      const firstItem = items[0]?.name || 'Venda';
      const additions = items.length > 1 ? ` + ${items.length - 1} ${items.length - 1 === 1 ? 'item' : 'itens'}` : '';
      return {
        id: sale.id,
        time: new Date(sale.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        item: `${firstItem}${additions}`,
        value: `R$ ${sale.total_value.toFixed(2).replace('.', ',')}`
      };
    });
  }, [todaySales]);

  const quickActions = [
    { label: "Nova Venda", icon: ShoppingCart, onClick: () => navigate("/vendas"), variant: "default" as const },
    { label: "Produtos", icon: Package, onClick: () => navigate("/produtos"), variant: "outline" as const },
    { label: "Caixa", icon: DollarSign, onClick: () => navigate("/caixa"), variant: "outline" as const },
    { label: "Relatórios", icon: BarChart3, onClick: () => navigate("/relatorios"), variant: "outline" as const },
  ];

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Carregando Dashboard...</div>
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Açaí PDV</h1>
            <p className="text-muted-foreground text-lg">Sistema de Gestão para sua Açaiteria</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <Button key={action.label} onClick={action.onClick} variant={action.variant} size="lg" className="h-24 flex-col gap-2 shadow-glow hover:scale-105 transition-transform">
                <action.icon className="h-8 w-8" />
                <span className="font-semibold">{action.label}</span>
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <Card 
                key={stat.title} 
                className={`shadow-lg hover:shadow-glow transition-shadow ${stat.title === 'Pedidos' ? 'cursor-pointer' : ''}`}
                onClick={stat.title === 'Pedidos' ? () => setIsOrdersModalOpen(true) : undefined}
              >
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                  <stat.icon className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stat.value}</div>
                  {stat.trend && (<p className="text-xs text-green-500 mt-1 font-medium">{stat.trend} vs ontem</p>)}
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" />Atividade Recente</CardTitle>
              <CardDescription>Últimas vendas realizadas hoje</CardDescription>
            </CardHeader>
            <CardContent>
              {recentSales.length > 0 ? (
                <div className="space-y-3">
                  {recentSales.map((sale) => (
                    <div key={sale.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex-1"><p className="font-medium">{sale.item}</p><p className="text-sm text-muted-foreground">{sale.time}</p></div>
                      <div className="font-bold text-primary">{sale.value}</div>
                    </div>
                  ))}
                </div>
              ) : (<p className="text-center text-muted-foreground py-4">Nenhuma venda registrada hoje.</p>)}
            </CardContent>
          </Card>
        </div>
      </div>
      
      <OrdersModal
        open={isOrdersModalOpen}
        onOpenChange={setIsOrdersModalOpen}
        sales={todaySales}
        onOrdersUpdate={fetchDashboardData}
      />
    </>
  );
};

export default Dashboard;