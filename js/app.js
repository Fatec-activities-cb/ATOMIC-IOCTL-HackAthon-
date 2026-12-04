import { h, render } from 'preact'
import { useState, useEffect, useMemo } from 'preact/hooks'
import htm from 'htm'
import { CITIES, itu, ituClass, mock, inmet, toXlsx } from './lib.js'

const html = htm.bind(h)
const ls = (k, d) => { try { return JSON.parse(localStorage[k]) ?? d } catch { return d } }
const sv = (k, v) => localStorage[k] = JSON.stringify(v)
const inp = 'rounded border border-slate-300 px-2 py-2 text-sm'
const btn = 'rounded bg-emerald-700 px-3 py-2 text-sm text-white'
const ACL = { campo: ['campo'], adm: ['adm'], gestor: ['gestao', 'adm'] }
const NOME = { campo: 'Campo', adm: 'Retaguarda', gestao: 'Gestão', gestor: 'Gestão' }
const USR = { campo: 'encarregado', adm: 'erp.adm', gestor: 'agronomo' }
const badge = v => html`<span class="rounded px-2 py-0.5 text-xs ${ituClass(v)[1]}">${v} · ${ituClass(v)[0]}</span>`
const k = r => r.data + r.fazenda
const erp = r => [...k(r)].reduce((a, x) => a + x.charCodeAt(0), 0) % 7 === 3 ? +(r.chuva + 2.5).toFixed(1) : r.chuva

const useRows = (days = 14) => {
  const [base, setBase] = useState([])
  const [man, setMan] = useState(() => ls('man', []))
  const [api, setApi] = useState(() => ls('api', { on: false, st: {} }))
  const [msg, setMsg] = useState('')
  useEffect(() => {
    ;(async () => {
      const o = []
      let falta = 0, falha = 0
      for (const [c, { st: s0, farms }] of Object.entries(CITIES)) {
        const st = api.st[c] || s0
        if (api.on && !st) falta++
        for (const fz of farms) {
          let r
          try { r = api.on && st ? await inmet(st, c, fz, days) : null } catch { falha++ }
          o.push(...(r?.length ? r : mock(c, fz, days)))
        }
      }
      setBase(o)
      setMsg(!api.on ? '' : `· ${falta} cidade(s) sem estação · ${falha} falha(s)/CORS → mock`)
    })()
  }, [days, api])
  const rows = useMemo(() => {
    const m = new Map(base.map(r => [k(r), r]))
    man.forEach(r => m.set(k(r), r))
    return [...m.values()].sort((a, b) => b.data.localeCompare(a.data) || a.fazenda.localeCompare(b.fazenda))
  }, [base, man])
  const add = r => { const n = [...man, r]; setMan(n); sv('man', n) }
  const set = v => { setApi(v); sv('api', v) }
  return { rows, add, api, setApi: set, msg }
}

const Api = ({ d }) => {
  const { api, setApi, msg } = d
  return html`<details class="rounded-lg bg-white p-3 text-sm shadow">
    <summary>API INMET: <b>${api.on ? 'ligada' : 'desligada (mock)'}</b> <span class="text-amber-700">${msg}</span></summary>
    <label class="mt-2 block"><input type="checkbox" checked=${api.on} onChange=${e => setApi({ ...api, on: e.target.checked })} /> Usar INMET</label>
    <div class="mt-2 flex flex-wrap gap-2">${Object.keys(CITIES).map(c => html`
      <label class="text-xs">${c}<input class="${inp} ml-1 w-20" placeholder="A000" value=${api.st[c] || ''}
        onChange=${e => setApi({ ...api, st: { ...api.st, [c]: e.target.value.trim().toUpperCase() } })} /></label>`)}</div>
  </details>`
}

