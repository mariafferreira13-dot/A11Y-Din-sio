import { useEffect } from 'react';
import { useAccessibility } from '@/contexts/AccessibilityContext';

export default function VLibrasWidget() {
  const { settings } = useAccessibility();

  useEffect(() => {
    if (!settings.librasEnabled) {
      // Remove widget if disabled
      const existing = document.getElementById('vlibras-plugin');
      if (existing) existing.remove();
      const script = document.getElementById('vlibras-script');
      if (script) script.remove();
      // Remove vlibras elements
      document.querySelectorAll('[vw]').forEach(el => el.remove());
      return;
    }

    // Don't add twice
    if (document.getElementById('vlibras-script')) return;

    // Add VLibras widget
    const wrapper = document.createElement('div');
    wrapper.setAttribute('vw', '');
    wrapper.classList.add('enabled');
    wrapper.innerHTML = `
      <div vw-access-button class="active"></div>
      <div vw-plugin-wrapper>
        <div class="vw-plugin-top-wrapper"></div>
      </div>
    `;
    wrapper.id = 'vlibras-plugin';
    document.body.appendChild(wrapper);

    const script = document.createElement('script');
    script.id = 'vlibras-script';
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    script.onload = () => {
      // @ts-ignore
      if (window.VLibras) new window.VLibras.Widget('https://vlibras.gov.br/app');
    };
    document.body.appendChild(script);

    return () => {
      const el = document.getElementById('vlibras-plugin');
      if (el) el.remove();
      const sc = document.getElementById('vlibras-script');
      if (sc) sc.remove();
    };
  }, [settings.librasEnabled]);

  return null;
}
