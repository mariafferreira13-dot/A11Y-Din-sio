import { useAccessibility, FontFamily, FontSize, ColorTheme, CursorSize } from '@/contexts/AccessibilityContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { X, RotateCcw, Eye, Type, Palette, Hand, Volume2, VolumeX, Accessibility } from 'lucide-react';

const FONT_OPTIONS: { value: FontFamily; label: string }[] = [
  { value: 'system', label: 'Padrão do sistema' },
  { value: 'arial', label: 'Arial' },
  { value: 'verdana', label: 'Verdana (boa legibilidade)' },
  { value: 'opendyslexic', label: 'OpenDyslexic (dislexia)' },
  { value: 'times', label: 'Times New Roman' },
];

const SIZE_OPTIONS: { value: FontSize; label: string; preview: string }[] = [
  { value: 'small', label: 'Pequeno', preview: 'A' },
  { value: 'normal', label: 'Normal', preview: 'A' },
  { value: 'large', label: 'Grande', preview: 'A' },
  { value: 'xlarge', label: 'Extra Grande', preview: 'A' },
];

const THEME_OPTIONS: { value: ColorTheme; label: string; desc: string; bg: string; fg: string }[] = [
  { value: 'default', label: 'Claro', desc: 'Tema padrão', bg: 'bg-white', fg: 'text-gray-900' },
  { value: 'dark', label: 'Escuro', desc: 'Fundo escuro', bg: 'bg-gray-900', fg: 'text-white' },
  { value: 'high-contrast', label: 'Alto Contraste', desc: 'Preto e branco', bg: 'bg-black', fg: 'text-white' },
  { value: 'sepia', label: 'Sépia', desc: 'Tom quente, menos cansaço', bg: 'bg-amber-50', fg: 'text-amber-900' },
  { value: 'blue-yellow', label: 'Azul/Amarelo', desc: 'Para daltonismo', bg: 'bg-blue-900', fg: 'text-yellow-300' },
];

const CURSOR_OPTIONS: { value: CursorSize; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Grande' },
  { value: 'xlarge', label: 'Extra Grande' },
];

