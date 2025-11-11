// Configuração para desabilitar bufferutil e evitar conflitos
process.env.WS_NO_BUFFER_UTIL = 'true'
process.env.WS_NO_UTF_8_VALIDATE = 'true'

// Monkey patch mais agressivo para desabilitar bufferutil
const Module = require('module')
const originalRequire = Module.prototype.require

Module.prototype.require = function(id) {
  if (id === 'bufferutil') {
    return {
      mask: (data, mask) => data,
      unmask: (data, mask) => data
    }
  }
  if (id === 'utf-8-validate') {
    return {
      isValidUTF8: () => true
    }
  }
  return originalRequire.call(this, id)
}

// Também patchar require global
const globalRequire = require
global.require = function(id) {
  if (id === 'bufferutil') {
    return {
      mask: (data, mask) => data,
      unmask: (data, mask) => data
    }
  }
  if (id === 'utf-8-validate') {
    return {
      isValidUTF8: () => true
    }
  }
  return globalRequire(id)
}
