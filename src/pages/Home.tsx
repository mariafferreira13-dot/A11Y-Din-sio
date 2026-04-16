import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { User, CreditCard, AlertCircle, BarChart3 } from 'lucide-react';
import brainLogo from '@/assets/LOGO.png';

export default function Home() {
  const { role } = useAuth();
  const navigate = useNavigate();

  const cards = [
    { icon: User, title: 'Meu Perfil', desc: 'Edite suas preferências de acessibilidade', path: '/perfil', color: 'text-primary', roles: ['colega', 'gestor', 'rh'] },
    { icon: CreditCard, title: 'Consulta RFID', desc: 'Busque o perfil de um colaborador pelo crachá', path: '/rfid', color: 'text-accent', roles: ['colega', 'gestor', 'rh'] },
    { icon: AlertCircle, title: (role === 'rh' || role === 'gestor') ? 'Gerenciar Demandas' : 'Minhas Demandas', desc: (role === 'rh' || role === 'gestor') ? 'Veja e gerencie as demandas de acessibilidade do seu setor' : 'Reporte e acompanhe problemas de acessibilidade', path: '/demandas', color: 'text-secondary', roles: ['colega', 'gestor', 'rh'] },
    { icon: BarChart3, title: 'Dashboard RH', desc: 'Gerencie demandas e visualize relatórios', path: '/dashboard', color: 'text-rosa', roles: ['rh'] },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="text-center mb-8 space-y-3">
        <img src={brainLogo} alt="" className="h-16 w-16 mx-auto" aria-hidden="true" />
        <h1 className="text-3xl font-bold text-foreground">Bem-vindo ao Dionísio</h1>
        <p className="text-muted-foreground text-lg">Inteligência em Acessibilidade</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.filter(c => !role || c.roles.includes(role)).map(c => (
          <Card key={c.path} className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => navigate(c.path)}>
            <CardContent className="pt-6 flex items-start gap-4">
              <div className="p-3 rounded-xl bg-muted group-hover:scale-110 transition-transform">
                <c.icon className={`h-6 w-6 ${c.color}`} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-semibold text-foreground">{c.title}</h2>
                <p className="text-sm text-muted-foreground">{c.desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
