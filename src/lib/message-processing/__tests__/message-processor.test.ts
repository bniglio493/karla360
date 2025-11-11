/**
 * Tests for MessageProcessor
 */

import { MessageProcessor } from '../message-processor'
import { IncomingMessage, OutgoingMessage } from '@/types/message-processing'

// Mock Supabase
jest.mock('@/lib/supabase/server', () => ({
  createServiceClient: () => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            eq: jest.fn(() => ({
              order: jest.fn(() => ({
                limit: jest.fn(() => ({
                  single: jest.fn(() => ({
                    data: null,
                    error: null
                  }))
                }))
              }))
            }))
          }))
        }))
      }))
    }))
  }))
}))

describe('MessageProcessor', () => {
  let messageProcessor: MessageProcessor

  beforeEach(() => {
    messageProcessor = new MessageProcessor()
  })

  describe('processIncomingMessage', () => {
    it('should process a valid incoming message', async () => {
      const message: IncomingMessage = {
        id: 'test-message-1',
        content: 'Olá, gostaria de saber mais sobre os produtos',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        external_id: 'ext-1',
        thread_id: 'thread-1',
        created_at: new Date().toISOString()
      }

      const result = await messageProcessor.processIncomingMessage(message)

      expect(result).toBeDefined()
      expect(result.id).toBe(message.id)
      expect(result.content).toBe(message.content)
      expect(result.contact_id).toBe(message.contact_id)
      expect(result.channel).toBe(message.channel)
      expect(result.ai_insights).toBeDefined()
      expect(result.ai_insights?.confidence).toBeGreaterThanOrEqual(0)
      expect(result.ai_insights?.should_escalate).toBeDefined()
    })

    it('should detect escalation keywords', async () => {
      const message: IncomingMessage = {
        id: 'test-message-2',
        content: 'Preciso falar com um atendente',
        channel: 'WHATSAPP',
        contact_id: 'contact-2',
        created_at: new Date().toISOString()
      }

      const result = await messageProcessor.processIncomingMessage(message)

      expect(result.ai_insights?.should_escalate).toBe(true)
    })

    it('should throw error for invalid message', async () => {
      const invalidMessage = {
        id: '',
        content: '',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        created_at: new Date().toISOString()
      } as IncomingMessage

      await expect(
        messageProcessor.processIncomingMessage(invalidMessage)
      ).rejects.toThrow('Message content is required')
    })
  })

  describe('processOutgoingMessage', () => {
    it('should process a valid outgoing message', async () => {
      const message: OutgoingMessage = {
        content: 'Obrigado pelo seu interesse!',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        agent_id: 'agent-1'
      }

      const result = await messageProcessor.processOutgoingMessage(message)

      expect(result).toBeDefined()
      expect(result.content).toBe(message.content)
      expect(result.contact_id).toBe(message.contact_id)
      expect(result.agent_id).toBe(message.agent_id)
      expect(result.id).toBeDefined()
    })

    it('should throw error for invalid outgoing message', async () => {
      const invalidMessage = {
        content: '',
        channel: 'WHATSAPP',
        contact_id: 'contact-1'
      } as OutgoingMessage

      await expect(
        messageProcessor.processOutgoingMessage(invalidMessage)
      ).rejects.toThrow('Message content is required')
    })
  })

  describe('sentiment analysis', () => {
    it('should detect positive sentiment', async () => {
      const message: IncomingMessage = {
        id: 'test-positive',
        content: 'Muito obrigado, excelente atendimento!',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        created_at: new Date().toISOString()
      }

      const result = await messageProcessor.processIncomingMessage(message)
      expect(result.ai_insights?.sentiment).toBe('positive')
    })

    it('should detect negative sentiment', async () => {
      const message: IncomingMessage = {
        id: 'test-negative',
        content: 'Péssimo atendimento, muito ruim',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        created_at: new Date().toISOString()
      }

      const result = await messageProcessor.processIncomingMessage(message)
      expect(result.ai_insights?.sentiment).toBe('negative')
    })

    it('should detect neutral sentiment', async () => {
      const message: IncomingMessage = {
        id: 'test-neutral',
        content: 'Gostaria de informações sobre o produto',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        created_at: new Date().toISOString()
      }

      const result = await messageProcessor.processIncomingMessage(message)
      expect(result.ai_insights?.sentiment).toBe('neutral')
    })
  })

  describe('intent detection', () => {
    it('should detect pricing inquiry intent', async () => {
      const message: IncomingMessage = {
        id: 'test-pricing',
        content: 'Qual o preço do produto?',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        created_at: new Date().toISOString()
      }

      const result = await messageProcessor.processIncomingMessage(message)
      expect(result.ai_insights?.intent).toBe('pricing_inquiry')
    })

    it('should detect technical support intent', async () => {
      const message: IncomingMessage = {
        id: 'test-support',
        content: 'O produto não está funcionando',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        created_at: new Date().toISOString()
      }

      const result = await messageProcessor.processIncomingMessage(message)
      expect(result.ai_insights?.intent).toBe('technical_support')
    })
  })
})