export default function AccessibilityPanel() {
  const { settings, updateSetting, resetSettings, panelOpen, setPanelOpen, speakText, stopSpeaking } = useAccessibility();

  if (!panelOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-label="Painel de Acessibilidade" aria-modal="true">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/40" onClick={() => setPanelOpen(false)} />

      {/* Panel */}
      <div className="relative ml-auto w-full max-w-md bg-card border-l border-border overflow-y-auto shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Accessibility className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Acessibilidade</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={resetSettings} aria-label="Restaurar padrões">
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setPanelOpen(false)} aria-label="Fechar painel">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Font Size */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Type className="h-4 w-4 text-primary" /> Tamanho da Letra
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {SIZE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => updateSetting('fontSize', opt.value)}
                    className={`flex-1 py-2 px-1 rounded-lg border-2 text-center transition-all focus-visible-ring ${
                      settings.fontSize === opt.value
                        ? 'border-primary bg-primary/10 text-foreground'
                        : 'border-border hover:border-muted-foreground/30 text-muted-foreground'
                    }`}
                    aria-pressed={settings.fontSize === opt.value}
                    style={{ fontSize: opt.value === 'small' ? '12px' : opt.value === 'normal' ? '16px' : opt.value === 'large' ? '22px' : '28px' }}
                  >
                    {opt.preview}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                {SIZE_OPTIONS.find(o => o.value === settings.fontSize)?.label}
              </p>
            </CardContent>
          </Card>

          {/* Font Family */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Type className="h-4 w-4 text-accent" /> Fonte
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {FONT_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => updateSetting('fontFamily', opt.value)}
                  className={`w-full text-left px-3 py-2 rounded-lg border-2 transition-all focus-visible-ring ${
                    settings.fontFamily === opt.value
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-muted-foreground/30'
                  }`}
                  aria-pressed={settings.fontFamily === opt.value}
                >
                  <span className="text-sm text-foreground">{opt.label}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Color Theme */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Palette className="h-4 w-4 text-rosa" /> Cores e Contraste
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {THEME_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => updateSetting('colorTheme', opt.value)}
                    className={`p-3 rounded-lg border-2 transition-all focus-visible-ring text-left ${
                      settings.colorTheme === opt.value
                        ? 'border-primary ring-2 ring-primary/20'
                        : 'border-border hover:border-muted-foreground/30'
                    }`}
                    aria-pressed={settings.colorTheme === opt.value}
                  >
                    <div className={`w-full h-8 rounded ${opt.bg} ${opt.fg} flex items-center justify-center text-xs font-bold mb-1 border border-border`}>
                      Aa
                    </div>
                    <p className="text-xs font-medium text-foreground">{opt.label}</p>
                    <p className="text-[10px] text-muted-foreground">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Cursor */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Hand className="h-4 w-4 text-secondary" /> Cursor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {CURSOR_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => updateSetting('cursorSize', opt.value)}
                    className={`flex-1 py-2 rounded-lg border-2 text-sm transition-all focus-visible-ring ${
                      settings.cursorSize === opt.value
                        ? 'border-primary bg-primary/10 text-foreground'
                        : 'border-border text-muted-foreground hover:border-muted-foreground/30'
                    }`}
                    aria-pressed={settings.cursorSize === opt.value}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Visual Aids */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Eye className="h-4 w-4 text-primary" /> Auxílios Visuais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="line-spacing" className="text-sm">Espaçamento entre linhas</Label>
                <Switch id="line-spacing" checked={settings.lineSpacing} onCheckedChange={v => updateSetting('lineSpacing', v)} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="highlight-links" className="text-sm">Destacar links</Label>
                <Switch id="highlight-links" checked={settings.highlightLinks} onCheckedChange={v => updateSetting('highlightLinks', v)} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="reduced-motion" className="text-sm">Reduzir animações</Label>
                <Switch id="reduced-motion" checked={settings.reducedMotion} onCheckedChange={v => updateSetting('reducedMotion', v)} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="magnifier" className="text-sm">Lupa de tela (zoom 150%)</Label>
                <Switch id="magnifier" checked={settings.magnifier} onCheckedChange={v => updateSetting('magnifier', v)} />
              </div>
            </CardContent>
          </Card>

          {/* Audio / Screen Reader */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Volume2 className="h-4 w-4 text-accent" /> 👁️ Cegos / Baixa Visão
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="read-aloud" className="text-sm">Leitura automática em voz alta</Label>
                <Switch id="read-aloud" checked={settings.readAloud} onCheckedChange={v => updateSetting('readAloud', v)} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="sr-hints" className="text-sm">Dicas extras p/ leitor de tela</Label>
                <Switch id="sr-hints" checked={settings.screenReaderHints} onCheckedChange={v => updateSetting('screenReaderHints', v)} />
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => speakText('Olá! O Dionísio está funcionando. Use o painel de acessibilidade para personalizar sua experiência.')}>
                  <Volume2 className="mr-1 h-3 w-3" /> Testar voz
                </Button>
                <Button size="sm" variant="outline" className="flex-1" onClick={stopSpeaking}>
                  <VolumeX className="mr-1 h-3 w-3" /> Parar
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Compatível com NVDA, JAWS e VoiceOver. Use Tab para navegar e Enter para ativar.
              </p>
            </CardContent>
          </Card>

          {/* Deaf / Libras */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                🤟 Surdos / Libras
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="libras" className="text-sm">Ativar intérprete de Libras (VLibras)</Label>
                <Switch id="libras" checked={settings.librasEnabled} onCheckedChange={v => updateSetting('librasEnabled', v)} />
              </div>
              {settings.librasEnabled && (
                <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <p className="text-sm text-foreground font-medium">✅ VLibras ativado</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    O widget do VLibras traduz textos do site para Libras usando um avatar 3D. 
                    Selecione qualquer texto na página para ver a tradução.
                  </p>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                O VLibras é uma ferramenta do Governo Federal que traduz conteúdos digitais para Língua Brasileira de Sinais (Libras).
              </p>
            </CardContent>
          </Card>

          {/* Reset */}
          <Button variant="outline" className="w-full" onClick={resetSettings}>
            <RotateCcw className="mr-2 h-4 w-4" /> Restaurar Configurações Padrão
          </Button>
        </div>
      </div>
    </div>
  );
}
