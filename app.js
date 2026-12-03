import { h, render } from 'preact'
import htm from 'htm'

const html = htm.bind(h)
const App = () => html`<div class="flex min-h-dvh flex-col"><header/><main class="flex-1"/><footer/></div>`

render(html`<${App} />`, document.getElementById('app'))
