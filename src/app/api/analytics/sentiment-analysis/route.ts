import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

// Função simples de análise de sentimento (em produção, use uma API especializada)
function analyzeSentiment(text: string): { sentiment: 'positive' | 'neutral' | 'negative'; score: number } {
  const positiveWords = [
    'obrigado', 'obrigada', 'perfeito', 'excelente', 'ótimo', 'bom', 'bem', 'legal',
    'fantástico', 'maravilhoso', 'incrível', 'amor', 'adoro', 'gostei', 'satisfeito',
    'feliz', 'alegre', 'content', 'gratidão', 'parabéns', 'sucesso', 'ótima', 'boa',
    'top', 'show', 'demais', 'sensacional', 'magnífico', 'espetacular', 'formidável'
  ];

  const negativeWords = [
    'ruim', 'péssimo', 'terrível', 'horrível', 'odio', 'odeio', 'raiva', 'irritado',
    'frustrado', 'decepcionado', 'triste', 'chateado', 'nervoso', 'ansioso', 'preocupado',
    'problema', 'erro', 'falha', 'defeito', 'quebrado', 'não funciona', 'lento', 'demorado',
    'caro', 'caríssimo', 'inútil', 'desperdício', 'perda', 'fracasso', 'desastre'
  ];

  const words = text.toLowerCase().split(/\s+/);
  let positiveCount = 0;
  let negativeCount = 0;

  words.forEach(word => {
    if (positiveWords.includes(word)) {
      positiveCount++;
    }
    if (negativeWords.includes(word)) {
      negativeCount++;
    }
  });

  const totalWords = words.length;
  const positiveScore = positiveCount / totalWords;
  const negativeScore = negativeCount / totalWords;

  if (positiveScore > negativeScore && positiveScore > 0.1) {
    return { sentiment: 'positive', score: positiveScore };
  } else if (negativeScore > positiveScore && negativeScore > 0.1) {
    return { sentiment: 'negative', score: negativeScore };
  } else {
    return { sentiment: 'neutral', score: 0.5 };
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    // Verificar autenticação
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    // Obter parâmetros
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');
    const dateRange = searchParams.get('dateRange') || 'week';

    if (!organizationId) {
      return NextResponse.json({ error: 'Organization ID é obrigatório' }, { status: 400 });
    }

    // Calcular datas baseadas no período
    const now = new Date();
    let startDate: Date;
    
    switch (dateRange) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    // 1. Buscar mensagens recebidas (apenas mensagens dos clientes)
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select(`
        id, 
        content, 
        created_at, 
        contact_id,
        agent_id,
        contacts!inner(name, phone)
      `)
      .eq('organization_id', organizationId)
      .eq('channel', 'WHATSAPP')
      .eq('direction', 'INBOUND')
      .gte('created_at', startDate.toISOString())
      .not('content', 'is', null);

    if (messagesError) throw messagesError;

    if (!messages || messages.length === 0) {
      return NextResponse.json({
        success: true,
        sentiment: {
          overall: { positive: 0, neutral: 0, negative: 0, total: 0 },
          trends: [],
          topPositive: [],
          topNegative: [],
          byAgent: [],
          keywords: { positive: [], negative: [] }
        },
        dateRange,
        generatedAt: new Date().toISOString()
      });
    }

    // 2. Analisar sentimento de cada mensagem
    const sentimentResults = messages.map(msg => {
      const analysis = analyzeSentiment(msg.content);
      return {
        ...msg,
        sentiment: analysis.sentiment,
        score: analysis.score
      };
    });

    // 3. Calcular resumo geral
    const overall = {
      positive: sentimentResults.filter(r => r.sentiment === 'positive').length,
      neutral: sentimentResults.filter(r => r.sentiment === 'neutral').length,
      negative: sentimentResults.filter(r => r.sentiment === 'negative').length,
      total: sentimentResults.length
    };

    // 4. Calcular tendências por dia
    const trendsMap = new Map<string, { positive: number; neutral: number; negative: number }>();
    
    sentimentResults.forEach(result => {
      const date = new Date(result.created_at).toISOString().split('T')[0];
      if (!trendsMap.has(date)) {
        trendsMap.set(date, { positive: 0, neutral: 0, negative: 0 });
      }
      const dayData = trendsMap.get(date)!;
      dayData[result.sentiment]++;
    });

    const trends = Array.from(trendsMap.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // 5. Top mensagens positivas e negativas
    const topPositive = sentimentResults
      .filter(r => r.sentiment === 'positive')
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(r => ({
        message: r.content,
        score: r.score,
        contact: (r as any).contacts?.name || (r as any).contacts?.phone || 'Desconhecido',
        timestamp: r.created_at
      }));

    const topNegative = sentimentResults
      .filter(r => r.sentiment === 'negative')
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(r => ({
        message: r.content,
        score: r.score,
        contact: (r as any).contacts?.name || (r as any).contacts?.phone || 'Desconhecido',
        timestamp: r.created_at
      }));

    // 6. Análise por agente
    const agentMap = new Map<string, {
      agentId: string;
      agentName: string;
      positive: number;
      neutral: number;
      negative: number;
      totalScore: number;
      count: number;
    }>();

    sentimentResults.forEach(result => {
      if (!result.agent_id) return;
      
      if (!agentMap.has(result.agent_id)) {
        agentMap.set(result.agent_id, {
          agentId: result.agent_id,
          agentName: `Agente ${result.agent_id.slice(0, 8)}`,
          positive: 0,
          neutral: 0,
          negative: 0,
          totalScore: 0,
          count: 0
        });
      }

      const agentData = agentMap.get(result.agent_id)!;
      agentData[result.sentiment]++;
      agentData.totalScore += result.score;
      agentData.count++;
    });

    // Buscar nomes dos agentes
    const agentIds = Array.from(agentMap.keys());
    if (agentIds.length > 0) {
      const { data: agents } = await supabase
        .from('ai_agents')
        .select('id, name')
        .in('id', agentIds);

      agents?.forEach(agent => {
        const agentData = agentMap.get(agent.id);
        if (agentData) {
          agentData.agentName = agent.name;
        }
      });
    }

    const byAgent = Array.from(agentMap.values()).map(agent => ({
      agentId: agent.agentId,
      agentName: agent.agentName,
      positive: agent.positive,
      neutral: agent.neutral,
      negative: agent.negative,
      averageScore: agent.count > 0 ? agent.totalScore / agent.count : 0
    }));

    // 7. Palavras-chave
    const positiveWords = new Map<string, number>();
    const negativeWords = new Map<string, number>();

    sentimentResults.forEach(result => {
      const words = result.content.toLowerCase().split(/\s+/);
      words.forEach(word => {
        if (word.length > 3) { // Ignorar palavras muito curtas
          if (result.sentiment === 'positive') {
            positiveWords.set(word, (positiveWords.get(word) || 0) + 1);
          } else if (result.sentiment === 'negative') {
            negativeWords.set(word, (negativeWords.get(word) || 0) + 1);
          }
        }
      });
    });

    const keywords = {
      positive: Array.from(positiveWords.entries())
        .map(([word, count]) => ({ word, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20),
      negative: Array.from(negativeWords.entries())
        .map(([word, count]) => ({ word, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20)
    };

    const sentiment = {
      overall,
      trends,
      topPositive,
      topNegative,
      byAgent,
      keywords
    };

    return NextResponse.json({
      success: true,
      sentiment,
      dateRange,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro ao analisar sentimentos:', error);
    return NextResponse.json(
      { 
        error: 'Erro ao analisar sentimentos',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    );
  }
}
