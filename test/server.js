const path = require('path')
const express = require('express')
const templates = require('../index.js')

const app = express()
const engine = templates({ views: path.resolve(__dirname, '../views') })
app.use(engine)

app.use('/', express.static(path.resolve(__dirname, 'public')))

const server = app.listen(5500, function () {
    console.log('server started on port 5500')
})

// process manager
function terminate() {
    server.close()
    console.log(`\nserver stopped\n`)
    process.exit(0)
}
process.on('SIGINT', terminate)
process.on('SIGTERM', terminate)
process.on('SIGUSR2', terminate)
