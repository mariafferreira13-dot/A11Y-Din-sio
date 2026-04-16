import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CreditCard, Search, Volume2, User, MessageSquare, Heart, Shield, AlertTriangle, Users, ArrowLeft } from 'lucide-react';

interface ProfileData {
  id: string;
  nome: string; cargo: string; comunicacao_preferida: string[] | null;
  como_gosta: string | null; como_nao_gosta: string | null;
  adaptacoes: string[] | null; emergencia: string | null;
  tipo_deficiencia: string | null; badge_id: string | null;
}

export default function RFIDLookup() {
  const { role } = useAuth();
  const { speakText } = useAccessibility();
  const [searchType, setSearchType] = useState<'todos' | 'badge' | 'nome' | 'cargo'>('todos');
  const [searchValue, setSearchValue] = useState('');
  const [allProfiles, setAllProfiles] = useState<ProfileData[]>([]);
  const [filteredProfiles, setFilteredProfiles] = useState<ProfileData[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllProfiles();
  }, []);

  const loadAllProfiles = async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*');
    if (data) {
      setAllProfiles(data);
      setFilteredProfiles(data);
    }
    setLoading(false);
  };

  const handleSearch = () => {
    if (!searchValue.trim() || searchType === 'todos') {
      setFilteredProfiles(allProfiles);
      return;
    }

    const filtered = allProfiles.filter(p => {
      if (searchType === 'badge') {
        return p.badge_id?.toLowerCase().includes(searchValue.toLowerCase());
      } else if (searchType === 'nome') {
        return p.nome?.toLowerCase().includes(searchValue.toLowerCase());
      } else if (searchType === 'cargo') {
        return p.cargo?.toLowerCase().includes(searchValue.toLowerCase());
      }
      return true;
    });
    setFilteredProfiles(filtered);
  };

  const buildSpeechText = (profile: ProfileData) => {
    let text = `Nome: ${profile.nome}. Cargo: ${profile.cargo}.`;
    if (profile.comunicacao_preferida?.length) text += ` Comunicação preferida: ${profile.comunicacao_preferida.join(', ')}.`;
    if (profile.como_gosta) text += ` Como gosta de ser tratado: ${profile.como_gosta}.`;
    if (profile.como_nao_gosta) text += ` Como não gosta de ser tratado: ${profile.como_nao_gosta}.`;
    if (profile.adaptacoes?.length) text += ` Adaptações: ${profile.adaptacoes.join(', ')}.`;
    return text;
  };

  const canSeeEmergency = role === 'gestor' || role === 'rh';
  const canSeeDeficiency = role === 'rh';

  if (selectedProfile) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-2xl space-y-6">
        <Button variant="destructive" onClick={() => setSelectedProfile(null)}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar à lista
        </Button>
        
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={() => speakText(buildSpeechText(selectedProfile))} aria-label="Ouvir ficha em áudio">
            <Volume2 className="mr-2 h-4 w-4" /> Ouvir
          </Button>
        </div>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-5 w-5 text-primary" /> {selectedProfile.nome}</CardTitle></CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{selectedProfile.cargo}</p>
            {selectedProfile.badge_id && <p className="text-xs text-muted-foreground mt-1">Crachá: {selectedProfile.badge_id}</p>}
          </CardContent>
        </Card>

        <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><MessageSquare className="h-5 w-5 text-accent" /> Comunicação Preferida</CardTitle></CardHeader>
            <CardContent>
              {selectedProfile.comunicacao_preferida && selectedProfile.comunicacao_preferida.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {selectedProfile.comunicacao_preferida.map(c => <Badge key={c} className="bg-accent text-accent-foreground">{c}</Badge>)}
                </div>
              ) : (
                <p className="text-muted-foreground">Não informado</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Heart className="h-5 w-5 text-rosa" /> Como gosta de ser tratado(a)</CardTitle></CardHeader>
            <CardContent><p className="text-foreground whitespace-pre-line">{selectedProfile.como_gosta ? selectedProfile.como_gosta.replace(/; /g, '\n') : 'Não informado'}</p></CardContent>
          </Card>

          <Card className="border-destructive/20">
            <CardHeader><CardTitle className="flex items-center gap-2 text-base text-destructive">⚠️ Como NÃO gosta de ser tratado(a)</CardTitle></CardHeader>
            <CardContent><p className="text-foreground whitespace-pre-line">{selectedProfile.como_nao_gosta ? selectedProfile.como_nao_gosta.replace(/; /g, '\n') : 'Não informado'}</p></CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Shield className="h-5 w-5 text-secondary" /> Adaptações Necessárias</CardTitle></CardHeader>
            <CardContent>
              {selectedProfile.adaptacoes && selectedProfile.adaptacoes.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {selectedProfile.adaptacoes.map(a => <Badge key={a} variant="outline">{a}</Badge>)}
                </div>
              ) : (
                <p className="text-muted-foreground">Não informado</p>
              )}
            </CardContent>
          </Card>

        {canSeeEmergency && (
          <Card className="border-destructive/30">
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><AlertTriangle className="h-5 w-5 text-destructive" /> Emergência</CardTitle></CardHeader>
            <CardContent><p className="text-foreground whitespace-pre-line">{selectedProfile.emergencia ? selectedProfile.emergencia.replace(/; /g, '\n') : 'Não informado'}</p></CardContent>
          </Card>
        )}

        {canSeeDeficiency && (
          <Card className="border-rosa/30">
            <CardHeader><CardTitle className="text-base text-rosa">🔒 Tipo de Deficiência</CardTitle></CardHeader>
            <CardContent><p className="text-foreground">{selectedProfile.tipo_deficiencia || 'Não informado'}</p></CardContent>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Fichas de Colaboradores</h1>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Select value={searchType} onValueChange={(v: any) => setSearchType(v)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="badge">Crachá (RFID)</SelectItem>
                <SelectItem value="nome">Nome</SelectItem>
                <SelectItem value="cargo">Cargo</SelectItem>
              </SelectContent>
            </Select>
            {searchType !== 'todos' && (
              <div className="relative flex-1 min-w-[200px]">
                {searchType === 'badge' && <CreditCard className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />}
                {searchType === 'nome' && <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />}
                {searchType === 'cargo' && <Users className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />}
                <Input
                  value={searchValue}
                  onChange={e => setSearchValue(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  placeholder={
                    searchType === 'badge' ? 'Digite o ID do crachá' :
                    searchType === 'nome' ? 'Digite o nome' :
                    'Digite o cargo'
                  }
                  className="pl-10"
                />
              </div>
            )}
            <Button onClick={() => {
              if (searchType === 'todos') {
                loadAllProfiles();
              } else {
                handleSearch();
              }
            }}>
              <Search className="mr-2 h-4 w-4" /> {searchType === 'todos' ? 'Atualizar' : 'Buscar'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading && <p className="text-center text-muted-foreground">Carregando...</p>}

      {!loading && filteredProfiles.length === 0 && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive font-medium">Nenhum colaborador encontrado</p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {filteredProfiles.map(p => (
          <Card 
            key={p.id} 
            className="hover:shadow-md transition-shadow cursor-pointer group"
            onClick={() => setSelectedProfile(p)}
          >
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-muted group-hover:scale-110 transition-transform">
                  <User className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{p.nome}</h3>
                  <p className="text-sm text-muted-foreground">{p.cargo}</p>
                  {p.badge_id && <Badge variant="outline" className="mt-2">{p.badge_id}</Badge>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
