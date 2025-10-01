import { ArrowLeft, DollarSign, TrendingUp, TrendingDown, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Caixa = () => {
  const navigate = useNavigate();

  const caixaStatus = {
    aberto: true,
    valorInicial: 100.00,
    vendas: 1450.00,
    sangrias: 200.00,
    valorAtual: 1350.00,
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
              <h1 className="text-2xl font-bold">Gestão de Caixa</h1>
              <p className="text-sm text-muted-foreground">Controle de entrada e saída</p>
            </div>
          </div>
          {caixaStatus.aberto ? (
            <Button variant="destructive">Fechar Caixa</Button>
          ) : (
            <Button className="shadow-glow">Abrir Caixa</Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {/* Status do Caixa */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Valor Inicial</p>
                  <p className="text-2xl font-bold">R$ {caixaStatus.valorInicial.toFixed(2)}</p>
                </div>
                <Calendar className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Vendas</p>
                  <p className="text-2xl font-bold text-success">R$ {caixaStatus.vendas.toFixed(2)}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-success" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Sangrias</p>
                  <p className="text-2xl font-bold text-destructive">R$ {caixaStatus.sangrias.toFixed(2)}</p>
                </div>
                <TrendingDown className="h-8 w-8 text-destructive" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg gradient-primary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-primary-foreground/80">Valor Atual</p>
                  <p className="text-2xl font-bold text-primary-foreground">
                    R$ {caixaStatus.valorAtual.toFixed(2)}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-primary-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sangria */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Registrar Sangria</CardTitle>
            <CardDescription>
              Retire valores do caixa e registre o motivo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sangria-valor">Valor</Label>
                <Input
                  id="sangria-valor"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="h-12 text-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sangria-motivo">Motivo</Label>
                <Input
                  id="sangria-motivo"
                  placeholder="Ex: Troco, Despesas, etc"
                  className="h-12"
                />
              </div>
            </div>
            <Button className="mt-4" variant="outline">
              Registrar Sangria
            </Button>
          </CardContent>
        </Card>

        {/* Histórico */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Histórico do Dia</CardTitle>
            <CardDescription>
              Todas as movimentações realizadas hoje
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { time: "09:00", type: "Abertura", value: 100.00, positive: true },
                { time: "14:35", type: "Venda #001", value: 28.00, positive: true },
                { time: "14:22", type: "Venda #002", value: 35.00, positive: true },
                { time: "15:00", type: "Sangria - Troco", value: 50.00, positive: false },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex-1">
                    <p className="font-semibold">{item.type}</p>
                    <p className="text-sm text-muted-foreground">{item.time}</p>
                  </div>
                  <div className={`font-bold text-lg ${
                    item.positive ? 'text-success' : 'text-destructive'
                  }`}>
                    {item.positive ? '+' : '-'} R$ {item.value.toFixed(2)}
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

export default Caixa;
