const fs = require('fs')
const http = require('http')

const LOG_FILE = '/shared/app.log'

const server = http.createServer((req, res) => {
  if (req.url === '/pedido') {
    const id = Math.floor(Math.random() * 1000)

    const logEntry = `[${new Date().toLocaleDateString()} PEDIDO #${id}: Procesado correctamente]`

    fs.appendFileSync(LOG_FILE, logEntry)
    console.log('App: Escribí en disco local')
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ status: 'ok', id: id }))
  }
})

server.listen(3000, () => {
  console.log('App lista en puerto 3000')
})
