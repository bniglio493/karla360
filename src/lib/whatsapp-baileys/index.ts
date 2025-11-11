import { 
  makeWASocket, 
  useMultiFileAuthState, 
  DisconnectReason, 
  ConnectionState,
  WASocket,
  proto,
  BaileysEventMap,
  WAMessage
} from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
// import qrcode from 'qrcode-terminal'
import * as fs from 'fs'
import * as path from 'path'

// Interface para configuração do Baileys
export interface BaileysConfig {
  agentId: string
  sessionName?: string
  phoneNumber?: string
  printQRInTerminal?: boolean
  retryCount?: number
  maxRetries?: number
}

// Interface para status da conexão
export interface BaileysStatus {
  isConnected: boolean
  qrCode?: string
  phoneNumber?: string
  error?: string
  connectionState?: string
}

// Classe principal do serviço Baileys
export class BaileysService {
  private socket: WASocket | null = null
  private config: BaileysConfig
  private authState: any = null
  private isConnecting = false
  private retryCount = 0
  private qrCode: string | null = null
  private phoneNumber: string | null = null
  private connectionState: string = 'disconnected'
  private reconnectTimeout: NodeJS.Timeout | null = null
  private _isConnected = false

  // Diretório para salvar as credenciais
  private readonly CREDS_DIR = path.join(process.cwd(), 'baileys_creds')

  constructor(config: BaileysConfig) {
    this.config = {
      printQRInTerminal: true,
      retryCount: 0,
      maxRetries: 5,
      ...config
    }

    // Garantir que o diretório de credenciais existe
    this.ensureCredsDirectory()
  }

  private ensureCredsDirectory(): void {
    if (!fs.existsSync(this.CREDS_DIR)) {
      fs.mkdirSync(this.CREDS_DIR, { recursive: true })
      console.log(`📁 Diretório de credenciais criado: ${this.CREDS_DIR}`)
    }
  }

  // Função principal de conexão
  async connectToWhatsApp(): Promise<void> {
    if (this.isConnecting) {
      console.log('⚠️ Conexão já em andamento...')
      return
    }

    this.isConnecting = true
    console.log('🚀 Iniciando conexão com WhatsApp via Baileys...')

    try {
      // Carregar credenciais salvas
      const { state, saveCreds } = await useMultiFileAuthState(
        path.join(this.CREDS_DIR, this.config.agentId)
      )
      
      this.authState = state
      console.log('✅ Credenciais carregadas com sucesso')

      // Criar socket do WhatsApp
      this.socket = makeWASocket({
        auth: state,
        browser: ['Fokus360', 'Chrome', '1.0.0'],
        logger: {
          level: 'silent',
          trace: () => {},
          debug: () => {},
          info: () => {},
          warn: () => {},
          error: () => {},
          child: () => ({
            level: 'silent',
            trace: () => {},
            debug: () => {},
            info: () => {},
            warn: () => {},
            error: () => {}
          })
        },
        generateHighQualityLinkPreview: true,
        markOnlineOnConnect: true,
        syncFullHistory: false,
        fireInitQueries: true,
        connectTimeoutMs: 60_000,
        keepAliveIntervalMs: 30_000,
        retryRequestDelayMs: 250,
        maxMsgRetryCount: 5,
        defaultQueryTimeoutMs: 0,
        getMessage: async (key) => {
          return {
            conversation: 'Mensagem não encontrada'
          }
        }
      })

      // Configurar listeners de eventos
      this.setupEventListeners(saveCreds)

      console.log('✅ Socket Baileys criado com sucesso')

    } catch (error) {
      console.error('❌ Erro ao conectar com WhatsApp:', error)
      this.handleConnectionError(error)
    } finally {
      this.isConnecting = false
    }
  }

