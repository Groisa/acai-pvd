// src/pages/Caixa.tsx

import { useState, useEffect, useMemo } from "react";
import { ArrowLeft, DollarSign, TrendingUp, TrendingDown, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Database } from "@/lib/types";

// Tipos para os dados do banco
type Shift = Database['public']['Tables']['cash_register_shifts']['Row'];
type Withdrawal = Database['public']['Tables']['cash_register_withdrawals']['Row'];
type Sale = Database['public']['Tables']['service_orders']['Row'];
type Transaction = { time: string; type: string; value: number; positive: boolean; };


const Caixa = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeShift, setActiveShift] = useState<Shift | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  
  // Estados para os formulários
  const [openingBalanceInput, setOpeningBalanceInput] = useState("");
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [withdrawalReason, setWithdrawalReason] = useState("");
  const [isCloseAlertOpen, setIsCloseAlertOpen] = useState(false);

  useEffect(() => {
    const fetchCashRegisterStatus = async () => {
      setLoading(true);
      // 1. Encontrar o turno de caixa que está aberto
      const { data: shift, error: shiftError } = await supabase
        .from('cash_register_shifts')
        .select('*')
        .eq('status', 'OPEN')
        .single();

      if (shiftError || !shift) {
        setActiveShift(null);
        setLoading(false);
        return;
      }
      
      setActiveShift(shift);
      
      // 2. Se houver um turno aberto, buscar vendas e sangrias relacionadas a ele
      const [salesRes, withdrawalsRes] = await Promise.all([
        supabase.from('service_orders').select('*').gte('created_at', shift.opened_at),
        supabase.from('cash_register_withdrawals').select('*').eq('shift_id', shift.id)
      ]);

      if (salesRes.data) setSales(salesRes.data);
      if (withdrawalsRes.data) setWithdrawals(withdrawalsRes.data);

      setLoading(false);
    };

    fetchCashRegisterStatus();
  }, []);

  // --- CÁLCULOS DERIVADOS ---
  const salesTotal = useMemo(() => sales.reduce((sum, order) => sum + order.total_value, 0), [sales]);
  const withdrawalsTotal = useMemo(() => withdrawals.reduce((sum, w) => sum + w.amount, 0), [withdrawals]);
  const currentBalance = activeShift ? activeShift.opening_balance + salesTotal - withdrawalsTotal : 0;
  
  const history: Transaction[] = useMemo(() => {
    if (!activeShift) return [];
    
    const openingEntry: Transaction = {
      time: new Date(activeShift.opened_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      type: 'Abertura de Caixa',
      value: activeShift.opening_balance,
      positive: true,
    };

    const salesEntries: Transaction[] = sales.map(sale => ({
      time: new Date(sale.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      type: `Venda #${sale.id}`,
      value: sale.total_value,
      positive: true,
    }));
    
    const withdrawalEntries: Transaction[] = withdrawals.map(w => ({
      time: new Date(w.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      type: `Sangria - ${w.reason || 'Sem motivo'}`,
      value: w.amount,
      positive: false,
    }));

    return [openingEntry, ...salesEntries, ...withdrawalEntries].sort((a, b) => a.time.localeCompare(b.time));
  }, [activeShift, sales, withdrawals]);


  // --- FUNÇÕES DE AÇÃO ---
  const handleOpenShift = async () => {
    const balance = parseFloat(openingBalanceInput);
    if (isNaN(balance) || balance < 0) {
      alert("Por favor, insira um valor inicial válido.");
      return;
    }
    const { data, error } = await supabase
      .from('cash_register_shifts')
      .insert({ opening_balance: balance, status: 'OPEN' })
      .select()
      .single();

    if (error) {
      alert(`Erro ao abrir o caixa: ${error.message}`);
    } else if (data) {
      setActiveShift(data);
      setOpeningBalanceInput("");
      // Recarrega a página para buscar todos os dados associados
      window.location.reload();
    }
  };
  
  const handleRegisterWithdrawal = async () => {
    const amount = parseFloat(withdrawalAmount);
    if (!activeShift || isNaN(amount) || amount <= 0) {
      alert("Insira um valor de sangria válido.");
      return;
    }

    const { data, error } = await supabase
      .from('cash_register_withdrawals')
      .insert({ shift_id: activeShift.id, amount, reason: withdrawalReason })
      .select();
      
    if (error) {
      alert(`Erro ao registrar sangria: ${error.message}`);
    } else if (data) {
      setWithdrawals([...withdrawals, ...data]);
      setWithdrawalAmount("");
      setWithdrawalReason("");
    }
  };
  
  const handleCloseShift = async () => {
    if (!activeShift) return;
    
    const { error } = await supabase
      .from('cash_register_shifts')
      .update({
        closed_at: new Date().toISOString(),
        closing_balance: currentBalance,
        total_sales: salesTotal,
        total_withdrawals: withdrawalsTotal,
        status: 'CLOSED'
      })
      .eq('id', activeShift.id);
      
    if(error){
        alert(`Erro ao fechar o caixa: ${error.message}`);
    } else {
        alert('Caixa fechado com sucesso!');
        setActiveShift(null);
        setSales([]);
        setWithdrawals([]);
    }
    setIsCloseAlertOpen(false);
  };
  
  if (loading) {
    return <div className="flex h-screen items-center justify-center">Carregando status do caixa...</div>;
  }

  // Se o caixa estiver fechado, mostra a tela de abertura
  if (!activeShift) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Abrir Caixa</CardTitle>
            <CardDescription>Insira o valor inicial (suprimento) para começar o dia.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="opening-balance">Valor Inicial</Label>
              <Input
                id="opening-balance"
                type="number"
                step="0.01"
                placeholder="100.00"
                value={openingBalanceInput}
                onChange={(e) => setOpeningBalanceInput(e.target.value)}
              />
            </div>
            <Button className="w-full" onClick={handleOpenShift}>Abrir Caixa</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Se o caixa estiver aberto, mostra a tela principal de gestão
  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
        <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate("/")}><ArrowLeft className="h-5 w-5" /></Button>
              <div><h1 className="text-2xl font-bold">Gestão de Caixa</h1><p className="text-sm text-muted-foreground">Controle de entrada e saída</p></div>
            </div>
            <Button variant="destructive" onClick={() => setIsCloseAlertOpen(true)}>Fechar Caixa</Button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="shadow-lg"><CardContent className="pt-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Valor Inicial</p><p className="text-2xl font-bold">R$ {activeShift.opening_balance.toFixed(2)}</p></div><Calendar className="h-8 w-8 text-muted-foreground" /></div></CardContent></Card>
            <Card className="shadow-lg"><CardContent className="pt-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Vendas</p><p className="text-2xl font-bold text-success">R$ {salesTotal.toFixed(2)}</p></div><TrendingUp className="h-8 w-8 text-success" /></div></CardContent></Card>
            <Card className="shadow-lg"><CardContent className="pt-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Sangrias</p><p className="text-2xl font-bold text-destructive">R$ {withdrawalsTotal.toFixed(2)}</p></div><TrendingDown className="h-8 w-8 text-destructive" /></div></CardContent></Card>
            <Card className="shadow-lg bg-primary text-primary-foreground"><CardContent className="pt-6"><div className="flex items-center justify-between"><div><p className="text-sm text-primary-foreground/80">Valor Atual</p><p className="text-2xl font-bold">R$ {currentBalance.toFixed(2)}</p></div><DollarSign className="h-8 w-8" /></div></CardContent></Card>
          </div>
          <Card className="shadow-lg">
            <CardHeader><CardTitle>Registrar Sangria</CardTitle><CardDescription>Retire valores do caixa e registre o motivo</CardDescription></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="sangria-valor">Valor</Label><Input id="sangria-valor" type="number" step="0.01" placeholder="0.00" value={withdrawalAmount} onChange={(e) => setWithdrawalAmount(e.target.value)} className="h-12 text-lg" /></div>
                <div className="space-y-2"><Label htmlFor="sangria-motivo">Motivo</Label><Input id="sangria-motivo" placeholder="Ex: Troco, Despesas..." value={withdrawalReason} onChange={(e) => setWithdrawalReason(e.target.value)} className="h-12" /></div>
              </div>
              <Button className="mt-4" variant="outline" onClick={handleRegisterWithdrawal}>Registrar Sangria</Button>
            </CardContent>
          </Card>
          <Card className="shadow-lg">
            <CardHeader><CardTitle>Histórico do Dia</CardTitle><CardDescription>Todas as movimentações realizadas hoje</CardDescription></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {history.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex-1"><p className="font-semibold">{item.type}</p><p className="text-sm text-muted-foreground">{item.time}</p></div>
                    <div className={`font-bold text-lg ${item.positive ? 'text-success' : 'text-destructive'}`}>{item.positive ? '+' : '-'} R$ {item.value.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <AlertDialog open={isCloseAlertOpen} onOpenChange={setIsCloseAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Confirmar Fechamento de Caixa</AlertDialogTitle><AlertDialogDescription>Esta ação irá finalizar o turno atual. Você não poderá registrar novas vendas ou sangrias até abrir um novo caixa. O valor final esperado é de R$ {currentBalance.toFixed(2)}. Deseja continuar?</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={handleCloseShift} className="bg-red-500 hover:bg-red-600">Fechar Caixa</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Caixa;