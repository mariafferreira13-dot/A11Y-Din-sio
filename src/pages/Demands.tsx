import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { routeDemand } from '@/lib/supabase-helpers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, Send, ThumbsUp, ThumbsDown, ArrowLeft, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Demand {
  id: string; tipo: string; descricao: string; local: string;
  prioridade: string; status: string; setor_responsavel: string;
  avaliacao_satisfeito: boolean | null; avaliacao_comentario: string | null;
  created_at: string; user_id: string;
}

export default function Demands() {
  const { user, role } = useAuth();
  const { toast } = useToast();
  const [demands, setDemands] = useState<Demand[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [viewingDemand, setViewingDemand] = useState<Demand | null>(null);
  const [form, setForm] = useState({ tipo: '', descricao: '', local: '', prioridade: 'media' });
  const [saving, setSaving] = useState(false);
  const [feedbackId, setFeedbackId] = useState<string | null>(null);
  const [feedbackSatisfeito, setFeedbackSatisfeito] = useState<boolean | null>(null);
  const [feedbackComentario, setFeedbackComentario] = useState('');

  const isRH = role === 'rh';
  const isGestor = role === 'gestor';

  const loadDemands = async () => {
    if (!user) return;
    let query = supabase.from('demands').select('*');
    if (isRH) {
      // RH vê todas as demandas
    } else if (isGestor) {
      // Gestor vê apenas demandas direcionadas a ele (Manutenção)
      query = query.eq('setor_responsavel', 'Manutenção');
    } else {
      // Colega vê apenas as suas demandas
      query = query.eq('user_id', user.id);
    }
    const { data } = await query.order('created_at', { ascending: false });
    if (data) setDemands(data);
  };

  useEffect(() => { loadDemands(); }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const setor = routeDemand(form.tipo);
    const { error } = await supabase.from('demands').insert({
      user_id: user.id, ...form, setor_responsavel: setor
    });
    setSaving(false);
    if (error) toast({ title: 'Erro', description: error.message, variant: 'destructive' });
    else {
      toast({ title: 'Demanda enviada!', description: `Encaminhada para: ${setor}` });
      setForm({ tipo: '', descricao: '', local: '', prioridade: 'media' });
      setShowForm(false);
      loadDemands();
    }
  };

  const submitFeedback = async () => {
    if (!feedbackId) return;
    await supabase.from('demands').update({
      avaliacao_satisfeito: feedbackSatisfeito,
      avaliacao_comentario: feedbackComentario || null,
    }).eq('id', feedbackId);
    toast({ title: 'Obrigado pelo feedback!' });
    setFeedbackId(null);
    setFeedbackSatisfeito(null);
    setFeedbackComentario('');
    loadDemands();
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('demands').update({ status }).eq('id', id);
    if (viewingDemand && viewingDemand.id === id) {
      setViewingDemand({...viewingDemand, status});
    }
    loadDemands();
  };

  const updateSetor = async (id: string, setor: string) => {
    await supabase.from('demands').update({ setor_responsavel: setor }).eq('id', id);
    if (viewingDemand && viewingDemand.id === id) {
      setViewingDemand({...viewingDemand, setor_responsavel: setor});
    }
    loadDemands();
  };

  const abrirDetalhes = (demand: Demand) => {
    setViewingDemand(demand);
  };

  const statusColor: Record<string, string> = {
    recebido: 'bg-secondary text-secondary-foreground',
    em_analise: 'bg-primary/10 text-primary',
    resolvido: 'bg-accent/10 text-accent',
  };

  const statusLabel: Record<string, string> = {
    recebido: 'Recebido',
    em_analise: 'Em análise',
    resolvido: 'Resolvido',
  };
  const prioLabel: Record<string, string> = { baixa: 'Baixa', media: 'Média', alta: 'Alta' };

  if (viewingDemand) {
    const demandNumber = String(demands.indexOf(viewingDemand) + 1).padStart(3, '0');
    return (
      <div className="container mx-auto px-4 py-6 max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => setViewingDemand(null)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar às demandas
          </Button>
          <Button variant="outline" onClick={() => loadDemands()}>
            <RefreshCw className="mr-2 h-4 w-4" /> Atualizar
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">DEMANDA #{demandNumber} - {viewingDemand.tipo}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <Card>
              <CardContent className="pt-4 space-y-3">
                <p className="flex items-center gap-2"><span className="font-medium">Solicitante:</span> <span className="text-muted-foreground">{viewingDemand.user_id.substring(0, 8)}...</span></p>
                <p className="flex items-center gap-2"><span className="font-medium">Data:</span> <span className="text-muted-foreground">{new Date(viewingDemand.created_at).toLocaleDateString('pt-BR')}</span></p>
                <p className="flex items-center gap-2"><span className="font-medium">Tipo:</span> <span className="text-muted-foreground">{viewingDemand.tipo}</span></p>
                <p className="flex items-center gap-2"><span className="font-medium">Local:</span> <span className="text-muted-foreground">{viewingDemand.local || 'Não informado'}</span></p>
                <p className="flex items-center gap-2"><span className="font-medium">Prioridade:</span> <span className="text-muted-foreground">{prioLabel[viewingDemand.prioridade]}</span></p>
              </CardContent>
            </Card>

            <div>
              <h3 className="text-lg font-semibold mb-3">DESCRIÇÃO</h3>
              <Card>
                <CardContent className="pt-4">
                  <p className="text-foreground">{viewingDemand.descricao}</p>
                </CardContent>
              </Card>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3">STATUS ATUAL</h3>
              <Card>
                <CardContent className="pt-4">
                  {(isRH || isGestor) ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${viewingDemand.status === 'recebido' ? 'bg-secondary' : 'bg-muted-foreground/30'}`}></div>
                        <Button 
                          variant={viewingDemand.status === 'recebido' ? 'default' : 'ghost'} 
                          onClick={() => updateStatus(viewingDemand.id, 'recebido')}
                          className="justify-start px-2"
                        >
                          Recebido
                        </Button>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${viewingDemand.status === 'em_analise' ? 'bg-primary' : 'bg-muted-foreground/30'}`}></div>
                        <Button 
                          variant={viewingDemand.status === 'em_analise' ? 'default' : 'ghost'} 
                          onClick={() => updateStatus(viewingDemand.id, 'em_analise')}
                          className="justify-start px-2"
                        >
                          Em análise
                        </Button>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${viewingDemand.status === 'resolvido' ? 'bg-accent' : 'bg-muted-foreground/30'}`}></div>
                        <Button 
                          variant={viewingDemand.status === 'resolvido' ? 'default' : 'ghost'} 
                          onClick={() => updateStatus(viewingDemand.id, 'resolvido')}
                          className="justify-start px-2"
                        >
                          Resolvido
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-foreground font-medium">{statusLabel[viewingDemand.status]}</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {isRH && (
              <div>
                <h3 className="text-lg font-semibold mb-3">SETOR RESPONSÁVEL</h3>
                <Card>
                  <CardContent className="pt-4">
                    <Select 
                      value={viewingDemand.setor_responsavel} 
                      onValueChange={v => updateSetor(viewingDemand.id, v)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="RH">RH</SelectItem>
                        <SelectItem value="Manutenção">Manutenção</SelectItem>
                        <SelectItem value="TI">TI</SelectItem>
                        <SelectItem value="Outros">Outros</SelectItem>
                      </SelectContent>
                    </Select>
                  </CardContent>
                </Card>
              </div>
            )}

            {isGestor && (
              <div>
                <h3 className="text-lg font-semibold mb-3">SETOR RESPONSÁVEL</h3>
                <Card>
                  <CardContent className="pt-4">
                    {isRH ? (
                      <Select 
                        value={viewingDemand.setor_responsavel} 
                        onValueChange={v => updateSetor(viewingDemand.id, v)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="RH">RH</SelectItem>
                          <SelectItem value="Manutenção">Manutenção</SelectItem>
                          <SelectItem value="TI">TI</SelectItem>
                          <SelectItem value="Outros">Outros</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <p className="text-foreground font-medium">{viewingDemand.setor_responsavel}</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{(isRH || isGestor) ? 'Gerenciar Demandas' : 'Minhas Demandas'}</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <AlertCircle className="mr-2 h-4 w-4" /> {showForm ? 'Fechar' : 'Reportar Problema'}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>Reportar Problema de Acessibilidade</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select value={form.tipo} onValueChange={v => setForm({...form, tipo: v})}>
                  <SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="infraestrutura">Infraestrutura</SelectItem>
                    <SelectItem value="comunicacao">Comunicação</SelectItem>
                    <SelectItem value="tecnologia">Tecnologia</SelectItem>
                    <SelectItem value="outros">Outros</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Textarea id="descricao" value={form.descricao} onChange={e => setForm({...form, descricao: e.target.value})} required rows={3} placeholder="Descreva o problema..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="local">Local</Label>
                <Input id="local" value={form.local} onChange={e => setForm({...form, local: e.target.value})} placeholder="Onde ocorreu?" />
              </div>
              <div className="space-y-2">
                <Label>Prioridade</Label>
                <Select value={form.prioridade} onValueChange={v => setForm({...form, prioridade: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baixa">Baixa</SelectItem>
                    <SelectItem value="media">Média</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={saving || !form.tipo}>
                  <Send className="mr-2 h-4 w-4" /> {saving ? 'Enviando...' : 'Enviar Demanda'}
                </Button>
                <Button type="button" variant="destructive" onClick={() => {
                  setShowForm(false);
                  setForm({ tipo: '', descricao: '', local: '', prioridade: 'media' });
                }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {demands.length === 0 && !showForm && (
        <Card><CardContent className="pt-6 text-center text-muted-foreground">Nenhuma demanda registrada.</CardContent></Card>
      )}

      {demands.map((d, index) => (
        <Card key={d.id} className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => abrirDetalhes(d)}>
          <CardContent className="pt-6 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-muted-foreground">#{String(index + 1).padStart(3, '0')}</span>
                <Badge className={statusColor[d.status]}>{statusLabel[d.status]}</Badge>
                <Badge variant="outline">{prioLabel[d.prioridade]}</Badge>
                <Badge variant="outline">{d.tipo}</Badge>
                <Badge variant="outline">{d.setor_responsavel}</Badge>
              </div>
              <span className="text-xs text-muted-foreground">{new Date(d.created_at).toLocaleDateString('pt-BR')}</span>
            </div>
            <p className="font-medium text-foreground">{d.descricao}</p>
            <div className="flex gap-4 text-xs text-muted-foreground flex-wrap">
              <span>📍 {d.local || 'Não informado'}</span>
              {isRH && <span>👤 Usuário: {d.user_id?.substring(0, 8)}...</span>}
            </div>



            {!isRH && d.status === 'resolvido' && d.avaliacao_satisfeito === null && (
              feedbackId === d.id ? (
                <div className="space-y-2 p-3 bg-muted rounded-lg" onClick={(e) => e.stopPropagation()}>
                  <p className="text-sm font-medium">Ficou satisfeito com a resolução?</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant={feedbackSatisfeito === true ? 'default' : 'outline'} onClick={() => setFeedbackSatisfeito(true)}>
                      <ThumbsUp className="mr-1 h-3 w-3" /> Sim
                    </Button>
                    <Button size="sm" variant={feedbackSatisfeito === false ? 'destructive' : 'outline'} onClick={() => setFeedbackSatisfeito(false)}>
                      <ThumbsDown className="mr-1 h-3 w-3" /> Não
                    </Button>
                  </div>
                  <Textarea value={feedbackComentario} onChange={e => setFeedbackComentario(e.target.value)} placeholder="Comentário opcional..." rows={2} />
                  <Button size="sm" onClick={submitFeedback} disabled={feedbackSatisfeito === null}>Enviar Avaliação</Button>
                </div>
              ) : (
                <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setFeedbackId(d.id); }}>Avaliar Resolução</Button>
              )
            )}

            {d.avaliacao_satisfeito !== null && (
              <div className="text-xs text-muted-foreground">
                Avaliação: {d.avaliacao_satisfeito ? '👍 Satisfeito' : '👎 Insatisfeito'}
                {d.avaliacao_comentario && ` — "${d.avaliacao_comentario}"`}
              </div>
            )}
            <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); abrirDetalhes(d); }}>
              Mais Detalhes
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
