import { useNavigate } from "react-router-dom";
import { ShoppingCart, Package, DollarSign, TrendingUp, BarChart3, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const Dashboard = () => {
  const navigate = useNavigate();

  const stats = [
    { title: "Vendas Hoje", value: "R$ 1.450,00", icon: DollarSign, trend: "+12%" },
    { title: "Pedidos", value: "45", icon: ShoppingCart, trend: "+8%" },
    { title: "Ticket Médio", value: "R$ 32,22", icon: TrendingUp, trend: "+5%" },
    { title: "Produtos Ativos", value: "28", icon: Package, trend: "" },
  ];

  const quickActions = [
    { label: "Nova Venda", icon: ShoppingCart, onClick: () => navigate("/vendas"), variant: "default" as const },
    { label: "Produtos", icon: Package, onClick: () => navigate("/produtos"), variant: "outline" as const },
    { label: "Caixa", icon: DollarSign, onClick: () => navigate("/caixa"), variant: "outline" as const },
    { label: "Relatórios", icon: BarChart3, onClick: () => navigate("/relatorios"), variant: "outline" as const },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Açaí PDV
          </h1>
          <p className="text-muted-foreground text-lg">
            Sistema de Gestão para sua Açaiteria
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Button
              key={action.label}
              onClick={action.onClick}
              variant={action.variant}
              size="lg"
              className="h-24 flex-col gap-2 shadow-glow hover:scale-105 transition-transform"
            >
              <action.icon className="h-8 w-8" />
              <span className="font-semibold">{action.label}</span>
            </Button>
          ))}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <Card key={stat.title} className="shadow-lg hover:shadow-glow transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
                {stat.trend && (
                  <p className="text-xs text-success mt-1 font-medium">
                    {stat.trend} vs ontem
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Activity */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Atividade Recente
            </CardTitle>
            <CardDescription>
              Últimas vendas realizadas hoje
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { time: "14:35", item: "Açaí 500ml + Morango + Leite Ninho", value: "R$ 28,00" },
                { time: "14:22", item: "Açaí 700ml + Nutella + Paçoca", value: "R$ 35,00" },
                { time: "14:10", item: "Açaí 300ml + Banana", value: "R$ 18,00" },
              ].map((sale, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex-1">
                    <p className="font-medium">{sale.item}</p>
                    <p className="text-sm text-muted-foreground">{sale.time}</p>
                  </div>
                  <div className="font-bold text-primary">{sale.value}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
