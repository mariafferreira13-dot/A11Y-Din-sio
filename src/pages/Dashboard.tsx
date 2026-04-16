import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useToast } from '@/hooks/use-toast';

const COLORS = ['#2563EB', '#EAB308', '#10B981', '#EC4899'];

interface Demand {
  id: string; tipo: string; descricao: string; local: string;
  prioridade: string; status: string; setor_responsavel: string;
  created_at: string; user_id: string;
}

interface Profile {
  id: string; nome: string; badge_id: string; comunicacao_preferida: string[];
}

export default function Dashboard() {
  const { toast } = useToast();
  const [demands, setDemands] = useState<Demand[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeTab, setActiveTab] = useState('geral');

  const loadData = async () => {
    const { data: demandsData } = await supabase.from('demands').select('*').order('created_at', { ascending: false });
    const { data: profilesData } = await supabase.from('profiles').select('*');
    if (demandsData) setDemands(demandsData);
    if (profilesData) setProfiles(profilesData);
  };

  useEffect(() => { loadData(); }, []);

  const totalFuncionarios = profiles.length;
  const demandasAbertas = demands.filter(d => d.status === 'recebido' || d.status === 'em_analise').length;
  const demandasResolvidas = demands.filter(d => d.status === 'resolvido').length;

  const tipoCount = ['infraestrutura', 'comunicacao', 'tecnologia', 'outros'].map(t => ({
    name: t.charAt(0).toUpperCase() + t.slice(1),
    value: demands.filter(d => d.tipo === t).length,
  }));

  const statusCount = ['recebido', 'em_analise', 'resolvido'].map(s => ({
    name: s === 'em_analise' ? 'Em análise' : s.charAt(0).toUpperCase() + s.slice(1),
    value: demands.filter(d => d.status === s).length,
  }));

  const comunicacaoCount = [
    'Libras', 'Escrita', 'Verbal', 'Leitura labial'
  ].map(c => ({
    name: c,
    value: profiles.filter(p => p.comunicacao_preferida && p.comunicacao_preferida.includes(c)).length,
  })).filter(c => c.value > 0);

  const demandasPorSetor = ['RH', 'Manutenção', 'TI', 'Outros'].map(s => ({
    name: s,
    value: demands.filter(d => d.setor_responsavel === s).length,
  }));

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Dashboard de Dados</h1>

      <p className="text-sm text-muted-foreground italic">
        LGPD: Todos os dados exibidos são anonimizados e agregados
      </p>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="geral">Visão Geral</TabsTrigger>
          <TabsTrigger value="demandas">Demandas de Acessibilidade</TabsTrigger>
          <TabsTrigger value="interacoes">Análise de Interações</TabsTrigger>
          <TabsTrigger value="relatorios">Relatórios Personalizados</TabsTrigger>
        </TabsList>

        {/* Aba 1: Visão Geral */}
        <TabsContent value="geral" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Total de Funcionários com Perfil Ativo</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-foreground">{totalFuncionarios}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Demandas Abertas</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-primary">{demandasAbertas}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Demandas Resolvidas</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-accent">{demandasResolvidas}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Distribuição por Tipo de Preferência de Comunicação</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={comunicacaoCount}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={12} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Mapa de Solicitações por Setor</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={demandasPorSetor} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                      {demandasPorSetor.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Aba 2: Demandas de Acessibilidade */}
        <TabsContent value="demandas" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Solicitações Abertas</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-primary">{demandasAbertas}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Solicitações Resolvidas</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-accent">{demandasResolvidas}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Total de Solicitações</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-foreground">{demands.length}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Demandas por Tipo</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={tipoCount}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={12} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Demandas por Status</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={statusCount} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                      {statusCount.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base">Áreas com Maior Volume de Solicitações</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {demandasPorSetor.filter(s => s.value > 0).sort((a, b) => b.value - a.value).map((setor, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                    <span className="font-medium">{setor.name}</span>
                    <Badge variant="outline">{setor.value} solicitações</Badge>
                  </div>
                ))}
                {demandasPorSetor.filter(s => s.value > 0).length === 0 && (
                  <p className="text-center text-muted-foreground py-4">Nenhuma solicitação registrada</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba 3: Análise de Interações */}
        <TabsContent value="interacoes" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Frequência de Uso da Ferramenta</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-foreground">{totalFuncionarios}</p>
                <p className="text-sm text-muted-foreground">Perfis ativos</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Perfis Visualizados</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-primary">--</p>
                <p className="text-sm text-muted-foreground">Em desenvolvimento</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">NPS de Interação</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-accent">--</p>
                <p className="text-sm text-muted-foreground">Em desenvolvimento</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base">Tendências de Comportamento</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-muted/30 rounded">
                  <p className="font-medium">Preferência de Comunicação Mais Comum</p>
                  <p className="text-foreground">{comunicacaoCount.length > 0 ? comunicacaoCount[0].name : 'Nenhum dado'}</p>
                </div>
                <div className="p-4 bg-muted/30 rounded">
                  <p className="font-medium">Tipo de Demanda Mais Comum</p>
                  <p className="text-foreground">{tipoCount.filter(t => t.value > 0).length > 0 ? tipoCount.sort((a, b) => b.value - a.value)[0].name : 'Nenhum dado'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba 4: Relatórios Personalizados */}
        <TabsContent value="relatorios" className="space-y-6 mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Exportação de Dados</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">Exporte os dados do dashboard para análise externa.</p>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => toast({ title: 'Em desenvolvimento', description: 'Exportação PDF em breve' })}>
                  Exportar para PDF
                </Button>
                <Button variant="outline" onClick={() => toast({ title: 'Em desenvolvimento', description: 'Exportação Excel em breve' })}>
                  Exportar para Excel
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Agendamento de Relatórios Automáticos</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">Configure relatórios periódicos automáticos.</p>
              <Button variant="outline" onClick={() => toast({ title: 'Em desenvolvimento', description: 'Agendamento em breve' })}>
                Configurar Agendamento
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