const Login = ({ on }) => {
  const [pf, setPf] = useState('campo')
  const [u, setU] = useState(USR.campo)
  const pick = p => { setPf(p); setU(USR[p]) }
  return html`<form class="m-auto w-80 space-y-3 rounded-lg bg-white p-5 shadow" onSubmit=${e => { e.preventDefault(); on({ u, pf }) }}>
    <h1 class="text-lg font-bold text-emerald-800">Goés Agricultura</h1>
    <div class="grid grid-cols-3 gap-1">${['campo', 'adm', 'gestor'].map(p => html`
      <button type="button" onClick=${() => pick(p)} class="rounded border p-2 text-xs ${pf === p ? 'border-emerald-700 bg-emerald-50 font-bold' : ''}">${NOME[p]}</button>`)}</div>
    <input class="${inp} w-full" value=${u} onInput=${e => setU(e.target.value)} />
    <input class="${inp} w-full" type="password" value="123456" />
    <button class="${btn} w-full">Entrar</button>
    <p class="text-center text-xs text-slate-400">login fictício</p>
  </form>`
}

const Campo = ({ d, u }) => {
  const [c, setC] = useState('Piraju')
  const [fz, setFz] = useState(CITIES.Piraju.farms[0])
  const [f, setF] = useState({ chuva: '', tmax: '', ur: '' })
  const [ok, setOk] = useState(0)
  const mine = d.rows.filter(r => r.fazenda === fz).slice(0, 7)
  const go = e => {
    e.preventDefault()
    const [chuva, tmax, ur] = [+f.chuva, +f.tmax, +f.ur]
    d.add({ data: new Date().toISOString().slice(0, 10), cidade: c, fazenda: fz, chuva, tmax, ur, itu: itu(tmax, ur), origem: 'campo:' + u })
    setF({ chuva: '', tmax: '', ur: '' }); setOk(1)
  }
  return html`<div class="mx-auto max-w-md space-y-3">
    <form onSubmit=${go} class="space-y-2 rounded-lg bg-white p-4 shadow">
      <b>Leitura de hoje</b>
      <select class="${inp} w-full" value=${c} onChange=${e => { setC(e.target.value); setFz(CITIES[e.target.value].farms[0]) }}>${Object.keys(CITIES).map(x => html`<option>${x}</option>`)}</select>
      <select class="${inp} w-full" value=${fz} onChange=${e => setFz(e.target.value)}>${CITIES[c].farms.map(x => html`<option>${x}</option>`)}</select>
      <div class="grid grid-cols-3 gap-2">${[['chuva', 'Chuva mm'], ['tmax', 'Tmax °C'], ['ur', 'UR %']].map(([n, p]) => html`
        <input type="number" step="0.1" required placeholder=${p} class="${inp} text-lg" value=${f[n]} onInput=${e => { setOk(0); setF({ ...f, [n]: e.target.value }) }} />`)}</div>
      ${f.tmax && f.ur ? html`<div class="text-sm">ITU calculado: ${badge(itu(+f.tmax, +f.ur))}</div>` : ''}
      <button class="${btn} w-full py-3 text-base">Enviar</button>
      ${ok ? html`<p class="text-center text-sm text-emerald-700">✓ Enviado</p>` : ''}
    </form>
    <div class="rounded-lg bg-white p-3 shadow"><b class="text-sm">Últimos 7 dias</b>
      ${mine.map(r => html`<div class="flex items-center justify-between border-t py-1 text-sm"><span>${r.data.slice(5)}</span><span>${r.chuva} mm</span>${badge(r.itu)}</div>`)}</div>
  </div>`
}

