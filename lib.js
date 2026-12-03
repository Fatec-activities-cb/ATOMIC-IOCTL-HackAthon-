export const CITIES = {
  'Piraju': { st: '', farms: ['Faz. Santa Clara', 'Faz. Três Barras'] },
  'Capão Bonito': { st: '', farms: ['Faz. Boa Vista', 'Faz. Rio Verde'] },
  'Tejupá': { st: '', farms: ['Faz. Esperança', 'Faz. Cachoeira'] },
  'São Roque': { st: '', farms: ['Faz. Vale do Sol', 'Faz. Serra Azul'] },
  'Ibiúna': { st: '', farms: ['Faz. Recanto', 'Faz. Bela Vista'] },
}
// ITU (THI): 0.8*T + UR/100*(T-14.4) + 46.4
export const itu = (t, ur) => +(0.8 * t + (ur / 100) * (t - 14.4) + 46.4).toFixed(1)
export const ituClass = v => v < 72 ? ['Conforto', 'bg-emerald-100 text-emerald-800'] : v < 79 ? ['Alerta', 'bg-yellow-100 text-yellow-800'] : v < 84 ? ['Perigo', 'bg-orange-100 text-orange-800'] : ['Emergência', 'bg-red-100 text-red-800']

const iso = d => d.toISOString().slice(0, 10)
const seed = s => { let h = 1779033703 ^ s.length; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 3432918353); return () => (h = Math.imul(h ^ h >>> 15, 2246822507), ((h ^= h >>> 13) >>> 0) / 4294967296) }

export function mock(city, farm, days) {
  const out = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5), r = seed(city + farm + iso(d)), wet = r() > .6
    const tmax = +(24 + r() * 11 - (wet ? 3 : 0)).toFixed(1), ur = Math.round(50 + r() * 40 + (wet ? 10 : 0))
    out.push({ data: iso(d), cidade: city, fazenda: farm, chuva: wet ? +(r() * 38).toFixed(1) : 0, tmax, ur: Math.min(ur, 98), itu: itu(tmax, Math.min(ur, 98)), origem: 'mock' })
  }
  return out
}

// INMET: horário -> diário. Pode falhar por CORS; o app cai para mock.
export async function inmet(st, city, farm, days) {
  if (!st) throw new Error('Código da estação INMET não configurado')
  const end = new Date(), start = new Date(end.getTime() - (days - 1) * 864e5)
  const response = await fetch(`https://apitempo.inmet.gov.br/estacao/${iso(start)}/${iso(end)}/${st}`)
  if (!response.ok) throw new Error(`INMET respondeu com HTTP ${response.status}`)
  const rows = await response.json()
  if (!Array.isArray(rows)) throw new Error('Resposta inválida da API do INMET')
  const by = {}
  for (const x of rows) {
    if (!x || !x.DT_MEDICAO) continue
    const o = by[x.DT_MEDICAO] ??= { c: 0, t: [], u: [] }
    const chuva = Number(x.CHUVA), tmax = Number(x.TEM_MAX), ur = Number(x.UMD_INS)
    if (Number.isFinite(chuva)) o.c += chuva
    if (x.TEM_MAX !== null && x.TEM_MAX !== '' && Number.isFinite(tmax)) o.t.push(tmax)
    if (x.UMD_INS !== null && x.UMD_INS !== '' && Number.isFinite(ur)) o.u.push(ur)
  }
  return Object.entries(by).map(([data, o]) => {
    const tmax = o.t.length ? Math.max(...o.t) : 0, ur = o.u.length ? Math.round(o.u.reduce((a, b) => a + b) / o.u.length) : 0
    return { data, cidade: city, fazenda: farm, chuva: +o.c.toFixed(1), tmax, ur, itu: itu(tmax, ur), origem: 'INMET' }
  })
}

export async function toXlsx(rows) {
  const X = await import('https://esm.sh/xlsx@0.18.5')
  const wb = X.utils.book_new()
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet(rows.map(r => ({ Data: r.data, Cidade: r.cidade, Fazenda: r.fazenda, 'Chuva (mm)': r.chuva, 'Tmax (°C)': r.tmax, 'UR (%)': r.ur, ITU: r.itu, Origem: r.origem }))), 'Pluviometria')
  X.writeFile(wb, `pluviometria-goes-${iso(new Date())}.xlsx`)
}