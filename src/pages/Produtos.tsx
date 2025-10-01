import { ArrowLeft, Plus, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const Produtos = () => {
  const navigate = useNavigate();

  const products = [
    { name: "Açaí 300ml", category: "Açaí", price: 15.00, stock: 50 },
    { name: "Açaí 500ml", category: "Açaí", price: 22.00, stock: 50 },
    { name: "Açaí 700ml", category: "Açaí", price: 30.00, stock: 50 },
    { name: "Nutella", category: "Adicional", price: 5.00, stock: 20 },
    { name: "Leite em Pó", category: "Adicional", price: 3.00, stock: 30 },
    { name: "Banana", category: "Fruta", price: 0.00, stock: 100 },
    { name: "Morango", category: "Fruta", price: 0.00, stock: 80 },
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
              <h1 className="text-2xl font-bold">Produtos</h1>
              <p className="text-sm text-muted-foreground">Gerencie seu catálogo</p>
            </div>
          </div>
          <Button className="shadow-glow">
            <Plus className="h-5 w-5 mr-2" />
            Novo Produto
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Package className="h-8 w-8 mx-auto text-primary mb-2" />
                <p className="text-3xl font-bold">{products.length}</p>
                <p className="text-sm text-muted-foreground">Produtos Ativos</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Package className="h-8 w-8 mx-auto text-accent mb-2" />
                <p className="text-3xl font-bold">3</p>
                <p className="text-sm text-muted-foreground">Categorias</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Package className="h-8 w-8 mx-auto text-success mb-2" />
                <p className="text-3xl font-bold">0</p>
                <p className="text-sm text-muted-foreground">Estoque Baixo</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Products List */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Lista de Produtos</CardTitle>
            <CardDescription>
              Todos os produtos cadastrados no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {products.map((product, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.category}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="font-bold text-primary">
                        R$ {product.price.toFixed(2)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Estoque: {product.stock}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      Editar
                    </Button>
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

export default Produtos;
