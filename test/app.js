const assert = require('assert')

describe('templates', function () {
    const express = require('express')
    const templates = require('../index.js')

    const app = express()
    const engine = templates({ views: './views' })
    app.use(engine)
    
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

    it('list views', async function () {
        const url = new URL(`views`, 'http://localhost:5500')
        const resp = await fetch(url)
        if (!resp.ok) {
            const errorHtml = await resp.text()
            console.log(errorHtml)
        }
        const json = await resp.json()
        assert.strictEqual(json.length, 1)
        assert.strictEqual(json[0], '/views/test.ejs')
    })

    it('render ejs', async function () {
        const url = new URL(`views/test.ejs`, 'http://localhost:5500')
        const resp = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ test: 1 })
        })
        if (!resp.ok) {
            const errorHtml = await resp.text()
            console.log(errorHtml)
        }
        const html = await resp.text()
        assert.strictEqual(html.length, 74)
    })

    after(terminate)
})
