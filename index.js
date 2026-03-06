#!/usr/bin/env node

const fs = require('fs')
const path = require('path')
const express = require('express')

/**
 * Create an Express app that serves static files from ./bin and ./src,
 * and serves templates from the given views directory.
 * The app also exposes a /views endpoint that lists all files in the views
 * directory, and a /:control endpoint that renders the given control
 * with the given data.
 *
 * @param {{views: string}} settings - settings for the app
 * @param {string} settings.views - path to the views directory
 * @returns {express.Application} - the created Express app
 */
module.exports = function (settings = {}) {
    const app = express()

    app.set('name', 'templates')
    app.set('view engine', 'ejs')

    const viewsRouter = express.Router()
    if (!Object.hasOwn(settings, 'views') || settings.views === '') settings.views = path.resolve(process.cwd(), 'views')
    const viewsPath = path.resolve(settings.views)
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
        if (path.basename(req.baseUrl) === 'views') {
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

    app.use(express.json())
    app.use('/bin', express.static(path.resolve(__dirname, 'bin')))
    app.use('/src', express.static(path.resolve(__dirname, 'src')))
    app.use('/views', express.static(app.settings.views), viewsRouter)

    return app
}
