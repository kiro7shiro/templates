#!/usr/bin/env node

const fs = require('fs')
const path = require('path')
const express = require('express')

function create(settings = {}) {
    const app = express()
    app.use(express.json())
    app.set('view engine', 'ejs')

    const viewsRouter = express.Router()
    const viewsPath = path.resolve(settings.views) || path.resolve(process.cwd(), 'views')
    app.set('views', viewsPath)

    /**
     * Recursively list all files in a directory
     *
     * @param {String} directory
     * @returns {String[]}
     */
    function listFiles(directory) {
        const result = []
        const files = fs.readdirSync(directory)
        for (let fCnt = 0; fCnt < files.length; fCnt++) {
            const file = path.resolve(directory, files[fCnt])
            if (fs.statSync(file).isDirectory()) {
                result.push(...listFiles(file))
            } else {
                result.push(file.replace(app.settings.views, '/views'))
            }
        }
        return result
    }

    viewsRouter.get('/', function (req, res, next) {
        if (req.baseUrl === '/views') {
            const files = listFiles(app.settings.views)
            res.send(files)
            return
        }
        next()
    })

    viewsRouter.post('/:control', function (req, res) {
        const { control } = req.params
        res.render(control, req.body)
    })

    app.use('/bin', express.static(path.resolve(__dirname, 'bin')))
    app.use('/src', express.static(path.resolve(__dirname, 'src')))
    app.use('/views', express.static(app.settings.views), viewsRouter)

    return app
}

module.exports = create
