/**
 * Script para habilitar OAuth providers no Supabase local
 */

const https = require('https');
const http = require('http');

const SUPABASE_URL = 'http://localhost:54321';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

async function enableOAuthProviders() {
  try {
    console.log('🔧 Habilitando provedores OAuth...');
    
    // Configuração OAuth
    const oauthConfig = {
      external: {
        google: {
          enabled: true,
          client_id: 'demo-google-client-id',
          secret: 'demo-google-secret'
        },
        facebook: {
          enabled: true,
          client_id: 'demo-facebook-client-id',
          secret: 'demo-facebook-secret'
        }
      }
    };

    // Fazer requisição para atualizar configuração
    const response = await makeRequest('PATCH', '/auth/v1/settings', oauthConfig);
    
    if (response.statusCode === 200) {
      console.log('✅ OAuth providers habilitados com sucesso!');
      
      // Verificar configuração
      const verifyResponse = await makeRequest('GET', '/auth/v1/settings');
      const settings = JSON.parse(verifyResponse.data);
      
      console.log('📊 Configuração atual:');
      console.log('- Google:', settings.external?.google ? '✅ Habilitado' : '❌ Desabilitado');
      console.log('- Facebook:', settings.external?.facebook ? '✅ Habilitado' : '❌ Desabilitado');
      
    } else {
      console.error('❌ Erro ao habilitar OAuth providers:', response.statusCode);
      console.error('Response:', response.data);
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 54321,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_KEY}`
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          data: responseData
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

// Executar script
enableOAuthProviders();
