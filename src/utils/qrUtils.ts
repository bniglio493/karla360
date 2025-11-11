/**
 * Utilitários para geração e renderização de QR Codes
 */

import QRCode from 'qrcode'

export interface QRCodeOptions {
  width?: number
  height?: number
  margin?: number
  color?: {
    dark?: string
    light?: string
  }
}

/**
 * Desenha um QR Code no Canvas usando a biblioteca qrcode
 * @param canvas - Elemento canvas onde desenhar
 * @param data - Dados para gerar o QR Code
 * @param options - Opções de renderização
 */
export function drawQRCode(
  canvas: HTMLCanvasElement, 
  data: string, 
  options: QRCodeOptions = {}
): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const {
        width = 256,
        height = 256,
        margin = 4,
        color = { dark: '#000000', light: '#FFFFFF' }
      } = options

      // Configurar canvas
      canvas.width = width
      canvas.height = height
      
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Não foi possível obter contexto 2D do canvas'))
        return
      }

      // Limpar canvas
      ctx.fillStyle = color.light
      ctx.fillRect(0, 0, width, height)

      // Usar a biblioteca qrcode para gerar o QR Code
      QRCode.toCanvas(canvas, data, {
        width: width - margin * 2,
        margin: margin,
        color: {
          dark: color.dark,
          light: color.light
        },
        errorCorrectionLevel: 'M'
      }, (error) => {
        if (error) {
          reject(error)
        } else {
          resolve()
        }
      })

    } catch (error) {
      reject(error)
    }
  })
}


/**
 * Salva QR Code no localStorage
 */
export function saveQRToStorage(data: string): void {
  try {
    localStorage.setItem('lastQR', data)
  } catch (error) {
    console.warn('Erro ao salvar QR no localStorage:', error)
  }
}

/**
 * Recupera QR Code do localStorage
 */
export function getQRFromStorage(): string | null {
  try {
    return localStorage.getItem('lastQR')
  } catch (error) {
    console.warn('Erro ao recuperar QR do localStorage:', error)
    return null
  }
}

/**
 * Limpa QR Code do localStorage
 */
export function clearQRFromStorage(): void {
  try {
    localStorage.removeItem('lastQR')
  } catch (error) {
    console.warn('Erro ao limpar QR do localStorage:', error)
  }
}
