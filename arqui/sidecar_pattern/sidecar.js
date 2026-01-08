const fs = require('fs')

const LOG_FILE = '/shared/app.log'
console.log('Iniciando agente de observabilidad...')

if (!fs.existsSync(LOG_FILE)) {
  fs.writeFileSync(LOG_FILE, '')
}

fs.watchFile(LOG_FILE, { interval: 100 }, (curr, prev) => {
  if (curr.size > prev.size) {
    const buffer = Buffer.alloc(curr.size - prev.size)
    const fd = fs.openSync(LOG_FILE, 'r')
    fs.readSync(fd, buffer, 0, buffer.length, prev.size)
    fs.closeSync(fd)

    const newLog = buffer.toString()
    console.log('Sidecar ejecutado', newLog.trim())
    enviarAlaNube(newLog)
  }
})

function enviarAlaNube(data) {
  setTimeout(() => {
    console.log('Sidecar [UPLOAD]: log sincronizado', data)
  }, 2000)
}
