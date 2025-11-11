import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';

/**
 * API para limpar sessões físicas do WhatsApp
 * Remove pastas de sessão armazenadas localmente
 */
export async function POST(request: NextRequest) {
  try {
    const results = {
      sessionsCleared: 0,
      errors: [] as string[]
    };

    console.log('🧹 Limpando sessões físicas do WhatsApp...');

    const sessionPaths = [
      path.join(process.cwd(), 'baileys_session'),
      path.join(process.cwd(), 'whatsapp_sessions'),
      path.join(process.cwd(), '.wwebjs_auth'),
      path.join(process.cwd(), '.wwebjs_cache'),
      path.join(process.cwd(), 'sessions'),
      path.join(process.cwd(), '.wwebjs'),
    ];

    // Também buscar subdiretórios relacionados
    const baseDir = process.cwd();
    try {
      const entries = fs.readdirSync(baseDir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory()) {
          const dirName = entry.name.toLowerCase();
          if (dirName.includes('whatsapp') || dirName.includes('baileys') || dirName.includes('wwebjs') || dirName.includes('session')) {
            sessionPaths.push(path.join(baseDir, entry.name));
          }
        }
      }
    } catch (err) {
      console.warn('⚠️ Erro ao listar diretórios:', err);
    }

    // Remover sessões duplicadas
    const uniquePaths = [...new Set(sessionPaths)];

    for (const sessionPath of uniquePaths) {
      try {
        if (fs.existsSync(sessionPath)) {
          fs.rmSync(sessionPath, { recursive: true, force: true });
          results.sessionsCleared++;
          console.log(`✅ Sessão removida: ${sessionPath}`);
        }
      } catch (fsErr) {
        const errorMsg = fsErr instanceof Error ? fsErr.message : 'Erro desconhecido';
        results.errors.push(`Erro ao limpar sessão ${sessionPath}: ${errorMsg}`);
        console.error(`❌ Erro ao limpar sessão ${sessionPath}:`, fsErr);
      }
    }

    console.log(`✅ Limpeza de sessões concluída! ${results.sessionsCleared} sessões removidas.`);

    return NextResponse.json({
      ok: true,
      message: `Sessões físicas limpas com sucesso`,
      results: {
        sessionsCleared: results.sessionsCleared,
        errors: results.errors.length > 0 ? results.errors : undefined
      }
    });

  } catch (error) {
    console.error('❌ Erro crítico na limpeza de sessões:', error);
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

