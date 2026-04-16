import { useAuth } from '@/contexts/AuthContext';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { Button } from '@/components/ui/button';
import { LogOut, Accessibility } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import brainLogo from '@/assets/LOGO.png';

export default function AppHeader() {
  const { user, role, signOut } = useAuth();
  const { setPanelOpen } = useAccessibility();
  const navigate = useNavigate();
  const location = useLocation();

  const roleLabel: Record<string, string> = { colega: 'Colega', gestor: 'Gestor', rh: 'RH' };

  const navItems = [
    { path: '/perfil', label: 'Meu Perfil', roles: ['colega', 'gestor', 'rh'] },
    { path: '/rfid', label: 'Consulta RFID', roles: ['colega', 'gestor', 'rh'] },
    { path: '/demandas', label: (role === 'rh' || role === 'gestor') ? 'Gerenciar Demandas' : 'Minhas Demandas', roles: ['colega', 'gestor', 'rh'] },
    { path: '/dashboard', label: 'Dashboard RH', roles: ['rh'] },
    { path: '/faq', label: 'Ajuda / FAQ', roles: ['colega', 'gestor', 'rh'] },
  ];

  return (
    <header className="border-b border-border bg-card shadow-sm" role="banner">
      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 focus-visible-ring rounded-lg px-2 py-1" aria-label="Ir para página inicial">
          <img src={brainLogo} alt="" className="h-8 w-8" aria-hidden="true" />
          <span className="text-xl font-bold text-foreground">Dionísio</span>
        </button>

        {user && (
          <nav className="hidden md:flex items-center gap-1" role="navigation" aria-label="Menu principal">
            {navItems.filter(n => !role || n.roles.includes(role)).map(n => (
              <button
                key={n.path}
                onClick={() => navigate(n.path)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors focus-visible-ring ${
                  location.pathname === n.path
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPanelOpen(true)}
            aria-label="Abrir painel de acessibilidade"
            className="gap-1"
          >
            <Accessibility className="h-4 w-4" />
            <span className="hidden sm:inline text-xs">Acessibilidade</span>
          </Button>
          {user && (
            <>
              <span className="hidden sm:inline text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-full font-medium">
                {role ? roleLabel[role] : '...'}
              </span>
              <Button variant="ghost" size="sm" onClick={signOut} aria-label="Sair">
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {user && (
        <nav className="md:hidden flex overflow-x-auto border-t border-border px-2 py-1 gap-1" role="navigation" aria-label="Menu mobile">
          {navItems.filter(n => !role || n.roles.includes(role)).map(n => (
            <button
              key={n.path}
              onClick={() => navigate(n.path)}
              className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-medium transition-colors focus-visible-ring ${
                location.pathname === n.path
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
