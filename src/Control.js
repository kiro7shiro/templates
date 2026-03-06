/**
 * A regular expression that matches the start of a CSS selector.
 * @constant
 * @type {RegExp}
 */
const isSelector = /^[#.]/

/**
 * A class for building and rendering dynamic HTML templates.
 * @class
 */
export class Control {
    /**
     * An error class to handle errors when fetching a template from a URL.
     * @class
     * @extends Error
     */
    static FailedFetchError = class extends Error {
        constructor(url, text) {
            const div = document.createElement('div')
            div.innerHTML = text
            const pre = div.querySelector('pre')
            super(`Failed to fetch ${url.pathname}\n${pre.innerText}`)
            this.url = url
        }
    }
    /**
     * Includes a template file and returns the rendered HTML.
     * @static
     * @async
     * @param {string} path - The path to the template file.
     * @param {Object} data - The data to pass to the template.
     * @returns {Promise<string>} - The rendered HTML.
     * @throws {Control.FailedFetchError} - If there's an error fetching the template.
     */
    static async include(path, data) {
        let renderer = ejs.cache.get(path)
        if (!renderer) {
            const url = new URL(`views/${path}`, window.location)
            const resp = await fetch(url)
            if (!resp.ok) {
                const errorText = await resp.text()
                throw new Control.FailedFetchError(url, errorText)
            }
            const html = await resp.text()
            renderer = ejs.compile(html, { client: true, async: true })
            ejs.cache.set(path, renderer)
        }
        const html = await renderer(data, null, Control.include)
        return html
    }
    /**
     * Builds a control object with the specified template, data, container, renderer, and events.
     * @static
     * @async
     * @param {string} template - The path to the template file.
     * @param {Object} data - The data to pass to the template.
     * @param {string|HTMLElement} [container='div'] - The container element to render the template into.
     * @param {Array<string>} [events=['click']] - The events to add event listeners for.
     * @returns {Promise<Control>} - The built control object.
     * @throws {Control.FailedFetchError} - If there's an error fetching the template.
     */
    static async build(template, data, container = 'div', events = ['click']) {
        if (isSelector.test(container)) {
            container = document.querySelector(container)
        } else if (typeof container === 'string') {
            container = document.createElement(container)
        }
        const url = new URL(`views/${template}`, window.location)
        const resp = await fetch(url)
        if (!resp.ok) {
            const errorText = await resp.text()
            throw new Control.FailedFetchError(url, errorText)
        }
        const html = await resp.text()
        const renderer = ejs.compile(html, { client: true, async: true })
        ejs.cache.set(template, renderer)
        const control = new Control(template, data, container, renderer, events)
        await control.render(data)
        return control
    }
    /**
     * Initializes a new Control object with the specified template, data, container, renderer, and events.
     * @constructor
     * @param {string} template - The path to the template file.
     * @param {Object} data - The data to pass to the template.
     * @param {string|HTMLElement} container - The container element to render the template into.
     * @param {Function} renderer - The function to render the template with the data.
     * @param {Array<string>} [events=['click']] - The events to add event listeners for.
     */
    constructor(template, data, container, renderer, events = ['click']) {
        this.template = template
        this.data = data
        this.container = container
        this.renderer = renderer
        for (const event of events) {
            this.container.addEventListener(event, function (event) {
                const { target } = event
                if (target.hasAttribute('data-event') && target.hasAttribute('data-action')) {
                    const eventType = target.getAttribute('data-event')
                    if (eventType !== event.type) return
                    const action = target.getAttribute('data-action')
                    this.dispatchEvent(new CustomEvent(action, { detail: target }))
                }
            })
        }
    }
    /**
     * Adds an event listener to the container element.
     * @param {string} event - The event type to listen for.
     * @param {Function} handler - The function to call when the event is triggered.
     */
    on(event, handler) {
        this.container.addEventListener(event, handler)
    }
    /**
     * Removes an event listener from the container element.
     * @param {string} event - The event type to remove the listener for.
     * @param {Function} handler - The function to remove as the event handler.
     */
    off(event, handler) {
        this.container.removeEventListener(event, handler)
    }
    /**
     * Dispatches the provided event to the container element.
     * @param {CustomEvent} event - The event to dispatch.
     */
    dispatchEvent(event) {
        this.container.dispatchEvent(event)
    }
    /**
     * Renders the template with the provided data.
     * If no data is provided, the control's data property will be used.
     * If data is provided, it will replace the control's data property.
     * @param {Object} [data=null] - The data to pass to the template.
     * @returns {Promise<string>} - The rendered HTML.
     * @throws {Error} - If the control has not been built first.
     */
    async render(data = null) {
        if (!this.renderer) throw new Error('Call build first.')
        if (data === null) {
            data = this.data
        } else {
            this.data = data
        }
        const html = await this.renderer(data, null, Control.include)
        this.container.innerHTML = html
        return html
    }
}