  private setupEventListeners(saveCreds: () => Promise<void>): void {
    if (!this.socket) return

    // Salvar credenciais sempre que houver atualização
    this.socket.ev.on('creds.update', saveCreds)

    // Gerenciar atualizações de conexão
    this.socket.ev.on('connection.update', (update) => {
      this.handleConnectionUpdate(update)
    })

    // QR Code será tratado no connection.update

    // Gerenciar mensagens recebidas
    this.socket.ev.on('messages.upsert', (messageUpdate) => {
      this.handleMessages(messageUpdate)
    })

    // Gerenciar presença
    this.socket.ev.on('presence.update', (presence) => {
      console.log('👤 Presença atualizada:', presence)
    })

    // Gerenciar contatos
    this.socket.ev.on('contacts.update', (contacts) => {
      console.log('📇 Contatos atualizados:', contacts.length)
    })

    // Gerenciar grupos
    this.socket.ev.on('groups.update', (groups) => {
      console.log('👥 Grupos atualizados:', groups.length)
    })

    // Gerenciar chamadas
    this.socket.ev.on('call', (call) => {
      console.log('📞 Chamada recebida:', call)
    })

    console.log('✅ Event listeners configurados')
  }

  private handleConnectionUpdate(update: Partial<ConnectionState>): void {
    const { connection, lastDisconnect, qr } = update

    console.log('🔄 Atualização de conexão:', {
      connection,
      lastDisconnect: lastDisconnect?.error?.message,
      qr: qr ? 'QR Code disponível' : 'Nenhum QR Code'
    })

    if (qr) {
      this.handleQRCode(qr)
    }

    if (connection === 'close') {
      this.handleDisconnection(lastDisconnect)
    } else if (connection === 'open') {
      this.handleSuccessfulConnection()
    }

    this.connectionState = connection || 'unknown'
  }

  private handleQRCode(qr: string): void {
    this.qrCode = qr
    console.log('📱 QR Code gerado!')
    
    if (this.config.printQRInTerminal) {
      console.log('\n' + '='.repeat(50))
      console.log('📱 ESCANEIE O QR CODE ABAIXO COM SEU WHATSAPP:')
      console.log('='.repeat(50))
      qrcode.generate(qr, { small: true })
      console.log('='.repeat(50) + '\n')
    }
  }

  private handleSuccessfulConnection(): void {
    console.log('✅ Conectado com sucesso ao WhatsApp!')
    this._isConnected = true
    this.qrCode = null
    this.retryCount = 0

    // Obter informações do usuário
    if (this.socket?.user) {
      this.phoneNumber = this.socket.user.id.split(':')[0]
      console.log(`📱 Número do telefone: ${this.phoneNumber}`)
      console.log(`👤 Nome: ${this.socket.user.name || 'Não informado'}`)
    }
  }

  private handleDisconnection(lastDisconnect: any): void {
    console.log('❌ Desconectado do WhatsApp')
    this._isConnected = false
    this.phoneNumber = null

    const shouldReconnect = lastDisconnect?.error instanceof Boom
      ? lastDisconnect.error.output.statusCode !== DisconnectReason.loggedOut
      : true

    if (shouldReconnect && this.retryCount < this.config.maxRetries!) {
      this.retryCount++
      const delay = Math.min(1000 * Math.pow(2, this.retryCount), 30000) // Backoff exponencial, máximo 30s
      
      console.log(`🔄 Tentando reconectar em ${delay}ms... (tentativa ${this.retryCount}/${this.config.maxRetries})`)
      
      this.reconnectTimeout = setTimeout(() => {
        this.connectToWhatsApp()
      }, delay)
    } else {
      console.log('❌ Máximo de tentativas de reconexão atingido ou logout forçado')
      this.retryCount = 0
    }
  }

  private handleConnectionError(error: any): void {
    console.error('❌ Erro de conexão:', error)
    this._isConnected = false
    this.phoneNumber = null
    this.connectionState = 'error'
  }

  private handleMessages(messageUpdate: BaileysEventMap['messages.upsert']): void {
    const { messages, type } = messageUpdate

    if (type !== 'notify') return

    for (const message of messages) {
      this.processMessage(message)
    }
  }

  private async processMessage(message: WAMessage): Promise<void> {
    try {
      const messageText = this.extractMessageText(message)
      if (!messageText) return

      const from = message.key.remoteJid
      if (!from) return

      console.log(`📨 Mensagem recebida de ${from}: ${messageText}`)

      // Exemplo funcional: responder a mensagens que contenham "Olá"
      if (messageText.toLowerCase().includes('olá') || messageText.toLowerCase().includes('ola')) {
        await this.sendMessage(from, 'Olá! Este é o novo bot Baileys! 🚀')
      }

      // Aqui você pode adicionar mais lógica de processamento de mensagens
      // Por exemplo, integração com IA, CRM, etc.

    } catch (error) {
      console.error('❌ Erro ao processar mensagem:', error)
    }
  }

