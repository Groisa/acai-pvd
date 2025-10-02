// src/pages/Produtos.tsx

import { ArrowLeft, MoreHorizontal, Package, Pen, Plus, Save, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/lib/supabaseClient";

// --- TIPOS ---
type Category = { id: number; name: string; };
type Product = {
  id: number;
  name: string;
  sale_price: number;
  current_stock: number;
  category_id: number | null;
  sold_by_weight: boolean;
  categories: { name: string; } | null;
};


// ============================================================================
// COMPONENTE DO MODAL DE CATEGORIAS
// ============================================================================
const CategoriesDialog = ({ children, onUpdate }: { children: React.ReactNode; onUpdate: () => void; }) => {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('categories').select('id, name').order('name');
    if (data) setCategories(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open, fetchCategories]);

  const handleAdd = async () => {
    if (newCategoryName.trim() === "") return;
    const { error } = await supabase.from('categories').insert({ name: newCategoryName.trim() });
    if (error) {
      alert(`Erro: ${error.message}`);
    } else {
      setNewCategoryName("");
      await fetchCategories();
      onUpdate();
    }
  };

  const handleDelete = async (id: number) => {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) {
      alert(`Erro: ${error.message}. Verifique se a categoria não está sendo usada por algum produto.`);
    } else {
      await fetchCategories();
      onUpdate();
    }
  };
  
  const handleUpdate = async (id: number) => {
    if (editingName.trim() === "") return;
    const { error } = await supabase.from('categories').update({ name: editingName.trim() }).eq('id', id);
    if (error) {
        alert(`Erro: ${error.message}`);
    } else {
        setEditingCategoryId(null);
        await fetchCategories();
        onUpdate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Gerenciar Categorias</DialogTitle></DialogHeader>
        <div className="py-4 space-y-4">
          <div className="flex gap-2">
            <Input placeholder="Nome da nova categoria..." value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} />
            <Button onClick={handleAdd}><Plus className="h-4 w-4 mr-2" /> Adicionar</Button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
            {loading ? <p>Carregando...</p> : categories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between p-2 rounded-md hover:bg-muted">
                {editingCategoryId === cat.id ? ( <Input value={editingName} onChange={e => setEditingName(e.target.value)} className="h-8"/> ) : ( <span>{cat.name}</span> )}
                <div className="flex items-center gap-1">
                  {editingCategoryId === cat.id ? (
                    <>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleUpdate(cat.id)}><Save className="h-4 w-4 text-green-500"/></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingCategoryId(null)}><X className="h-4 w-4"/></Button>
                    </>
                  ) : ( <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingCategoryId(cat.id); setEditingName(cat.name); }}><Pen className="h-4 w-4"/></Button> )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><Trash2 className="h-4 w-4 text-red-500"/></Button></AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader><AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle><AlertDialogDescription>Deseja realmente excluir a categoria "{cat.name}"?</AlertDialogDescription></AlertDialogHeader>
                      <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => handleDelete(cat.id)} className="bg-red-500 hover:bg-red-600">Excluir</AlertDialogAction></AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};


