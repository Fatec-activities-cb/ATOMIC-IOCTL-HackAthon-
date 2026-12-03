import { h, render } from 'preact'
import { useState, useEffect, useMemo } from 'preact/hooks'
import htm from 'htm'
import { CITIES, itu, ituClass, mock, inmet, toXlsx } from './lib.js'

const html = htm.bind(h)
const load = () => {
  try {
    const rows = JSON.parse(localStorage.manual || '[]')
    return Array.isArray(rows) ? rows.filter(r => r && typeof r === 'object' && typeof r.data === 'string' && typeof r.cidade === 'string' && typeof r.fazenda === 'string' && Number.isFinite(r.chuva) && Number.isFinite(r.tmax) && Number.isFinite(r.ur) && Number.isFinite(r.itu)) : []
  } catch { return [] }
}
const inp = 'rounded border border-slate-300 px-2 py-1 text-sm'

const App = () => {
  const [city, setCity] = useState('Piraju')
  const [days, setDays] = useState(14)
  const [useInmet, setUseInmet] = useState(false)
  const [base, setBase] = useState([])
  const [manual, setManual] = useState(load)
  const [msg, setMsg] = useState('')
  const [f, setF] = useState({ data: new Date().toISOString().slice(0, 10), fazenda: CITIES[city].farms[0], chuva: '', tmax: '', ur: '' })

  useEffect(() => {
    setF(v => ({ ...v, fazenda: CITIES[city].farms[0] }))
    const fallback = () => CITIES[city].farms.flatMap(fz => mock(city, fz, days))
    ;(async () => {
      const st = CITIES[city].st
      if (!useInmet || !st) { setMsg(useInmet ? 'Sem código de estação INMET configurado (lib.js) — usando mock' : ''); return setBase(fallback()) }
      try { setBase((await Promise.all(CITIES[city].farms.map(fz => inmet(st, city, fz, days)))).flat()); setMsg('') }
      catch { setMsg('INMET indisponível/CORS — usando mock'); setBase(fallback()) }
    })()
  }, [city, days, useInmet])

  const rows = useMemo(() => {
    const m = new Map(base.map(r => [r.data + r.fazenda, r]))
    manual.filter(r => r.cidade === city).forEach(r => m.set(r.data + r.fazenda, r))
    return [...m.values()].sort((a, b) => b.data.localeCompare(a.data) || a.fazenda.localeCompare(b.fazenda))
  }, [base, manual, city])

  const add = e => {
    e.preventDefault()
    const [chuva, tmax, ur] = [+f.chuva, +f.tmax, +f.ur]
    const next = [...manual, { data: f.data, cidade: city, fazenda: f.fazenda, chuva, tmax, ur, itu: itu(tmax, ur), origem: 'manual' }]
    setManual(next); localStorage.manual = JSON.stringify(next)
  }

  const exportRows = async () => {
    try { await toXlsx(rows) }
    catch { setMsg('Não foi possível gerar a planilha. Verifique sua conexão e tente novamente.') }
  }

  const byFarm = CITIES[city].farms.map(fz => {
    const r = rows.filter(x => x.fazenda === fz)
    return { fz, total: r.reduce((a, x) => a + x.chuva, 0), ituMax: Math.max(0, ...r.map(x => x.itu)) }
  })
  const daily = Object.entries(rows.reduce((a, r) => (a[r.data] = (a[r.data] || 0) + r.chuva / CITIES[city].farms.length, a), {})).sort().slice(-days)
  const mx = Math.max(1, ...daily.map(d => d[1]))

  return html`<div class="flex min-h-dvh flex-col bg-slate-50 text-slate-800">
    <header class="bg-emerald-800 px-4 py-3 text-white"><b>Goés Agricultura</b> · Monitor Pluviométrico <span class="ml-2 text-xs opacity-70">protótipo (dados mockados)</span></header>
    <main class="mx-auto w-full max-w-6xl flex-1 space-y-4 p-4">
      <div class="flex flex-wrap items-center gap-2">
        <select class=${inp} value=${city} onChange=${e => setCity(e.target.value)}>${Object.keys(CITIES).map(c => html`<option>${c}</option>`)}</select>
        <select class=${inp} value=${days} onChange=${e => setDays(+e.target.value)}>${[7, 14, 30].map(d => html`<option value=${d}>${d} dias</option>`)}</select>
        <label class="text-sm"><input type="checkbox" checked=${useInmet} onChange=${e => setUseInmet(e.target.checked)} /> API INMET</label>
        <button class="ml-auto rounded bg-emerald-700 px-3 py-1 text-sm text-white" onClick=${exportRows}>Baixar planilha (.xlsx)</button>
      </div>
      ${msg && html`<p class="rounded bg-amber-100 p-2 text-sm text-amber-800">${msg}</p>`}
      <div class="grid gap-3 sm:grid-cols-2">${byFarm.map(({ fz, total, ituMax }) => { const [lb, cl] = ituClass(ituMax); return html`
        <div class="rounded-lg bg-white p-3 shadow"><div class="font-semibold">${fz}</div>
          <div class="text-2xl">${total.toFixed(1)} <small class="text-sm text-slate-500">mm / ${days}d</small></div>
          <span class="rounded px-2 py-0.5 text-xs ${cl}">ITU máx ${ituMax} · ${lb}</span></div>` })}</div>
      <section class="rounded-lg bg-white p-3 shadow"><h2 class="mb-2 text-sm font-semibold">Chuva média diária (mm)</h2>
        <div class="flex h-32 items-end gap-1">${daily.map(([d, v]) => html`<div class="flex-1 rounded-t bg-sky-500" title="${d}: ${v.toFixed(1)} mm" style="height:${v / mx * 100}%"></div>`)}</div></section>
      <form onSubmit=${add} class="flex flex-wrap items-end gap-2 rounded-lg bg-white p-3 shadow">
        <b class="w-full text-sm">Inserção manual</b>
        <input type="date" class=${inp} required value=${f.data} onInput=${e => setF({ ...f, data: e.target.value })} />
        <select class=${inp} value=${f.fazenda} onChange=${e => setF({ ...f, fazenda: e.target.value })}>${CITIES[city].farms.map(x => html`<option>${x}</option>`)}</select>
        ${[['chuva', 'Chuva mm'], ['tmax', 'Tmax °C'], ['ur', 'UR %']].map(([k, p]) => html`<input type="number" step="0.1" required placeholder=${p} class="${inp} w-24" value=${f[k]} onInput=${e => setF({ ...f, [k]: e.target.value })} />`)}
        <button class="rounded bg-slate-800 px-3 py-1 text-sm text-white">Adicionar</button>
        <button type="button" class="text-xs text-red-600 underline" onClick=${() => { setManual([]); localStorage.manual = '[]' }}>limpar manuais</button>
      </form>
      <div class="overflow-x-auto rounded-lg bg-white shadow"><table class="w-full text-sm">
        <thead class="bg-slate-100 text-left"><tr>${['Data', 'Fazenda', 'Chuva (mm)', 'Tmax', 'UR %', 'ITU', 'Origem'].map(t => html`<th class="p-2">${t}</th>`)}</tr></thead>
        <tbody>${rows.slice(0, 60).map(r => html`<tr class="border-t"><td class="p-2">${r.data}</td><td class="p-2">${r.fazenda}</td><td class="p-2">${r.chuva}</td><td class="p-2">${r.tmax}</td><td class="p-2">${r.ur}</td>
          <td class="p-2"><span class="rounded px-2 py-0.5 text-xs ${ituClass(r.itu)[1]}">${r.itu}</span></td><td class="p-2 text-slate-500">${r.origem}</td></tr>`)}</tbody></table></div>
    </main>
    <footer class="p-3 text-center text-xs text-slate-500">ITU = 0,8·T + UR/100·(T−14,4) + 46,4 · Fonte: INMET / manual / mock</footer>
  </div>`
}

render(html`<${App} />`, document.getElementById('app'))
