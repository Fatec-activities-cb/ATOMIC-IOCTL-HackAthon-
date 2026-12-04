import assert from 'node:assert/strict'
import { CITIES, COORDS, itu, ituClass, reference, today, weatherText } from '../js/lib.js'

assert.ok(CITIES.length >= 5, 'CITIES incompleto')
assert.ok(COORDS.Piraju?.lat && COORDS.Piraju?.lon, 'Piraju sem coordenadas')
assert.equal(itu(30, 80), 82.9)
assert.equal(ituClass(70)[0], 'Conforto')
assert.equal(ituClass(75)[0], 'Alerta')
assert.equal(ituClass(80)[0], 'Perigo')
assert.equal(ituClass(85)[0], 'Emergência')
assert.equal(weatherText(3), 'Nublado')
assert.match(today(), /^\d{4}-\d{2}-\d{2}$/)

const times = []
const humidity = []
for (const day of ['2026-12-04', '2026-12-05', '2026-12-06']) {
  for (let hour = 0; hour < 24; hour++) {
    times.push(`${day}T${String(hour).padStart(2, '0')}:00`)
    humidity.push(80)
  }
}

globalThis.fetch = async () => ({
  ok: true,
  json: async () => ({
    current: { temperature_2m: 18.8, relative_humidity_2m: 88, precipitation: 0, weather_code: 3 },
    hourly: { time: times, relative_humidity_2m: humidity },
    daily: {
      time: ['2026-12-04', '2026-12-05', '2026-12-06'],
      temperature_2m_max: [26.8, 21.3, 22.1],
      precipitation_sum: [0, 8.5, 22.3],
    },
  }),
})

const result = await reference('Piraju')
assert.equal(result.rows.length, 3)
assert.equal(result.rows[0].ur, 80)
assert.equal(result.rows[2].chuva, 22.3)
assert.equal(result.today.data, '2026-12-04')

console.log('lib.js ok')
