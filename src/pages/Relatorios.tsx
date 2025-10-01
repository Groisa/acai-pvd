import { ArrowLeft, TrendingUp, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const Relatorios = () => {
  const navigate = useNavigate();

  const topProducts = [
    { name: "Açaí 500ml", sales: 120, revenue: 2640.00 },
    { name: "Açaí 700ml", sales: 85, revenue: 2550.00 },
    { name: "Açaí 300ml", sales: 95, revenue: 1425.00 },
  ];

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
              <h1 className="text-2xl font-bold">Relatórios</h1>
              <p className="text-sm text-muted-foreground">Análise de vendas e desempenho</p>
            </div>
          </div>
          <Button variant="outline">
            <Download className="h-5 w-5 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {/* Período */}
        <Card className="shadow-lg">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Período Selecionado</p>
                <p className="text-2xl font-bold">Hoje</p>
              </div>
              <Button variant="outline">Alterar Período</Button>
            </div>
          </CardContent>
        </Card>

        {/* Vendas por Forma de Pagamento */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Vendas por Forma de Pagamento</CardTitle>
            <CardDescription>Distribuição de vendas no período</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { method: "PIX", value: 850.00, percent: 59 },
                { method: "Crédito", value: 400.00, percent: 27 },
                { method: "Débito", value: 150.00, percent: 10 },
                { method: "Dinheiro", value: 50.00, percent: 4 },
              ].map((item) => (
                <div key={item.method} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{item.method}</span>
                    <span className="text-muted-foreground">
                      R$ {item.value.toFixed(2)} ({item.percent}%)
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full gradient-primary transition-all"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Produtos Mais Vendidos */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Produtos Mais Vendidos
            </CardTitle>
            <CardDescription>Top 3 produtos do período</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topProducts.map((product, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {product.sales} vendas
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">
                      R$ {product.revenue.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Relatorios;
