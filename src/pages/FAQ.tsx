import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    question: 'Como preencher meu perfil?',
    answer: 'Para preencher o seu perfil, clique em "Meu Perfil" no menu principal. Lá você encontrará campos para adicionar suas preferências de comunicação, adaptações necessárias e informações importantes para os seus colegas e gestores.'
  },
  {
    question: 'Quem pode ver minhas informações?',
    answer: 'Você controla quem vê suas informações através das configurações de privacidade no seu perfil. As opções são: "Apenas eu", "Meu gestor direto", "Equipe de RH/Acessibilidade" ou "Todos os colegas".'
  },
  {
    question: 'Como funciona a leitura por RFID?',
    answer: 'A leitura por RFID é opcional. Basta aproximar o seu crachá do leitor para que o sistema identifique você e mostre o seu perfil de acessibilidade. Caso não tenha ou não queira usar o crachá, você pode buscar pelo nome ou cargo.'
  },
  {
    question: 'Como solicitar uma adaptação?',
    answer: 'Para solicitar uma adaptação, clique em "Reportar Problema" ou "Minhas Demandas" no menu principal. Lá você pode descrever o que precisa, escolher o tipo e a prioridade, e a IA do sistema já direcionará automaticamente para o setor responsável.'
  },
  {
    question: 'O que fazer se eu não quiser compartilhar algo?',
    answer: 'Todas as informações são opcionais! Você pode escolher não preencher nenhum campo que não se sinta à vontade para compartilhar. Lembre-se que o objetivo do perfil é ajudar os seus colegas a entenderem melhor como interagir com você de forma inclusiva.'
  },
  {
    question: 'Como atualizar o meu perfil?',
    answer: 'Para atualizar o seu perfil, clique em "Meu Perfil" e depois em "Editar Perfil". Faça as alterações que desejar e clique em "Salvar Perfil" para confirmar.'
  },
  {
    question: 'Quem pode ver as demandas que eu abri?',
    answer: 'Você pode ver todas as suas demandas em "Minhas Demandas". O RH e o gestor do setor responsável também podem ver as demandas direcionadas a eles para poder ajudar.'
  },
  {
    question: 'Como funciona a IA de roteamento de demandas?',
    answer: 'Quando você abre uma demanda, a IA do sistema analisa o tipo de problema e direciona automaticamente para o setor responsável: Infraestrutura → Manutenção, Comunicação → RH, Tecnologia → TI.'
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Ajuda / FAQ</h1>

      <div className="space-y-4">
        {faqData.map((item, index) => (
          <Card key={index} className="cursor-pointer" onClick={() => toggleFAQ(index)}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{item.question}</CardTitle>
                {openIndex === index ? (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
            </CardHeader>
            {openIndex === index && (
              <CardContent>
                <p className="text-muted-foreground">{item.answer}</p>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-lg">Recursos Adicionais</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted/30 rounded">
            <p className="font-medium">Tutorial em vídeo</p>
            <p className="text-sm text-muted-foreground mt-1">Em desenvolvimento — em breve teremos vídeos explicativos!</p>
          </div>
          <div className="p-4 bg-muted/30 rounded">
            <p className="font-medium">Contato da equipe de Acessibilidade</p>
            <p className="text-sm text-muted-foreground mt-1">acessibilidade@empresa.com</p>
          </div>
          <div className="p-4 bg-muted/30 rounded">
            <p className="font-medium">Política de Privacidade (LGPD completa)</p>
            <p className="text-sm text-muted-foreground mt-1">Todas as suas informações são protegidas e tratadas de acordo com a Lei Geral de Proteção de Dados.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
