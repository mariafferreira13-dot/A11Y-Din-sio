import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { UserPlus, LogIn } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { AppRole } from '@/lib/supabase-helpers';
import brainLogo from '@/assets/LOGO.png';

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nome, setNome] = useState('');
  const [role, setRole] = useState<AppRole>('colega');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { nome }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (data.user) {
          await supabase.from('user_roles').insert({ user_id: data.user.id, role });
          await supabase.from('profiles').update({ nome }).eq('user_id', data.user.id);
        }
        toast({ title: 'Conta criada!', description: 'Verifique seu email ou faça login.' });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const roles: { value: AppRole; label: string; desc: string }[] = [
    { value: 'colega', label: '👥 Colega', desc: 'Visualiza fichas de colegas' },
    { value: 'gestor', label: '📋 Gestor', desc: 'Acessa dados de emergência' },
    { value: 'rh', label: '🏢 RH', desc: 'Acesso completo e gerenciamento' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center">
            <img src={brainLogo} alt="Dionísio" className="h-14 w-14" />
          </div>
          <CardTitle className="text-2xl">Dionísio</CardTitle>
          <CardDescription>Inteligência em Acessibilidade</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome completo</Label>
                  <Input id="nome" value={nome} onChange={e => setNome(e.target.value)} required placeholder="Seu nome" />
                </div>
                <div className="space-y-2">
                  <Label>Tipo de perfil</Label>
                  <div className="grid gap-2" role="radiogroup" aria-label="Tipo de perfil">
                    {roles.map(r => (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRole(r.value)}
                        className={`text-left p-3 rounded-lg border-2 transition-all focus-visible-ring ${
                          role === r.value
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-muted-foreground/30'
                        }`}
                        role="radio"
                        aria-checked={role === r.value}
                      >
                        <div className="font-medium text-foreground">{r.label}</div>
                        <div className="text-xs text-muted-foreground">{r.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="seu@email.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} placeholder="Mínimo 6 caracteres" />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Carregando...' : isSignUp ? (
                <><UserPlus className="mr-2 h-4 w-4" /> Cadastrar</>
              ) : (
                <><LogIn className="mr-2 h-4 w-4" /> Entrar</>
              )}
            </Button>
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible-ring rounded p-2"
            >
              {isSignUp ? 'Já tem conta? Faça login' : 'Não tem conta? Cadastre-se'}
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