  private extractMessageText(message: WAMessage): string | null {
    const messageText = message.message?.conversation ||
                      message.message?.extendedTextMessage?.text ||
                      message.message?.imageMessage?.caption ||
                      message.message?.videoMessage?.caption ||
                      message.message?.documentMessage?.caption

    return messageText || null
  }

  // Método para enviar mensagem
  async sendMessage(to: string, text: string): Promise<void> {
    if (!this.socket || !this._isConnected) {
      throw new Error('Socket não está conectado')
    }

    try {
      await this.socket.sendMessage(to, { text })
      console.log(`✅ Mensagem enviada para ${to}: ${text}`)
    } catch (error) {
      console.error('❌ Erro ao enviar mensagem:', error)
      throw error
    }
  }

  // Método para obter status da conexão
  getStatus(): BaileysStatus {
    return {
      isConnected: this._isConnected,
      qrCode: this.qrCode || undefined,
      phoneNumber: this.phoneNumber || undefined,
      connectionState: this.connectionState,
      error: this.connectionState === 'error' ? 'Erro de conexão' : undefined
    }
  }

  // Método para desconectar
  async disconnect(): Promise<void> {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout)
      this.reconnectTimeout = null
    }

    if (this.socket) {
      await this.socket.logout()
      this.socket = null
    }

    this._isConnected = false
    this.phoneNumber = null
    this.connectionState = 'disconnected'
    console.log('🔌 Desconectado do WhatsApp')
  }

  // Método para limpar credenciais (logout completo)
  async clearCredentials(): Promise<void> {
    const credsPath = path.join(this.CREDS_DIR, this.config.agentId)
    
    if (fs.existsSync(credsPath)) {
      fs.rmSync(credsPath, { recursive: true, force: true })
      console.log('🗑️ Credenciais removidas')
    }

    await this.disconnect()
  }

  // Getter para verificar se está conectado
  get isConnected(): boolean {
    return this._isConnected
  }
}

// Singleton para gerenciar múltiplas instâncias
class BaileysManager {
  private instances: Map<string, BaileysService> = new Map()

  async getInstance(agentId: string, config?: Partial<BaileysConfig>): Promise<BaileysService> {
    if (this.instances.has(agentId)) {
      return this.instances.get(agentId)!
    }

    const service = new BaileysService({
      agentId,
      ...config
    })

    this.instances.set(agentId, service)
    return service
  }

  async stopInstance(agentId: string): Promise<void> {
    const instance = this.instances.get(agentId)
    if (instance) {
      await instance.disconnect()
      this.instances.delete(agentId)
    }
  }

  async stopAll(): Promise<void> {
    const instances = Array.from(this.instances.entries())
    for (const [agentId, instance] of instances) {
      await instance.disconnect()
    }
    this.instances.clear()
  }

  getInstanceStatus(agentId: string): BaileysStatus | null {
    const instance = this.instances.get(agentId)
    return instance ? instance.getStatus() : null
  }
}

// Exportar singleton
export const baileysManager = new BaileysManager()

// Função de conveniência para conectar
export async function connectToWhatsApp(agentId: string, config?: Partial<BaileysConfig>): Promise<BaileysService> {
  const service = await baileysManager.getInstance(agentId, config)
  await service.connectToWhatsApp()
  return service
}

// Função de conveniência para obter status
export function getBaileysStatus(agentId: string): BaileysStatus | null {
  return baileysManager.getInstanceStatus(agentId)
}

// Função de conveniência para desconectar
export async function disconnectBaileys(agentId: string): Promise<void> {
  await baileysManager.stopInstance(agentId)
}

// Função de conveniência para limpar credenciais
export async function clearBaileysCredentials(agentId: string): Promise<void> {
  const instance = baileysManager['instances'].get(agentId)
  if (instance) {
    await instance.clearCredentials()
  }
}
