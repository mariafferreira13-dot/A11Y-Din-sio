import { supabase } from "@/integrations/supabase/client";

export type AppRole = 'colega' | 'gestor' | 'rh';

export async function getUserRole(userId: string): Promise<AppRole | null> {
  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .single();
  return (data?.role as AppRole) ?? null;
}

export function routeDemand(tipo: string): string {
  const map: Record<string, string> = {
    infraestrutura: 'Manutenção',
    comunicacao: 'RH',
    tecnologia: 'TI',
    outros: 'RH',
  };
  return map[tipo] || 'RH';
}

export function speakText(text: string) {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.9;
    speechSynthesis.speak(utterance);
  }
}
