import { h, render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import htm from 'htm'
import { CITIES, REFERENCE_MODEL, itu, ituClass, reference, today, weatherText } from './lib.js'

const html = htm.bind(h)

const PROFILES = {
  campo: { label: 'Campo', desc: 'Registrar leituras', user: 'produtor', home: 'campo' },
  adm: { label: 'Retaguarda', desc: 'Analisar e conferir', user: 'analista', home: 'home' },
  gestor: { label: 'Gestão', desc: 'Acompanhar indicadores', user: 'gestor', home: 'home' },
}
const ACL = { campo: ['campo', 'perfil'], adm: ['home', 'perfil'], gestor: ['home', 'perfil'] }

const card = 'rounded-2xl border border-stone-200 bg-white shadow-sm'
const inp = 'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15'
const lbl = 'block text-xs font-medium text-stone-600'
const btn = 'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/30'
const btnGhost = 'inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50'

const PATH = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  clipboard: 'M9 4h6M9 4a2 2 0 0 0-2 2v14h10V6a2 2 0 0 0-2-2M9 4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 10h6M9 14h6M9 18h4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  logout: 'M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4M16 17l5-5-5-5M21 12H9',
  leaf: 'M4 20c9 0 16-5 16-16C11 4 4 9 4 17zM4 20c2-6 5-9 9-11',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  download: 'M12 3v12m0 0 4-4m-4 4-4-4M4 21h16',
  check: 'M20 6 9 17l-5-5',
  plus: 'M12 5v14M5 12h14',
  map: 'M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  calendar: 'M8 3v4M16 3v4M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
  gauge: 'M12 14l4-4M4 18a10 10 0 1 1 16 0',
  droplet: 'M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11z',
}

const Icon = ({ name, class: c = '' }) => html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5 ${c}" aria-hidden="true"><path d=${PATH[name]} /></svg>`

const PageHead = ({ eyebrow, title, sub, action }) => html`<div class="mb-5 flex flex-wrap items-end justify-between gap-3">
  <div>
    <div class="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700">${eyebrow}</div>
    <h1 class="mt-1 text-2xl font-bold tracking-tight text-stone-900">${title}</h1>
    <p class="mt-1 text-sm text-stone-500">${sub}</p>
  </div>
  ${action}
</div>`

const Stat = ({ label, value, hint, icon, tone = 'text-stone-900' }) => html`<div class="${card} p-4">
  <div class="flex items-start justify-between gap-2">
    <div class="text-xs font-medium text-stone-500">${label}</div>
    <span class="text-stone-300"><${Icon} name=${icon} /></span>
  </div>
  <div class="mt-2 text-3xl font-semibold tracking-tight ${tone}">${value}</div>
  <div class="mt-1 text-xs text-stone-400">${hint}</div>
</div>`

const Empty = ({ title, text, icon = 'chart' }) => html`<div class="grid place-items-center rounded-xl border border-dashed border-stone-300 bg-stone-50/70 px-4 py-10 text-center">
  <div class="grid h-11 w-11 place-items-center rounded-full bg-white text-stone-400 shadow-sm"><${Icon} name=${icon} /></div>
  <div class="mt-3 text-sm font-semibold text-stone-700">${title}</div>
  <div class="mt-1 max-w-sm text-xs leading-relaxed text-stone-500">${text}</div>
</div>`

