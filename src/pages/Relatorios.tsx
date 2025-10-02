// src/pages/Relatorios.tsx

import { useState, useEffect } from "react";
import { ArrowLeft, TrendingUp, Download, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

// --- TIPOS ---
type PaymentMethodReport = {
  payment_method: string;
  sales_count: number;
  total_revenue: number;
};
type TopProductReport = {
  name: string;
  total_quantity_sold: number;
  total_revenue: number;
};
type ReportData = {
  paymentMethods: PaymentMethodReport[] | null;
  topProducts: TopProductReport[] | null;
};

const Relatorios = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(new Date().setHours(0, 0, 0, 0)),
    to: new Date(new Date().setHours(23, 59, 59, 999)),
  });

  useEffect(() => {
    const fetchReport = async () => {
      if (!dateRange?.from || !dateRange?.to) return;
      setLoading(true);
      const { data, error } = await supabase.rpc('get_sales_report', {
        start_date: dateRange.from.toISOString(),
        end_date: dateRange.to.toISOString(),
      });
      if (error) {
        console.error("Erro ao buscar relatório:", error);
        setReportData(null);
      } else {
        setReportData(data as any);
      }
      setLoading(false);
    };
    fetchReport();
  }, [dateRange]);
  
  const totalRevenue = reportData?.paymentMethods?.reduce((sum, method) => sum + method.total_revenue, 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}><ArrowLeft className="h-5 w-5" /></Button>
            <div><h1 className="text-2xl font-bold">Relatórios</h1><p className="text-sm text-muted-foreground">Análise de vendas e desempenho</p></div>
          </div>
          <Button variant="outline" disabled><Download className="h-5 w-5 mr-2" /> Exportar (Em breve)</Button>
        </div>
      </div>
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        <Card className="shadow-lg">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Período Selecionado</p>
                <p className="text-2xl font-bold">
                  {dateRange?.from ? (dateRange.to ? `${format(dateRange.from, "dd/MM/yy", { locale: ptBR })} - ${format(dateRange.to, "dd/MM/yy", { locale: ptBR })}` : format(dateRange.from, "dd/MM/yy", { locale: ptBR })) : <span>Selecione um período</span>}
                </p>
              </div>
              <Popover>
                <PopoverTrigger asChild><Button variant="outline"><Calendar className="mr-2 h-4 w-4" />Alterar Período</Button></PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <CalendarComponent mode="range" selected={dateRange} onSelect={setDateRange} initialFocus locale={ptBR}/>
                </PopoverContent>
              </Popover>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader><CardTitle>Vendas por Forma de Pagamento</CardTitle><CardDescription>Distribuição de vendas no período</CardDescription></CardHeader>
          <CardContent>
            {loading ? <p>Gerando relatório...</p> : (
              <div className="space-y-4">
                {reportData?.paymentMethods?.map((item) => (
                  <div key={item.payment_method} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{item.payment_method}</span>
                      <span className="text-muted-foreground">R$ {item.total_revenue.toFixed(2)} ({(item.total_revenue / totalRevenue * 100).toFixed(0)}%)</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary transition-all" style={{ width: `${(item.total_revenue / totalRevenue * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Produtos Mais Vendidos</CardTitle><CardDescription>Ranking de produtos por faturamento no período</CardDescription></CardHeader>
          <CardContent>
            {loading ? <p>Gerando relatório...</p> : (
              <div className="space-y-3">
                {reportData?.topProducts?.map((product, idx) => (
                  <div key={product.name} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">{idx + 1}</div>
                      <div>
                        <p className="font-semibold">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.total_quantity_sold} vendas</p>
                      </div>
                    </div>
                    <div className="text-right"><p className="font-bold text-primary">R$ {product.total_revenue.toFixed(2)}</p></div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
export default Relatorios;