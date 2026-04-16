import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Save, User, MessageSquare, Heart, AlertTriangle, Shield, CreditCard, Sparkles, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const COMUNICACAO_OPTIONS = ['Texto (chat, e-mail)', 'Voz (ligação, presencial)', 'Libras', 'Comunicação alternativa'];
const ADAPTACAO_OPTIONS = ['Rampa', 'Intérprete de Libras', 'Ledor', 'Software leitor de tela', 'Mobiliário adaptado', 'Iluminação especial', 'Ambiente silencioso'];

interface ImproveSuggestion {
  original: string;
  improved: string;
}

function improveText(text: string | undefined, type: 'gosto' | 'nao_gosto'): ImproveSuggestion {
  const safeText = text || '';
  const suggestions: Record<string, { regex: RegExp; replacement: string }[]> = {
    nao_gosto: [
      { regex: /não gosto que fiquem me encarando/i, replacement: 'Tenho dificuldade com contato visual direto e prolongado.' },
      { regex: /não gosto que gritem comigo/i, replacement: 'Prefiro comunicação em tom de voz normal e claro.' },
      { regex: /não gosto que me toquem/i, replacement: 'Peço que evite toques físicos sem aviso prévio.' },
    ],
    gosto: [
      { regex: /gosto que falem diretamente comigo/i, replacement: 'Prefiro comunicação direcionada diretamente a mim, com clareza.' },
    ]
  };

  let improved = safeText;
  for (const s of suggestions[type] || []) {
    if (s.regex.test(safeText)) {
      improved = s.replacement;
      break;
    }
  }

  if (improved === safeText) {
    if (type === 'nao_gosto') {
      improved = safeText
        .replace(/não gosto/i, 'Peço que evite')
        .replace(/não quero/i, 'Prefiro que não');
    }
  }

  return { original: safeText, improved };
}