const Adm = ({ d }) => {
  const [ck, setCk] = useState(() => ls('ck', {}))
  const [c, setC] = useState('')
  const rows = d.rows.filter(r => !c || r.cidade === c)
  const tg = r => { const n = { ...ck, [k(r)]: !ck[k(r)] }; setCk(n); sv('ck', n) }
  const dv = rows.filter(r => erp(r) !== r.chuva).length
  return html`<div class="space-y-3">
    <${Api} d=${d} />
    <div class="flex flex-wrap items-center gap-2">
      <select class=${inp} value=${c} onChange=${e => setC(e.target.value)}><option value="">Todas</option>${Object.keys(CITIES).map(x => html`<option>${x}</option>`)}</select>
      <span class="text-sm">${rows.filter(r => !ck[k(r)]).length} pendentes · <b class="text-red-600">${dv} divergentes</b></span>
      <button class="${btn} ml-auto" onClick=${() => toXlsx(rows)}>Baixar .xlsx</button>
    </div>
    <div class="overflow-x-auto rounded-lg bg-white shadow"><table class="w-full text-sm">
      <thead class="bg-slate-100 text-left"><tr>${['Data', 'Fazenda', 'Campo mm', 'ERP mm', 'ITU', 'Origem', 'OK'].map(t => html`<th class="p-2">${t}</th>`)}</tr></thead>
      <tbody>${rows.slice(0, 80).map(r => html`<tr class="border-t ${erp(r) !== r.chuva ? 'bg-red-50' : ''}">
        <td class="p-2">${r.data}</td><td class="p-2">${r.fazenda}</td><td class="p-2">${r.chuva}</td><td class="p-2">${erp(r)}</td><td class="p-2">${badge(r.itu)}</td>
        <td class="p-2 text-slate-500">${r.origem}</td><td class="p-2"><input type="checkbox" checked=${!!ck[k(r)]} onChange=${() => tg(r)} /></td></tr>`)}</tbody></table></div>
  </div>`
}

const Gestao = ({ d }) => {
  const s = Object.keys(CITIES).map(c => {
    const r = d.rows.filter(x => x.cidade === c)
    return { c, mm: +r.reduce((a, x) => a + x.chuva, 0).toFixed(1), im: Math.max(0, ...r.map(x => x.itu)), al: r.filter(x => x.itu >= 79).length }
  })
  const mx = Math.max(1, ...s.map(x => x.mm))
  return html`<div class="space-y-3">
    <${Api} d=${d} />
    <div class="flex items-center"><b>Indicadores · 14 dias</b><button class="${btn} ml-auto" onClick=${() => toXlsx(d.rows)}>Baixar .xlsx</button></div>
    <div class="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">${s.map(x => html`
      <div class="rounded-lg bg-white p-3 shadow"><div class="font-semibold">${x.c}</div>
        <div class="text-2xl">${x.mm}<small class="text-sm text-slate-500"> mm</small></div>
        ${badge(x.im)}<div class="mt-1 text-xs text-slate-500">${x.al} leituras em perigo</div></div>`)}</div>
    <div class="space-y-1 rounded-lg bg-white p-3 shadow"><b class="text-sm">Chuva por cidade (mm)</b>
      ${s.map(x => html`<div class="flex items-center gap-2 text-xs"><span class="w-24">${x.c}</span><div class="h-4 rounded bg-sky-500" style="width:${x.mm / mx * 100}%"></div>${x.mm}</div>`)}</div>
  </div>`
}

const App = () => {
  const [u, setU] = useState(() => ls('u', null))
  const [pg, setPg] = useState(location.hash.slice(1))
  const d = useRows()
  useEffect(() => {
    const f = () => setPg(location.hash.slice(1))
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  if (!u) return html`<div class="flex min-h-dvh bg-slate-50"><${Login} on=${x => { sv('u', x); setU(x); location.hash = ACL[x.pf][0] }} /></div>`
  const ok = ACL[u.pf], p = ok.includes(pg) ? pg : ok[0]
  const V = { campo: Campo, adm: Adm, gestao: Gestao }[p]
  return html`<div class="flex min-h-dvh flex-col bg-slate-50 text-slate-800">
    <header class="flex items-center gap-3 bg-emerald-800 px-4 py-3 text-sm text-white">
      <b>Goés Agricultura</b>
      ${ok.map(x => html`<a href=${'#' + x} class="${x === p ? 'font-bold underline' : 'opacity-80'}">${NOME[x]}</a>`)}
      <span class="ml-auto opacity-80">${u.u}</span>
      <button onClick=${() => { localStorage.removeItem('u'); setU(null) }}>Sair</button>
    </header>
    <main class="mx-auto w-full max-w-6xl flex-1 p-4"><${V} d=${d} u=${u.u} /></main>
    <footer class="p-3 text-center text-xs text-slate-400">Protótipo · dados mockados · ITU = 0,8·T + UR/100·(T−14,4) + 46,4</footer>
  </div>`
}

render(html`<${App} />`, document.getElementById('app'))