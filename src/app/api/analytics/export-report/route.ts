import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    // Verificar autenticação
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { organizationId, reportType, format, dateRange = 'week' } = await request.json();

    if (!organizationId || !reportType || !format) {
      return NextResponse.json({ 
        error: 'Parâmetros obrigatórios: organizationId, reportType, format' 
      }, { status: 400 });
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

    let reportData: any;
    let filename: string;

    switch (reportType) {
      case 'metrics':
        reportData = await generateMetricsReport(supabase, organizationId, startDate);
        filename = `whatsapp-metrics-${dateRange}-${now.toISOString().split('T')[0]}`;
        break;
      
      case 'agent-performance':
        reportData = await generateAgentPerformanceReport(supabase, organizationId, startDate);
        filename = `agent-performance-${dateRange}-${now.toISOString().split('T')[0]}`;
        break;
      
      case 'sentiment-analysis':
        reportData = await generateSentimentReport(supabase, organizationId, startDate);
        filename = `sentiment-analysis-${dateRange}-${now.toISOString().split('T')[0]}`;
        break;
      
      case 'conversations':
        reportData = await generateConversationsReport(supabase, organizationId, startDate);
        filename = `conversations-${dateRange}-${now.toISOString().split('T')[0]}`;
        break;
      
      case 'messages-detail':
        reportData = await generateMessagesDetailReport(supabase, organizationId, startDate);
        filename = `messages-detail-${dateRange}-${now.toISOString().split('T')[0]}`;
        break;
      
      default:
        return NextResponse.json({ error: 'Tipo de relatório não suportado' }, { status: 400 });
    }

    // Gerar arquivo baseado no formato
    let fileContent: string;
    let contentType: string;

    switch (format) {
      case 'csv':
        fileContent = convertToCSV(reportData);
        contentType = 'text/csv';
        filename += '.csv';
        break;
      
      case 'excel':
        // Para Excel, vamos gerar CSV por simplicidade
        fileContent = convertToCSV(reportData);
        contentType = 'text/csv';
        filename += '.csv';
        break;
      
      case 'pdf':
        fileContent = generatePDFContent(reportData, reportType);
        contentType = 'text/html'; // Simulando PDF com HTML
        filename += '.html';
        break;
      
      default:
        return NextResponse.json({ error: 'Formato não suportado' }, { status: 400 });
    }

    return new NextResponse(fileContent, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error('Erro ao exportar relatório:', error);
    return NextResponse.json(
      { 
        error: 'Erro ao exportar relatório',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    );
  }
}

// Funções auxiliares para gerar relatórios
async function generateMetricsReport(supabase: any, organizationId: string, startDate: Date) {
  const { data: messages } = await supabase
    .from('messages')
    .select('id, created_at, direction, whatsapp_metadata')
    .eq('organization_id', organizationId)
    .eq('channel', 'WHATSAPP')
    .gte('created_at', startDate.toISOString());

  const totalMessages = messages?.length || 0;
  const messagesReceived = messages?.filter(m => m.direction === 'INBOUND').length || 0;
  const messagesSent = messages?.filter(m => m.direction === 'OUTBOUND').length || 0;

  return {
    title: 'Relatório de Métricas WhatsApp',
    period: `${startDate.toLocaleDateString()} - ${new Date().toLocaleDateString()}`,
    data: {
      totalMessages,
      messagesReceived,
      messagesSent,
      averagePerDay: Math.round(totalMessages / Math.max(1, Math.ceil((Date.now() - startDate.getTime()) / (1000 * 60 * 60 * 24))))
    }
  };
}

async function generateAgentPerformanceReport(supabase: any, organizationId: string, startDate: Date) {
  const { data: agents } = await supabase
    .from('ai_agents')
    .select('id, name')
    .eq('organization_id', organizationId);

  const agentPerformance = [];

  for (const agent of agents || []) {
    const { data: messages } = await supabase
      .from('messages')
      .select('id, created_at, direction')
      .eq('organization_id', organizationId)
      .eq('agent_id', agent.id)
      .eq('channel', 'WHATSAPP')
      .gte('created_at', startDate.toISOString());

    agentPerformance.push({
      agentId: agent.id,
      agentName: agent.name,
      totalMessages: messages?.length || 0,
      messagesReceived: messages?.filter(m => m.direction === 'INBOUND').length || 0,
      messagesSent: messages?.filter(m => m.direction === 'OUTBOUND').length || 0,
    });
  }

  return {
    title: 'Relatório de Performance dos Agentes',
    period: `${startDate.toLocaleDateString()} - ${new Date().toLocaleDateString()}`,
    data: agentPerformance
  };
}

async function generateSentimentReport(supabase: any, organizationId: string, startDate: Date) {
  const { data: messages } = await supabase
    .from('messages')
    .select('id, content, created_at, direction')
    .eq('organization_id', organizationId)
    .eq('channel', 'WHATSAPP')
    .eq('direction', 'INBOUND')
    .gte('created_at', startDate.toISOString());

  // Análise simples de sentimento
  const positiveWords = ['obrigado', 'obrigada', 'perfeito', 'excelente', 'ótimo', 'bom'];
  const negativeWords = ['ruim', 'péssimo', 'terrível', 'horrível', 'problema'];

  let positive = 0;
  let negative = 0;
  let neutral = 0;

  messages?.forEach(msg => {
    const text = msg.content.toLowerCase();
    const hasPositive = positiveWords.some(word => text.includes(word));
    const hasNegative = negativeWords.some(word => text.includes(word));
    
    if (hasPositive && !hasNegative) positive++;
    else if (hasNegative && !hasPositive) negative++;
    else neutral++;
  });

  return {
    title: 'Relatório de Análise de Sentimentos',
    period: `${startDate.toLocaleDateString()} - ${new Date().toLocaleDateString()}`,
    data: {
      totalMessages: messages?.length || 0,
      positive,
      negative,
      neutral,
      positivePercentage: messages?.length ? ((positive / messages.length) * 100).toFixed(1) : 0,
      negativePercentage: messages?.length ? ((negative / messages.length) * 100).toFixed(1) : 0,
    }
  };
}

async function generateConversationsReport(supabase: any, organizationId: string, startDate: Date) {
  const { data: conversations } = await supabase
    .from('messages')
    .select(`
      id, 
      content, 
      created_at, 
      direction,
      contact_id,
      contacts!inner(name, phone)
    `)
    .eq('organization_id', organizationId)
    .eq('channel', 'WHATSAPP')
    .gte('created_at', startDate.toISOString())
    .order('created_at', { ascending: true });

  return {
    title: 'Relatório de Conversas',
    period: `${startDate.toLocaleDateString()} - ${new Date().toLocaleDateString()}`,
    data: conversations || []
  };
}

async function generateMessagesDetailReport(supabase: any, organizationId: string, startDate: Date) {
  const { data: messages } = await supabase
    .from('messages')
    .select(`
      id, 
      content, 
      created_at, 
      direction,
      contact_id,
      agent_id,
      whatsapp_metadata,
      contacts!inner(name, phone),
      ai_agents!inner(name)
    `)
    .eq('organization_id', organizationId)
    .eq('channel', 'WHATSAPP')
    .gte('created_at', startDate.toISOString())
    .order('created_at', { ascending: false });

  return {
    title: 'Relatório Detalhado de Mensagens',
    period: `${startDate.toLocaleDateString()} - ${new Date().toLocaleDateString()}`,
    data: messages || []
  };
}

function convertToCSV(data: any): string {
  if (Array.isArray(data.data)) {
    // Para arrays de dados
    const headers = Object.keys(data.data[0] || {});
    const csvHeaders = headers.join(',');
    const csvRows = data.data.map((row: any) => 
      headers.map(header => `"${(row[header] || '').toString().replace(/"/g, '""')}"`).join(',')
    );
    
    return [csvHeaders, ...csvRows].join('\n');
  } else {
    // Para objetos simples
    const headers = Object.keys(data.data);
    const values = Object.values(data.data);
    return [headers.join(','), values.join(',')].join('\n');
  }
}

function generatePDFContent(data: any, reportType: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${data.title}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .header { text-align: center; margin-bottom: 30px; }
        .title { font-size: 24px; font-weight: bold; color: #333; }
        .period { font-size: 14px; color: #666; margin-top: 5px; }
        .content { margin-top: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .summary { background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="title">${data.title}</div>
        <div class="period">Período: ${data.period}</div>
      </div>
      <div class="content">
        ${generatePDFTable(data, reportType)}
      </div>
    </body>
    </html>
  `;
}

function generatePDFTable(data: any, reportType: string): string {
  if (Array.isArray(data.data)) {
    const headers = Object.keys(data.data[0] || {});
    const tableHeaders = headers.map(h => `<th>${h}</th>`).join('');
    const tableRows = data.data.map((row: any) => 
      `<tr>${headers.map(h => `<td>${(row[h] || '').toString()}</td>`).join('')}</tr>`
    ).join('');
    
    return `
      <table>
        <thead><tr>${tableHeaders}</tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    `;
  } else {
    const summaryItems = Object.entries(data.data).map(([key, value]) => 
      `<div><strong>${key}:</strong> ${value}</div>`
    ).join('');
    
    return `<div class="summary">${summaryItems}</div>`;
  }
}
