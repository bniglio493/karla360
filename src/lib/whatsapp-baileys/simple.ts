import { 
  makeWASocket, 
  useMultiFileAuthState, 
  DisconnectReason, 
  ConnectionState,
  WASocket,
  BaileysEventMap,
  WAMessage
} from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
// import qrcode from 'qrcode-terminal'
import * as fs from 'fs'
import * as path from 'path'

// Interface simplificada
export interface SimpleBaileysConfig {
  agentId: string
  sessionName?: string
}

export interface SimpleBaileysStatus {
  isConnected: boolean
  qrCode?: string
  phoneNumber?: string
  connectionState?: string
  error?: string
}

// Classe simplificada do Baileys
export class SimpleBaileysService {
  private socket: WASocket | null = null
  private config: SimpleBaileysConfig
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

  constructor(config: SimpleBaileysConfig) {
    this.config = config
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

      // Criar socket do WhatsApp com configuração mínima
      this.socket = makeWASocket({
        auth: state,
        browser: ['Fokus360', 'Chrome', '1.0.0'],
        logger: {
          level: 'silent'
        },
        printQRInTerminal: true,
        generateHighQualityLinkPreview: true,
        markOnlineOnConnect: true,
        syncFullHistory: false,
        fireInitQueries: true,
        connectTimeoutMs: 60_000,
        keepAliveIntervalMs: 30_000,
        retryRequestDelayMs: 250,
        maxMsgRetryCount: 5,
        defaultQueryTimeoutMs: 0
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

    // Gerenciar mensagens recebidas
    this.socket.ev.on('messages.upsert', (messageUpdate) => {
      this.handleMessages(messageUpdate)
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
    
    console.log('\n' + '='.repeat(50))
    console.log('📱 ESCANEIE O QR CODE ABAIXO COM SEU WHATSAPP:')
    console.log('='.repeat(50))
    qrcode.generate(qr, { small: true })
    console.log('='.repeat(50) + '\n')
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

    if (shouldReconnect && this.retryCount < 3) {
      this.retryCount++
      const delay = Math.min(1000 * Math.pow(2, this.retryCount), 10000) // Backoff exponencial, máximo 10s
      
      console.log(`🔄 Tentando reconectar em ${delay}ms... (tentativa ${this.retryCount}/3)`)
      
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
  getStatus(): SimpleBaileysStatus {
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
class SimpleBaileysManager {
  private instances: Map<string, SimpleBaileysService> = new Map()

  async getInstance(agentId: string, config?: Partial<SimpleBaileysConfig>): Promise<SimpleBaileysService> {
    if (this.instances.has(agentId)) {
      return this.instances.get(agentId)!
    }

    const service = new SimpleBaileysService({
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

  getInstanceStatus(agentId: string): SimpleBaileysStatus | null {
    const instance = this.instances.get(agentId)
    return instance ? instance.getStatus() : null
  }
}

// Exportar singleton
export const simpleBaileysManager = new SimpleBaileysManager()

// Função de conveniência para conectar
export async function connectToWhatsAppSimple(agentId: string, config?: Partial<SimpleBaileysConfig>): Promise<SimpleBaileysService> {
  const service = await simpleBaileysManager.getInstance(agentId, config)
  await service.connectToWhatsApp()
  return service
}

// Função de conveniência para obter status
export function getSimpleBaileysStatus(agentId: string): SimpleBaileysStatus | null {
  return simpleBaileysManager.getInstanceStatus(agentId)
}

// Função de conveniência para desconectar
export async function disconnectSimpleBaileys(agentId: string): Promise<void> {
  await simpleBaileysManager.stopInstance(agentId)
}

// Função de conveniência para limpar credenciais
export async function clearSimpleBaileysCredentials(agentId: string): Promise<void> {
  const instance = simpleBaileysManager['instances'].get(agentId)
  if (instance) {
    await instance.clearCredentials()
  }
}