const Macro = ({ city, data, error, loading, retry }) => html`<div class="mt-4 rounded-2xl border border-sky-200 bg-sky-50 p-4">
  <div class="flex flex-wrap items-center gap-3">
    <div class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-sky-700"><${Icon} name="gauge" /></div>
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-2">
        <div class="text-sm font-semibold text-sky-900">Referência macro</div>
        <span class="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-sky-700">${REFERENCE_MODEL}</span>
        <span class="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-medium text-sky-700">somente leitura</span>
      </div>
      <p class="mt-0.5 text-xs leading-relaxed text-sky-900/70">Fonte externa para comparar com o registro do produtor. Não entra na planilha e não é salva.</p>
    </div>
    ${data ? html`<div class="text-right text-[11px] text-sky-900/60"><div class="font-medium text-sky-900">${weatherText(data.current?.weather_code)}</div><div>${data.current?.temperature_2m ?? '—'} °C agora</div></div>` : ''}
  </div>

  ${!city
    ? html`<div class="mt-3 rounded-xl border border-sky-200 bg-white/70 p-3 text-xs text-sky-900/70">Selecione uma cidade no filtro para ver a previsão de referência.</div>`
    : loading
      ? html`<div class="mt-3 rounded-xl border border-sky-200 bg-white/70 p-3 text-xs text-sky-900/70">Consultando Open-Meteo...</div>`
      : error
        ? html`<div class="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-red-200 bg-white p-3 text-xs text-red-700">
            <span>Não foi possível carregar: ${error}</span>
            <button type="button" onClick=${retry} class="font-semibold underline">Tentar de novo</button>
          </div>`
        : data
          ? html`<div class="mt-3 grid gap-2 sm:grid-cols-3">
              ${data.rows.map(r => html`<div class="rounded-xl border border-sky-200 bg-white p-3">
                <div class="flex items-center justify-between gap-2 text-[11px] text-sky-900/60">
                  <span>${r.data.slice(5)}</span><span>${ituClass(r.itu)[0]}</span>
                </div>
                <div class="mt-1 text-lg font-semibold text-sky-950">${r.chuva} mm</div>
                <div class="mt-1 text-[11px] text-sky-900/70">${r.tmax} °C · ${r.ur}% UR</div>
                <div class="mt-1 text-[11px] font-medium text-sky-800">ITU ${r.itu}</div>
              </div>`)}
            </div>`
          : ''}
</div>`

const NavItem = ({ active, onClick, icon, children }) => html`<button type="button" onClick=${onClick} class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? 'bg-emerald-700 text-white shadow-sm' : 'text-stone-600 hover:bg-stone-100'}">
  <${Icon} name=${icon} class="h-4 w-4" />
  <span>${children}</span>
</button>`

const Brand = ({ compact = false }) => html`<div class="flex items-center gap-3">
  <div class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-700 text-white"><${Icon} name="leaf" /></div>
  <div class="min-w-0">
    <div class="truncate text-sm font-bold leading-tight text-stone-900">Goés Agricultura</div>
    <div class="truncate text-xs text-stone-400">${compact ? 'Monitor pluviométrico' : 'Registro e análise pluviométrica'}</div>
  </div>
</div>`