// ============================================================================
// COMPONENTE DO MODAL DE ADIÇÃO DE PRODUTO
// ============================================================================
const AddProductDialog = ({ onProductAdded }: { onProductAdded: () => void }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [soldByWeight, setSoldByWeight] = useState(false);

  useEffect(() => {
    if (open) {
      const fetchCategories = async () => {
        const { data } = await supabase.from("categories").select("id, name");
        if (data) setCategories(data);
      };
      fetchCategories();
    }
  }, [open]);

  const resetForm = () => { setName(''); setPrice(''); setStock(''); setCategoryId(null); setSoldByWeight(false); };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name || !price || !stock || !categoryId) { alert("Por favor, preencha todos os campos."); return; }
    setLoading(true);
    const { error } = await supabase.from("inventory_items").insert({
      name, sale_price: parseFloat(price), current_stock: parseInt(stock, 10),
      category_id: parseInt(categoryId, 10), sold_by_weight: soldByWeight,
    });
    setLoading(false);
    if (error) { alert(`Erro: ${error.message}`); } 
    else { alert("Produto adicionado!"); resetForm(); onProductAdded(); setOpen(false); }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="shadow-glow"><Plus className="h-5 w-5 mr-2" /> Novo Produto</Button></DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader><DialogTitle>Adicionar Novo Produto</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="name" className="text-right">Nome</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" required /></div>
            <div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="category" className="text-right">Categoria</Label><Select onValueChange={setCategoryId} value={categoryId || undefined}><SelectTrigger className="col-span-3"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{categories.map((cat) => (<SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>))}</SelectContent></Select></div>
            <div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="soldByWeight" className="text-right">Vendido por Peso?</Label><Switch id="soldByWeight" checked={soldByWeight} onCheckedChange={setSoldByWeight} className="col-span-3"/></div>
            <div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="price" className="text-right">{soldByWeight ? 'Preço por KG' : 'Preço Unitário'}</Label><Input id="price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="col-span-3" required /></div>
            <div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="stock" className="text-right">{soldByWeight ? 'Estoque (kg)' : 'Estoque (un)'}</Label><Input id="stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="col-span-3" required /></div>
          </div>
          <DialogFooter><Button type="submit" disabled={loading}>{loading ? "Salvando..." : "Salvar Produto"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================================
// COMPONENTE DO MODAL DE EDIÇÃO DE PRODUTO
// ============================================================================
const EditProductDialog = ({ product, open, onOpenChange, onProductUpdated }: { product: Product | null; open: boolean; onOpenChange: (open: boolean) => void; onProductUpdated: () => void; }) => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [soldByWeight, setSoldByWeight] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase.from("categories").select("id, name");
      if (data) setCategories(data);
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (product) {
      setName(product.name); setPrice(String(product.sale_price)); setStock(String(product.current_stock));
      setCategoryId(product.category_id ? String(product.category_id) : null); setSoldByWeight(product.sold_by_weight);
    }
  }, [product]);

  const handleUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!product || !name || !price || !stock || !categoryId) return;
    setLoading(true);
    const { error } = await supabase.from("inventory_items").update({
      name, sale_price: parseFloat(price), current_stock: parseInt(stock, 10),
      category_id: parseInt(categoryId, 10), sold_by_weight: soldByWeight,
      last_update: new Date().toISOString(),
    }).eq('id', product.id);
    setLoading(false);
    if (error) { alert(`Erro: ${error.message}`); } 
    else { alert("Produto atualizado!"); onProductUpdated(); onOpenChange(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader><DialogTitle>Editar Produto</DialogTitle></DialogHeader>
        <form onSubmit={handleUpdate}>
           <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="name-edit" className="text-right">Nome</Label><Input id="name-edit" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" required /></div>
            <div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="category-edit" className="text-right">Categoria</Label><Select onValueChange={setCategoryId} value={categoryId || undefined}><SelectTrigger className="col-span-3"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{categories.map((cat) => (<SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>))}</SelectContent></Select></div>
            <div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="soldByWeight-edit" className="text-right">Vendido por Peso?</Label><Switch id="soldByWeight-edit" checked={soldByWeight} onCheckedChange={setSoldByWeight} className="col-span-3"/></div>
            <div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="price-edit" className="text-right">{soldByWeight ? 'Preço por KG' : 'Preço Unitário'}</Label><Input id="price-edit" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="col-span-3" required /></div>
            <div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="stock-edit" className="text-right">{soldByWeight ? 'Estoque (kg)' : 'Estoque (un)'}</Label><Input id="stock-edit" type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="col-span-3" required /></div>
          </div>
          <DialogFooter><Button type="submit" disabled={loading}>{loading ? "Salvando..." : "Salvar Alterações"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};


// ============================================================================
// COMPONENTE PRINCIPAL DA PÁGINA
// ============================================================================
const Produtos = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from("inventory_items").select(`id, name, sale_price, current_stock, category_id, sold_by_weight, categories ( name )`).order('name', { ascending: true });
    if (error) { console.error("Erro:", error); } 
    else { setProducts(data as Product[]); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    const { error } = await supabase.from('inventory_items').delete().eq('id', productToDelete.id);
    if (error) { alert(`Erro: ${error.message}`); } 
    else { alert('Produto deletado!'); fetchProducts(); }
    setProductToDelete(null);
  };
  
  const totalCategories = new Set(products.map(p => p.categories?.name).filter(Boolean)).size;
  const lowStockItems = products.filter(p => p.current_stock < 10).length;

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
        <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3"><Button variant="ghost" size="icon" onClick={() => navigate("/")}><ArrowLeft className="h-5 w-5" /></Button><div><h1 className="text-2xl font-bold">Produtos</h1><p className="text-sm text-muted-foreground">Gerencie seu catálogo completo</p></div></div>
            <AddProductDialog onProductAdded={fetchProducts} />
          </div>
        </div>
        <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card><CardContent className="pt-6 text-center"><Package className="h-8 w-8 mx-auto text-primary mb-2" /><p className="text-3xl font-bold">{products.length}</p><p className="text-sm text-muted-foreground">Produtos Ativos</p></CardContent></Card>
            <CategoriesDialog onUpdate={fetchProducts}>
              <Card className="cursor-pointer hover:border-primary transition-colors">
                <CardContent className="pt-6 text-center"><Package className="h-8 w-8 mx-auto text-accent mb-2" /><p className="text-3xl font-bold">{totalCategories}</p><p className="text-sm text-muted-foreground">Categorias</p></CardContent>
              </Card>
            </CategoriesDialog>
            <Card><CardContent className="pt-6 text-center"><Package className="h-8 w-8 mx-auto text-destructive mb-2" /><p className="text-3xl font-bold">{lowStockItems}</p><p className="text-sm text-muted-foreground">Estoque Baixo</p></CardContent></Card>
          </div>
          <Card className="shadow-lg">
            <CardHeader><CardTitle>Lista de Produtos</CardTitle><CardDescription>Todos os produtos cadastrados no sistema</CardDescription></CardHeader>
            <CardContent>
              {loading ? (<p>Carregando...</p>) : (
                <div className="space-y-2">
                  {products.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted">
                      <div className="flex-1"><p className="font-semibold">{product.name} {product.sold_by_weight && <Badge variant="outline">KG</Badge>}</p><p className="text-sm text-muted-foreground">{product.categories?.name || 'Sem Categoria'}</p></div>
                      <div className="flex items-center gap-6">
                        <div className="text-right"><p className="font-bold text-primary">R$ {product.sale_price.toFixed(2)}</p><p className="text-sm text-muted-foreground">Estoque: {product.current_stock}</p></div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => { setProductToEdit(product); setIsEditDialogOpen(true); }}><Pen className="mr-2 h-4 w-4" /> Editar</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-500" onClick={() => setProductToDelete(product)}><Trash2 className="mr-2 h-4 w-4" /> Deletar</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <EditProductDialog product={productToEdit} open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen} onProductUpdated={fetchProducts} />
      <AlertDialog open={!!productToDelete} onOpenChange={() => setProductToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Você tem certeza?</AlertDialogTitle><AlertDialogDescription>Essa ação não pode ser desfeita. Isso irá deletar permanentemente o produto "{productToDelete?.name}".</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={handleDeleteConfirm} className="bg-red-500 hover:bg-red-600">Deletar</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
export default Produtos;