import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';

export type FontFamily = 'system' | 'opendyslexic' | 'arial' | 'verdana' | 'times';
export type FontSize = 'small' | 'normal' | 'large' | 'xlarge';
export type ColorTheme = 'default' | 'high-contrast' | 'dark' | 'sepia' | 'blue-yellow';
export type CursorSize = 'normal' | 'large' | 'xlarge';

interface A11ySettings {
  fontFamily: FontFamily;
  fontSize: FontSize;
  colorTheme: ColorTheme;
  cursorSize: CursorSize;
  lineSpacing: boolean;
  highlightLinks: boolean;
  readAloud: boolean;
  librasEnabled: boolean;
  screenReaderHints: boolean;
  reducedMotion: boolean;
  magnifier: boolean;
}

const DEFAULT_SETTINGS: A11ySettings = {
  fontFamily: 'system',
  fontSize: 'normal',
  colorTheme: 'default',
  cursorSize: 'normal',
  lineSpacing: false,
  highlightLinks: false,
  readAloud: false,
  librasEnabled: false,
  screenReaderHints: false,
  reducedMotion: false,
  magnifier: false,
};

interface A11yContextType {
  settings: A11ySettings;
  updateSetting: <K extends keyof A11ySettings>(key: K, value: A11ySettings[K]) => void;
  resetSettings: () => void;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  speakText: (text: string) => void;
  stopSpeaking: () => void;
}

const A11yContext = createContext<A11yContextType>({
  settings: DEFAULT_SETTINGS,
  updateSetting: () => {},
  resetSettings: () => {},
  panelOpen: false,
  setPanelOpen: () => {},
  speakText: () => {},
  stopSpeaking: () => {},
});

export const useAccessibility = () => useContext(A11yContext);

const FONT_SIZE_MAP: Record<FontSize, string> = {
  small: '14px',
  normal: '16px',
  large: '20px',
  xlarge: '24px',
};

const FONT_FAMILY_MAP: Record<FontFamily, string> = {
  system: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  opendyslexic: "'OpenDyslexic', sans-serif",
  arial: "Arial, Helvetica, sans-serif",
  verdana: "Verdana, Geneva, sans-serif",
  times: "'Times New Roman', Times, serif",
};

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<A11ySettings>(() => {
    try {
      const saved = localStorage.getItem('a11y-settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [panelOpen, setPanelOpen] = useState(false);

  const updateSetting = useCallback(<K extends keyof A11ySettings>(key: K, value: A11ySettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const speakText = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.85;
      speechSynthesis.speak(utterance);
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }, []);

  // Apply settings to DOM
  useEffect(() => {
    localStorage.setItem('a11y-settings', JSON.stringify(settings));
    const root = document.documentElement;
    const body = document.body;

    // Color theme
    root.classList.remove('high-contrast', 'dark', 'sepia', 'blue-yellow');
    if (settings.colorTheme !== 'default') {
      root.classList.add(settings.colorTheme);
    }

    // Font size
    body.style.fontSize = FONT_SIZE_MAP[settings.fontSize];

    // Font family
    body.style.fontFamily = FONT_FAMILY_MAP[settings.fontFamily];

    // Line spacing
    body.style.lineHeight = settings.lineSpacing ? '2' : '';

    // Highlight links
    root.classList.toggle('highlight-links', settings.highlightLinks);

    // Cursor size
    root.classList.remove('cursor-large', 'cursor-xlarge');
    if (settings.cursorSize === 'large') root.classList.add('cursor-large');
    if (settings.cursorSize === 'xlarge') root.classList.add('cursor-xlarge');

    // Reduced motion
    root.classList.toggle('reduce-motion', settings.reducedMotion);

    // Screen reader hints
    root.classList.toggle('sr-hints', settings.screenReaderHints);

    // Magnifier
    body.style.transform = settings.magnifier ? 'scale(1.25)' : '';
    body.style.transformOrigin = settings.magnifier ? 'top left' : '';
    body.style.width = settings.magnifier ? '80%' : '';

    return () => {
      body.style.fontSize = '';
      body.style.fontFamily = '';
      body.style.lineHeight = '';
      body.style.transform = '';
      body.style.transformOrigin = '';
      body.style.width = '';
    };
  }, [settings]);

  return (
    <A11yContext.Provider value={{ settings, updateSetting, resetSettings, panelOpen, setPanelOpen, speakText, stopSpeaking }}>
      {children}
    </A11yContext.Provider>
  );
}