const Shell = ({ user, perfil, page, go, logout, children }) => {
  const items = user.pf === 'campo'
    ? [['campo', 'Registro', 'clipboard'], ['perfil', 'Perfil', 'user']]
    : [['home', 'Dashboard', 'home'], ['perfil', 'Perfil', 'user']]
  const farm = perfil.fazenda || 'Fazenda sem nome'
  return html`<div class="min-h-dvh bg-stone-100 text-stone-800">
    <div class="mx-auto flex min-h-dvh max-w-[1400px]">
      <aside class="hidden w-64 shrink-0 flex-col border-r border-stone-200 bg-white p-4 lg:flex">
        <div class="px-2 py-3"><${Brand} /></div>
        <nav class="mt-6 space-y-1">
          ${items.map(([id, label, icon]) => html`<${NavItem} active=${page === id} onClick=${() => go(id)} icon=${icon}>${label}<//>`)}
        </nav>
        <div class="mt-auto rounded-xl border border-stone-200 bg-stone-50 p-3">
          <div class="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">Sessão</div>
          <div class="mt-1 truncate text-sm font-semibold text-stone-800">${user.u}</div>
          <div class="truncate text-xs text-stone-500">${farm}</div>
          <div class="mt-2 inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">${PROFILES[user.pf].label}</div>
          <button onClick=${logout} class="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-stone-500 transition hover:bg-white hover:text-red-600">
            <${Icon} name="logout" class="h-4 w-4" />Sair
          </button>
        </div>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <header class="sticky top-0 z-10 border-b border-stone-200 bg-white/95 px-3 py-2 backdrop-blur lg:hidden">
          <div class="flex items-center gap-2">
            <div class="grid h-9 w-9 place-items-center rounded-lg bg-emerald-700 text-white"><${Icon} name="leaf" class="h-4 w-4" /></div>
            <div class="min-w-0">
              <div class="truncate text-xs font-bold leading-tight">Goés Agricultura</div>
              <div class="truncate text-[10px] text-stone-400">${farm}</div>
            </div>
            <div class="ml-auto flex items-center gap-1">
              ${items.map(([id, label, icon]) => html`<button type="button" onClick=${() => go(id)} title=${label} class="rounded-lg p-2 ${page === id ? 'bg-emerald-700 text-white' : 'text-stone-500 hover:bg-stone-100'}">
                <${Icon} name=${icon} class="h-4 w-4" />
              </button>`)}
              <button type="button" onClick=${logout} title="Sair" class="rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-red-600">
                <${Icon} name="logout" class="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main class="flex-1 p-4 sm:p-6">${children}</main>

        <footer class="border-t border-stone-200 px-4 py-3 text-center text-[11px] text-stone-400">
          Protótipo visual · sem banco de dados · nada é salvo
        </footer>
      </div>
    </div>
  </div>`
}

const Login = ({ onEnter }) => {
  const [pf, setPf] = useState('campo')
  const [u, setU] = useState(PROFILES.campo.user)
  const pick = p => { setPf(p); setU(PROFILES[p].user) }
  return html`<div class="grid min-h-dvh bg-stone-100 lg:grid-cols-[1.05fr_1fr]">
    <section class="relative hidden overflow-hidden bg-emerald-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
      <div class="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-700/50 blur-2xl"></div>
      <div class="relative">
        <div class="flex items-center gap-3">
          <div class="grid h-11 w-11 place-items-center rounded-xl bg-white/10"><${Icon} name="leaf" /></div>
          <div>
            <div class="text-sm font-bold">Goés Agricultura</div>
            <div class="text-xs text-emerald-200">Monitor pluviométrico</div>
          </div>
        </div>
        <h1 class="mt-16 max-w-md text-4xl font-bold leading-tight tracking-tight">O registro do campo vira indicador.</h1>
        <p class="mt-4 max-w-md text-sm leading-relaxed text-emerald-100/80">Cada leitura do produtor alimenta o painel analítico. A referência climática ajuda a comparar, mas a planilha é feita com os dados de campo.</p>
        <ul class="mt-8 space-y-3 text-sm text-emerald-50/90">
          <li class="flex items-center gap-3"><span class="grid h-6 w-6 place-items-center rounded-full bg-white/10"><${Icon} name="check" class="h-3.5 w-3.5" /></span>Registro simples no celular</li>
          <li class="flex items-center gap-3"><span class="grid h-6 w-6 place-items-center rounded-full bg-white/10"><${Icon} name="check" class="h-3.5 w-3.5" /></span>Rastreabilidade por responsável e fazenda</li>
          <li class="flex items-center gap-3"><span class="grid h-6 w-6 place-items-center rounded-full bg-white/10"><${Icon} name="check" class="h-3.5 w-3.5" /></span>Pronto para ligar em um banco</li>
        </ul>
      </div>
      <p class="relative text-xs text-emerald-200/60">Protótipo visual · nenhum dado é persistido</p>
    </section>

    <section class="flex items-center justify-center p-5 sm:p-8">
      <form class="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl shadow-stone-200/60" onSubmit=${e => { e.preventDefault(); onEnter({ u: u.trim() || PROFILES[pf].user, pf }) }}>
        <div class="mb-6 lg:hidden"><${Brand} compact=${true} /></div>
        <h2 class="text-xl font-bold tracking-tight text-stone-900">Entrar</h2>
        <p class="mt-1 text-sm text-stone-500">Escolha o perfil para abrir a interface.</p>

        <div class="mt-5 grid grid-cols-3 gap-2">
          ${Object.entries(PROFILES).map(([id, p]) => html`<button type="button" onClick=${() => pick(id)} class="rounded-xl border p-2.5 text-left transition ${pf === id ? 'border-emerald-700 bg-emerald-50 ring-2 ring-emerald-600/15' : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'}">
            <div class="text-xs font-semibold text-stone-800">${p.label}</div>
            <div class="mt-0.5 text-[10px] leading-tight text-stone-500">${p.desc}</div>
          </button>`)}
        </div>

        <label class="mt-5 ${lbl}">Usuário
          <input class=${inp} value=${u} onInput=${e => setU(e.target.value)} placeholder="seu nome" />
        </label>
        <label class="mt-3 ${lbl}">Senha
          <input class=${inp} type="password" defaultValue="123456" placeholder="••••••" />
        </label>

        <button class="${btn} mt-5 w-full">Entrar no painel</button>
        <p class="mt-3 text-center text-[11px] leading-relaxed text-stone-400">Login fictício. A sessão fica em memória e some ao recarregar.</p>
      </form>
    </section>
  </div>`
}

const Dashboard = ({ perfil }) => {
  const [city, setCity] = useState('')
  const [period, setPeriod] = useState('30')
  const [macro, setMacro] = useState(null)
  const [macroErr, setMacroErr] = useState('')
  const [loading, setLoading] = useState(false)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!city) { setMacro(null); setMacroErr(''); setLoading(false); return }
    let alive = true
    setLoading(true)
    setMacroErr('')
    reference(city)
      .then(r => { if (alive) setMacro(r) })
      .catch(e => { if (alive) { setMacro(null); setMacroErr(e.message || 'Falha ao consultar') } })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [city, tick])

  return html`<div class="mx-auto max-w-6xl">
    <${PageHead} eyebrow="Análise" title="Dashboard" sub="Indicadores consolidados a partir dos registros de campo."
      action=${html`<button type="button" disabled title="Disponível quando houver registros" class="${btnGhost} cursor-not-allowed opacity-50">
        <${Icon} name="download" class="h-4 w-4" />Exportar XLSX
      </button>`} />

    <div class="mb-4 flex flex-wrap items-end gap-3 ${card} p-4">
      <label class="${lbl}">Cidade
        <select class="${inp} sm:w-44" value=${city} onChange=${e => setCity(e.target.value)}>
          <option value="">Todas</option>
          ${CITIES.map(c => html`<option value=${c}>${c}</option>`)}
        </select>
      </label>
      <label class="${lbl}">Período
        <select class="${inp} sm:w-36" value=${period} onChange=${e => setPeriod(e.target.value)}>
          <option value="7">7 dias</option>
          <option value="30">30 dias</option>
          <option value="90">90 dias</option>
        </select>
      </label>
      <div class="ml-auto text-xs text-stone-400">${perfil.fazenda || 'Fazenda sem nome'} · filtros sem dados</div>
    </div>

    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <${Stat} label="Registros" value="0" hint="aguardando o primeiro envio" icon="clipboard" />
      <${Stat} label="Chuva acumulada" value="0 mm" hint="soma do período selecionado" icon="droplet" />
      <${Stat} label="ITU médio" value="—" hint="calculado quando houver T e UR" icon="gauge" />
      <${Stat} label="Fazendas" value="0" hint="propriedades com registro" icon="map" />
    </div>

    <div class="mt-4 grid gap-4 lg:grid-cols-[1.45fr_1fr]">
      <div class="${card} p-4">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-stone-800">Chuva por dia</h2>
          <span class="rounded-full bg-stone-100 px-2 py-1 text-[10px] font-medium text-stone-500">sem dados</span>
        </div>
        <div class="mt-3"><${Empty} icon="droplet" title="Nenhuma série ainda" text="Quando os registros chegarem, a chuva diária aparece aqui." /></div>
      </div>
      <div class="${card} p-4">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-stone-800">Leituras por cidade</h2>
          <span class="rounded-full bg-stone-100 px-2 py-1 text-[10px] font-medium text-stone-500">sem dados</span>
        </div>
        <div class="mt-3"><${Empty} icon="map" title="Nenhuma leitura" text="A distribuição por cidade será exibida após o primeiro envio." /></div>
      </div>
    </div>

    <div class="mt-4 overflow-hidden ${card}">
      <div class="flex items-center justify-between gap-2 border-b border-stone-200 p-4">
        <h2 class="text-sm font-semibold text-stone-800">Últimos registros</h2>
        <span class="text-xs text-stone-400">0 registros</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[600px] text-sm">
          <thead class="bg-stone-50 text-left text-[11px] uppercase tracking-wide text-stone-500">
            <tr>${['Data', 'Fazenda', 'Cidade', 'Chuva', 'ITU', 'Responsável'].map(t => html`<th class="px-4 py-2 font-medium">${t}</th>`)}</tr>
          </thead>
          <tbody>
            <tr><td colSpan=${6} class="p-6">
              <${Empty} icon="clipboard" title="Nenhum registro" text="Os envios do Campo vão aparecer aqui quando o banco de dados for conectado." />
            </td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <${Macro} city=${city} data=${macro} error=${macroErr} loading=${loading} retry=${() => setTick(t => t + 1)} />
  </div>`
}

const Campo = ({ user, perfil }) => {
  const [f, setF] = useState({ data: today(), fazenda: perfil.fazenda || '', cidade: perfil.cidade || CITIES[0], chuva: '', tmax: '', ur: '', obs: '' })
  const [preview, setPreview] = useState(null)
  const calc = f.tmax !== '' && f.ur !== '' ? itu(+f.tmax, +f.ur) : null
  const upd = (k, v) => { setPreview(null); setF({ ...f, [k]: v }) }
  const submit = e => { e.preventDefault(); setPreview({ ...f, itu: calc }) }
  return html`<div class="mx-auto max-w-6xl">
    <${PageHead} eyebrow="Campo" title="Registro pluviométrico" sub="Uma leitura por dia e por fazenda. O formulário já está pronto para o banco." />

    <div class="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
      <form onSubmit=${submit} class="${card} p-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-stone-800">Nova leitura</h2>
          <span class="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-medium text-amber-700">sem gravação</span>
        </div>

        <div class="mt-4 grid gap-3 sm:grid-cols-3">
          <label class="${lbl}">Data
            <input type="date" required class=${inp} value=${f.data} onInput=${e => upd('data', e.target.value)} />
          </label>
          <label class="${lbl}">Cidade
            <select class=${inp} value=${f.cidade} onChange=${e => upd('cidade', e.target.value)}>${CITIES.map(c => html`<option>${c}</option>`)}</select>
          </label>
          <label class="${lbl}">Fazenda
            <input required class=${inp} placeholder="Ex.: Sítio Boa Esperança" value=${f.fazenda} onInput=${e => upd('fazenda', e.target.value)} />
          </label>
        </div>
        <p class="mt-1 text-[11px] text-stone-400">O nome da fazenda é definido pelo dono e pode ser alterado no Perfil.</p>

        <div class="mt-5 grid gap-3 sm:grid-cols-3">
          <label class="${lbl}">Chuva (mm)
            <input type="number" min="0" step="0.1" required class=${inp} placeholder="0,0" value=${f.chuva} onInput=${e => upd('chuva', e.target.value)} />
          </label>
          <label class="${lbl}">Temperatura máxima (°C)
            <input type="number" min="0" step="0.1" required class=${inp} placeholder="0,0" value=${f.tmax} onInput=${e => upd('tmax', e.target.value)} />
          </label>
          <label class="${lbl}">Umidade relativa (%)
            <input type="number" min="0" max="100" step="1" required class=${inp} placeholder="0" value=${f.ur} onInput=${e => upd('ur', e.target.value)} />
          </label>
        </div>

        <div class="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5">
          <span class="text-xs font-medium text-stone-500">ITU calculado</span>
          ${calc === null
            ? html`<span class="text-xs text-stone-400">preencha temperatura e umidade</span>`
            : html`<span class="rounded-full px-2 py-0.5 text-xs font-semibold ${ituClass(calc)[1]}">${calc} · ${ituClass(calc)[0]}</span>`}
        </div>

        <label class="mt-4 ${lbl}">Observações
          <textarea class="${inp} min-h-20" placeholder="Opcional: equipamento, horário, ocorrência..." value=${f.obs} onInput=${e => upd('obs', e.target.value)}></textarea>
        </label>

        <div class="mt-5 flex flex-wrap items-center gap-2">
          <button class=${btn}><${Icon} name="plus" class="h-4 w-4" />Registrar leitura</button>
          <span class="text-[11px] text-stone-400">A gravação será habilitada quando o banco entrar.</span>
        </div>
      </form>

      <div class="space-y-4">
        ${preview ? html`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <div class="flex items-center gap-2 text-sm font-semibold text-emerald-900"><${Icon} name="check" class="h-4 w-4" />Prévia do registro</div>
          <div class="mt-3 space-y-1.5 text-xs text-emerald-900/80">
            <div class="flex justify-between gap-2"><span>Data</span><b>${preview.data}</b></div>
            <div class="flex justify-between gap-2"><span>Fazenda</span><b class="truncate">${preview.fazenda}</b></div>
            <div class="flex justify-between gap-2"><span>Cidade</span><b>${preview.cidade}</b></div>
            <div class="flex justify-between gap-2"><span>Chuva</span><b>${preview.chuva} mm</b></div>
            <div class="flex justify-between gap-2"><span>Tmax / UR</span><b>${preview.tmax} °C · ${preview.ur}%</b></div>
            <div class="flex justify-between gap-2"><span>ITU</span><b>${preview.itu ?? '—'}</b></div>
            <div class="flex justify-between gap-2"><span>Responsável</span><b>${user.u}</b></div>
          </div>
          <p class="mt-3 text-[11px] leading-relaxed text-emerald-800">Prévia visual. Nada foi salvo: o banco ainda não está conectado.</p>
          <button type="button" class="${btnGhost} mt-3 w-full py-2" onClick=${() => setPreview(null)}>Novo registro</button>
        </div>` : ''}

        <div class="${card} p-4">
          <h2 class="text-sm font-semibold text-stone-800">Checklist</h2>
          <ol class="mt-3 space-y-3 text-xs text-stone-600">
            ${[['1', 'Meça a chuva', 'Use o pluviômetro e registre em milímetros.'],
               ['2', 'Informe T e UR', 'A temperatura máxima e a umidade geram o ITU.'],
               ['3', 'Confira e envie', 'A prévia mostra exatamente o que irá para a planilha.']].map(([n, t, d]) => html`
              <li class="flex gap-3">
                <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-800">${n}</span>
                <div><div class="font-medium text-stone-800">${t}</div><div class="mt-0.5 leading-relaxed">${d}</div></div>
              </li>`)}
          </ol>
        </div>

        <div class="${card} p-4">
          <h2 class="text-sm font-semibold text-stone-800">Rastreabilidade</h2>
          <dl class="mt-3 space-y-2 text-xs">
            ${[['Responsável', user.u], ['Perfil', PROFILES[user.pf].label], ['Fazenda', perfil.fazenda || 'definir no perfil'], ['Sessão', 'em memória'], ['Armazenamento', 'nenhum']].map(([k, v]) => html`
              <div class="flex items-start justify-between gap-3 border-b border-stone-100 pb-2 last:border-0 last:pb-0">
                <dt class="text-stone-500">${k}</dt><dd class="truncate text-right font-medium text-stone-800">${v}</dd>
              </div>`)}
          </dl>
        </div>
      </div>
    </div>
  </div>`
}

const Perfil = ({ user, perfil, session, onSave }) => {
  const [f, setF] = useState({ ...perfil })
  const [saved, setSaved] = useState(false)
  const upd = (k, v) => { setSaved(false); setF({ ...f, [k]: v }) }
  const submit = e => { e.preventDefault(); onSave(f); setSaved(true) }
  const initials = (f.nome || user.u).trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase()
  return html`<div class="mx-auto max-w-5xl">
    <${PageHead} eyebrow="Conta" title="Perfil" sub="Dados do responsável e da fazenda para rastrear cada registro." />

    <div class="grid gap-4 lg:grid-cols-[1fr_1.6fr]">
      <div class="space-y-4">
        <div class="${card} p-5 text-center">
          <div class="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-800">${initials || '?'}</div>
          <div class="mt-3 text-base font-semibold text-stone-900">${f.nome || user.u}</div>
          <div class="text-xs text-stone-500">${f.fazenda || 'Fazenda sem nome'}</div>
          <div class="mt-2 inline-flex rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600">${PROFILES[user.pf].label}</div>
          <div class="mt-3 text-[11px] text-stone-400">${f.cidade || 'Cidade não informada'}</div>
        </div>

        <div class="${card} p-4">
          <h2 class="text-sm font-semibold text-stone-800">Rastreabilidade</h2>
          <dl class="mt-3 space-y-2 text-xs">
            ${[['ID da sessão', `SESS-${session}`], ['Perfil', PROFILES[user.pf].label], ['Armazenamento', 'nenhum (protótipo)'], ['Última atualização', saved ? 'agora' : '—']].map(([k, v]) => html`
              <div class="flex items-start justify-between gap-3 border-b border-stone-100 pb-2 last:border-0 last:pb-0">
                <dt class="text-stone-500">${k}</dt><dd class="text-right font-medium text-stone-800">${v}</dd>
              </div>`)}
          </dl>
        </div>
      </div>

      <form onSubmit=${submit} class="${card} p-5">
        <h2 class="text-sm font-semibold text-stone-800">Dados do responsável</h2>
        <p class="mt-1 text-xs text-stone-500">Esses campos identificam quem registrou e qual propriedade recebeu a leitura.</p>

        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <label class="${lbl}">Nome do responsável
            <input required class=${inp} value=${f.nome} onInput=${e => upd('nome', e.target.value)} placeholder="Seu nome" />
          </label>
          <label class="${lbl}">Nome da fazenda
            <input required class=${inp} value=${f.fazenda} onInput=${e => upd('fazenda', e.target.value)} placeholder="Ex.: Sítio Boa Esperança" />
          </label>
          <label class="${lbl}">Cidade
            <select class=${inp} value=${f.cidade} onChange=${e => upd('cidade', e.target.value)}>${CITIES.map(c => html`<option>${c}</option>`)}</select>
          </label>
          <label class="${lbl}">Telefone
            <input class=${inp} value=${f.telefone} onInput=${e => upd('telefone', e.target.value)} placeholder="(00) 00000-0000" />
          </label>
          <label class="${lbl} sm:col-span-2">E-mail
            <input type="email" class=${inp} value=${f.email} onInput=${e => upd('email', e.target.value)} placeholder="voce@fazenda.com" />
          </label>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-3">
          <button class=${btn}><${Icon} name="check" class="h-4 w-4" />Salvar perfil</button>
          ${saved ? html`<span class="text-xs font-medium text-emerald-700">Salvo nesta sessão (sem banco).</span>` : html`<span class="text-xs text-stone-400">Ainda não persistido.</span>`}
        </div>
        <div class="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800">
          O nome da fazenda é livre: cada dono define o próprio nome. Não há lista fixa nem cadastro no banco ainda.
        </div>
      </form>
    </div>
  </div>`
}

const App = () => {
  const [user, setUser] = useState(null)
  const [perfil, setPerfil] = useState({ nome: '', fazenda: '', cidade: CITIES[0], email: '', telefone: '' })
  const [page, setPage] = useState('')
  const [session] = useState(() => Math.random().toString(36).slice(2, 8).toUpperCase())

  if (!user) return html`<${Login} onEnter=${u => { setUser(u); setPerfil(p => ({ ...p, nome: p.nome || u.u })); setPage(PROFILES[u.pf].home) }} />`

  const allowed = ACL[user.pf]
  const pg = allowed.includes(page) ? page : PROFILES[user.pf].home
  const view = pg === 'campo'
    ? html`<${Campo} user=${user} perfil=${perfil} />`
    : pg === 'home'
      ? html`<${Dashboard} perfil=${perfil} />`
      : html`<${Perfil} user=${user} perfil=${perfil} session=${session} onSave=${f => setPerfil(f)} />`

  const logout = () => {
    setUser(null)
    setPage('')
    setPerfil({ nome: '', fazenda: '', cidade: CITIES[0], email: '', telefone: '' })
  }

  return html`<${Shell} user=${user} perfil=${perfil} page=${pg} go=${setPage} logout=${logout}>
    ${view}
  <//>`
}

render(html`<${App} />`, document.getElementById('app'))
