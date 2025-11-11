# Instruções para Instalar FFmpeg

## Problema
Áudio PTT não chega no WhatsApp porque requer formato audio/ogg;codecs=opus.
Atualmente enviamos audio/webm;codecs=opus que não é aceito para PTT.

## Solução Implementada
✅ Código pronto para converter WebM → OGG usando FFmpeg
⚠️ FFmpeg precisa ser instalado no sistema

## Instalar FFmpeg

### Opção 1: Via Homebrew (Recomendado no macOS)

1. Abra um terminal separado

2. Instale Homebrew (se não tiver):
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```
   - Será solicitada sua senha de administrador

3. Instale FFmpeg:
```bash
brew install ffmpeg
```

4. Verifique instalação:
```bash
ffmpeg -version
```

### Opção 2: Download Binário

1. Baixe FFmpeg para macOS:
   https://evermeet.cx/ffmpeg/

2. Extraia o arquivo

3. Mova para /usr/local/bin:
```bash
sudo mv ffmpeg /usr/local/bin/
```

4. Verifique:
```bash
ffmpeg -version
```

## Após Instalar FFmpeg

1. **Reinicie o ws-bot:**
```bash
pkill -f "node.*ws-bot"
cd ws-bot
npm start
```

2. **Teste o áudio:**
   - Grave um áudio no inbox
   - Envie para um contato
   - Veja os logs: deve aparecer "✅ Conversão WebM → OGG concluída"

## Verificar Logs

```bash
tail -f ws-bot-$(date +%Y%m%d)*.log | grep -E "FFmpeg|Conversão|Enviando áudio"
```

## Status Atual

- ✅ Código implementado
- ✅ Conversão WebM → OGG pronta
- ⚠️ Aguardando instalação do FFmpeg
- ⏳ Teste pendente