export default function Profile() {
  const { user, role } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [customComunicacao, setCustomComunicacao] = useState('');
  const [customAdaptacao, setCustomAdaptacao] = useState('');
  const [improveGosto, setImproveGosto] = useState<ImproveSuggestion | null>(null);
  const [improveNaoGosto, setImproveNaoGosto] = useState<ImproveSuggestion | null>(null);
  
  const [form, setForm] = useState({
    nome: '', cargo: '', comunicacao_preferida: [] as string[],
    como_gosto: '', como_nao_gosto: '', adaptacoes: [] as string[],
    emergencia: '', tipo_deficiencia: '', badge_id: '',
  });

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('*').eq('user_id', user.id).single().then(({ data }) => {
      if (data) {
        setForm({
          nome: data.nome || '', cargo: data.cargo || '',
          comunicacao_preferida: data.comunicacao_preferida || [],
          como_gosto: data.como_gosto || '', como_nao_gosto: data.como_nao_gosto || '',
          adaptacoes: data.adaptacoes || [], emergencia: data.emergencia || '',
          tipo_deficiencia: data.tipo_deficiencia || '', badge_id: data.badge_id || '',
        });
        setIsEditing(!data.nome);
      }
      setLoading(false);
    });
  }, [user]);

  const toggleArray = (arr: string[], val: string) => {
    const safeArr = arr || [];
    return safeArr.includes(val) ? safeArr.filter(v => v !== val) : [...safeArr, val];
  };

  const addCustomComunicacao = () => {
    const val = (customComunicacao || '').trim();
    if (val && !form.comunicacao_preferida.includes(val)) {
      setForm({...form, comunicacao_preferida: [...form.comunicacao_preferida, val]});
      setCustomComunicacao('');
    }
  };

  const addCustomAdaptacao = () => {
    const val = (customAdaptacao || '').trim();
    if (val && !form.adaptacoes.includes(val)) {
      setForm({...form, adaptacoes: [...form.adaptacoes, val]});
      setCustomAdaptacao('');
    }
  };

  const handleImproveGosto = () => {
    const result = improveText(form.como_gosto, 'gosto');
    setImproveGosto(result);
  };

  const handleImproveNaoGosto = () => {
    const result = improveText(form.como_nao_gosto, 'nao_gosto');
    setImproveNaoGosto(result);
  };

  const applyImproveGosto = () => {
    if (improveGosto) {
      setForm({...form, como_gosto: improveGosto.improved});
      setImproveGosto(null);
    }
  };

  const applyImproveNaoGosto = () => {
    if (improveNaoGosto) {
      setForm({...form, como_nao_gosto: improveNaoGosto.improved});
      setImproveNaoGosto(null);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    
    const dataToSave = {
      ...form,
      user_id: user.id,
      badge_id: form.badge_id || null,
    };
    
    const { error } = await supabase
      .from('profiles')
      .upsert(dataToSave, { onConflict: 'user_id' });
    
    setSaving(false);
    if (error) toast({ title: 'Erro ao salvar', description: error.message, variant: 'destructive' });
    else {
      toast({ title: 'Perfil salvo!', description: 'Suas preferências foram atualizadas.' });
      setIsEditing(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-[50vh]"><p className="text-muted-foreground">Carregando perfil...</p></div>;

  if (!isEditing) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Meu Perfil de Acessibilidade</h1>
          <Button onClick={() => setIsEditing(true)}>
            Editar Perfil
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg"><User className="h-5 w-5 text-primary" /> Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Nome</Label>
                <p className="text-foreground">{form.nome || 'Não informado'}</p>
              </div>
              <div>
                <Label>Cargo</Label>
                <p className="text-foreground">{form.cargo || 'Não informado'}</p>
              </div>
            </div>
            <div>
              <Label><CreditCard className="inline h-4 w-4 mr-1" />ID do Crachá (RFID)</Label>
              <p className="text-foreground">{form.badge_id || 'Não informado'}</p>
            </div>
          </CardContent>
        </Card>

        {form.comunicacao_preferida && form.comunicacao_preferida.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg"><MessageSquare className="h-5 w-5 text-accent" /> Comunicação Preferida</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {form.comunicacao_preferida.map(c => <Badge key={c} className="bg-accent text-accent-foreground">{c}</Badge>)}
              </div>
            </CardContent>
          </Card>
        )}

        {form.como_gosto && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg"><Heart className="h-5 w-5 text-rosa" /> Como gosta de ser tratado(a)</CardTitle>
            </CardHeader>
            <CardContent><p className="text-foreground whitespace-pre-line">{form.como_gosto}</p></CardContent>
          </Card>
        )}

        {form.como_nao_gosto && (
          <Card className="border-destructive/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-destructive">⚠️ Como NÃO gosta de ser tratado(a)</CardTitle>
            </CardHeader>
            <CardContent><p className="text-foreground whitespace-pre-line">{form.como_nao_gosto}</p></CardContent>
          </Card>
        )}

        {form.adaptacoes && form.adaptacoes.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Shield className="h-5 w-5 text-secondary" /> Adaptações Necessárias</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {form.adaptacoes.map(a => <Badge key={a} variant="outline">{a}</Badge>)}
              </div>
            </CardContent>
          </Card>
        )}

        {form.emergencia && (
          <Card className="border-destructive/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg"><AlertTriangle className="h-5 w-5 text-destructive" /> Informações de Emergência</CardTitle>
            </CardHeader>
            <CardContent><p className="text-foreground whitespace-pre-line">{form.emergencia}</p></CardContent>
          </Card>
        )}

        {role === 'rh' && form.tipo_deficiencia && (
          <Card className="border-rosa/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg text-rosa">🔒 Tipo de Deficiência (apenas RH vê)</CardTitle>
            </CardHeader>
            <CardContent><p className="text-foreground">{form.tipo_deficiencia}</p></CardContent>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Meu Perfil de Acessibilidade</h1>
        {form.nome && <Button variant="outline" onClick={() => setIsEditing(false)}>Cancelar</Button>}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg"><User className="h-5 w-5 text-primary" /> Informações Básicas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cargo">Cargo</Label>
              <Input id="cargo" value={form.cargo} onChange={e => setForm({...form, cargo: e.target.value})} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="badge_id"><CreditCard className="inline h-4 w-4 mr-1" />ID do Crachá (RFID)</Label>
            <Input id="badge_id" value={form.badge_id} onChange={e => setForm({...form, badge_id: e.target.value})} placeholder="Ex: ID123" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg"><MessageSquare className="h-5 w-5 text-accent" /> Comunicação Preferida</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Clique nas opções abaixo para selecionar (ficam ✅):</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Formas de comunicação">
              {COMUNICACAO_OPTIONS.map(opt => (
                <div
                  key={opt}
                  className={`cursor-pointer text-sm px-4 py-2 rounded-lg border-2 transition-all flex items-center gap-2 ${
                    form.comunicacao_preferida.includes(opt) 
                      ? 'border-accent bg-accent/10 text-accent-foreground' 
                      : 'border-border hover:border-muted-foreground/30'
                  }`}
                  onClick={() => setForm({...form, comunicacao_preferida: toggleArray(form.comunicacao_preferida, opt)})}
                >
                  {form.comunicacao_preferida.includes(opt) ? '✅' : '⬜'} {opt}
                </div>
              ))}
              {form.comunicacao_preferida.filter(opt => !COMUNICACAO_OPTIONS.includes(opt)).map(opt => (
                <div
                  key={opt}
                  className="cursor-pointer text-sm px-4 py-2 rounded-lg border-2 border-primary bg-primary/10 text-primary-foreground flex items-center gap-2"
                  onClick={() => setForm({...form, comunicacao_preferida: toggleArray(form.comunicacao_preferida, opt)})}
                >
                  ✅ {opt} <span className="text-xs opacity-70">(clique para remover)</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <Input
              value={customComunicacao}
              onChange={e => setCustomComunicacao(e.target.value)}
              placeholder="Adicionar outra forma de comunicação..."
              onKeyDown={e => e.key === 'Enter' && addCustomComunicacao()}
            />
            <Button onClick={addCustomComunicacao} variant="outline">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg"><Heart className="h-5 w-5 text-rosa" /> Como gosta de ser tratado(a)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>O que eu gosto</Label>
              <Button size="sm" variant="ghost" onClick={handleImproveGosto} disabled={!form.como_gosto.trim()}>
                <Sparkles className="h-4 w-4 mr-1" /> Melhorar texto
              </Button>
            </div>
            <Textarea value={form.como_gosto} onChange={e => setForm({...form, como_gosto: e.target.value})} placeholder="Ex: Prefiro que falem diretamente comigo..." rows={3} />
            {improveGosto && (
              <div className="p-4 bg-muted rounded-lg space-y-3">
                <p className="text-sm font-medium">💡 Sugestão de IA:</p>
                <div className="text-sm text-muted-foreground line-through">{improveGosto.original}</div>
                <div className="text-sm font-medium text-foreground">{improveGosto.improved}</div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={applyImproveGosto}>Aplicar</Button>
                  <Button size="sm" variant="outline" onClick={() => setImproveGosto(null)}>Ignorar</Button>
                </div>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>O que eu NÃO gosto</Label>
              <Button size="sm" variant="ghost" onClick={handleImproveNaoGosto} disabled={!form.como_nao_gosto.trim()}>
                <Sparkles className="h-4 w-4 mr-1" /> Melhorar texto
              </Button>
            </div>
            <Textarea value={form.como_nao_gosto} onChange={e => setForm({...form, como_nao_gosto: e.target.value})} placeholder="Ex: Evite toques nas costas..." rows={3} />
            {improveNaoGosto && (
              <div className="p-4 bg-muted rounded-lg space-y-3">
                <p className="text-sm font-medium">💡 Sugestão de IA:</p>
                <div className="text-sm text-muted-foreground line-through">{improveNaoGosto.original}</div>
                <div className="text-sm font-medium text-foreground">{improveNaoGosto.improved}</div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={applyImproveNaoGosto}>Aplicar</Button>
                  <Button size="sm" variant="outline" onClick={() => setImproveNaoGosto(null)}>Ignorar</Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Shield className="h-5 w-5 text-secondary" /> Adaptações Necessárias</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Clique nas opções abaixo para selecionar (ficam ✅):</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Adaptações">
              {ADAPTACAO_OPTIONS.map(opt => (
                <div
                  key={opt}
                  className={`cursor-pointer text-sm px-4 py-2 rounded-lg border-2 transition-all flex items-center gap-2 ${
                    form.adaptacoes.includes(opt) 
                      ? 'border-secondary bg-secondary/10 text-secondary-foreground' 
                      : 'border-border hover:border-muted-foreground/30'
                  }`}
                  onClick={() => setForm({...form, adaptacoes: toggleArray(form.adaptacoes, opt)})}
                >
                  {form.adaptacoes.includes(opt) ? '✅' : '⬜'} {opt}
                </div>
              ))}
              {form.adaptacoes.filter(opt => !ADAPTACAO_OPTIONS.includes(opt)).map(opt => (
                <div
                  key={opt}
                  className="cursor-pointer text-sm px-4 py-2 rounded-lg border-2 border-primary bg-primary/10 text-primary-foreground flex items-center gap-2"
                  onClick={() => setForm({...form, adaptacoes: toggleArray(form.adaptacoes, opt)})}
                >
                  ✅ {opt} <span className="text-xs opacity-70">(clique para remover)</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <Input
              value={customAdaptacao}
              onChange={e => setCustomAdaptacao(e.target.value)}
              placeholder="Adicionar outra adaptação..."
              onKeyDown={e => e.key === 'Enter' && addCustomAdaptacao()}
            />
            <Button onClick={addCustomAdaptacao} variant="outline">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg"><AlertTriangle className="h-5 w-5 text-destructive" /> Informações de Emergência</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea value={form.emergencia} onChange={e => setForm({...form, emergencia: e.target.value})} placeholder="Contatos, condições médicas relevantes, procedimentos..." rows={3} />
        </CardContent>
      </Card>

      <Card className="border-rosa/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-rosa">🔒 Tipo de Deficiência (apenas RH vê)</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea value={form.tipo_deficiencia} onChange={e => setForm({...form, tipo_deficiencia: e.target.value})} placeholder="Descreva (opcional)..." rows={2} />
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
        <Save className="mr-2 h-4 w-4" />
        {saving ? 'Salvando...' : 'Salvar Perfil'}
      </Button>
    </div>
  );
}
