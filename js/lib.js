export const CITIES = ['Piraju', 'Capão Bonito', 'Tejupá', 'São Roque', 'Ibiúna']

export const COORDS = {
  'Piraju': { lat: -23.1936, lon: -49.3844 },
  'Capão Bonito': { lat: -24.0058, lon: -48.3494 },
  'Tejupá': { lat: -23.3433, lon: -49.3747 },
  'São Roque': { lat: -23.5292, lon: -47.1353 },
  'Ibiúna': { lat: -23.6564, lon: -47.2225 },
}

export const REFERENCE_MODEL = 'AIFS (ECMWF)'
export const REFERENCE_DAYS = 3

// ITU (THI): 0.8*T + UR/100*(T-14.4) + 46.4
export const itu = (t, ur) => +(0.8 * t + (ur / 100) * (t - 14.4) + 46.4).toFixed(1)

export const ituClass = v =>
  v < 72 ? ['Conforto', 'bg-emerald-100 text-emerald-800'] :
  v < 79 ? ['Alerta', 'bg-amber-100 text-amber-800'] :
  v < 84 ? ['Perigo', 'bg-orange-100 text-orange-800'] :
  ['Emergência', 'bg-red-100 text-red-800']

const WMO = {
  0: 'Céu limpo', 1: 'Predomínio de sol', 2: 'Parcialmente nublado', 3: 'Nublado',
  45: 'Nevoeiro', 48: 'Nevoeiro com geada',
  51: 'Garoa leve', 53: 'Garoa', 55: 'Garoa forte',
  61: 'Chuva leve', 63: 'Chuva', 65: 'Chuva forte',
  66: 'Chuva congelante', 67: 'Chuva congelante forte',
  71: 'Neve leve', 73: 'Neve', 75: 'Neve forte',
  80: 'Pancadas leves', 81: 'Pancadas', 82: 'Pancadas fortes',
  95: 'Trovoada', 96: 'Trovoada com granizo', 99: 'Trovoada forte com granizo',
}
export const weatherText = code => WMO[code] ?? '—'

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Open-Meteo é usada apenas como referência macro, somente leitura.
// Nenhum dado do produtor passa por aqui e nada é salvo.
export async function reference(city, days = REFERENCE_DAYS) {
  const c = COORDS[city]
  if (!c) throw new Error('Cidade desconhecida')
  const params = new URLSearchParams({
    latitude: c.lat,
    longitude: c.lon,
    daily: 'temperature_2m_max,precipitation_sum',
    hourly: 'relative_humidity_2m',
    current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code',
    forecast_days: days,
    timezone: 'auto',
    models: 'ecmwf_aifs025_single',
  })
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
  const data = await response.json()
  if (!response.ok || data.error) throw new Error(data.reason || `Open-Meteo HTTP ${response.status}`)

  const humByDay = {}
  const times = data.hourly?.time ?? []
  const hums = data.hourly?.relative_humidity_2m ?? []
  times.forEach((t, i) => { (humByDay[t.slice(0, 10)] ??= []).push(hums[i]) })
  const avg = a => a?.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0

  const daily = data.daily
  if (!daily?.time?.length) throw new Error('Open-Meteo sem previsão')
  const rows = daily.time.map((date, i) => {
    const tmax = +(daily.temperature_2m_max[i] ?? 0)
    const ur = avg(humByDay[date]) || data.current?.relative_humidity_2m || 0
    return {
      data: date,
      chuva: +(daily.precipitation_sum[i] ?? 0).toFixed(1),
      tmax,
      ur,
      itu: itu(tmax, ur),
    }
  })
  return { rows, current: data.current, today: rows[0] }
}
