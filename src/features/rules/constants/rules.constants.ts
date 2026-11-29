export type PrizeRow = {
  position: string
  amount: string
  note?: string
}

export const PRIZE_ROWS: PrizeRow[] = [
  { position: '1°', amount: '$20.000', note: 'Regalo de cumpleaños (tope $250.000)' },
  { position: '2°', amount: '$25.000', note: 'Camiseta o indumentaria deportiva (tope $150.000)' },
  { position: '3°', amount: '$30.000', note: 'Short o pelota (tope $100.000)' },
  { position: '4°', amount: '$35.000' },
  { position: '5°', amount: '$40.000' },
  { position: '6°', amount: '$45.000' },
  { position: '7°', amount: '$50.000' },
  { position: '8°', amount: '$57.000', note: 'Se encarga del regalo del 3° puesto' },
  { position: '9°', amount: '$63.000', note: 'Se encarga del regalo del 2° puesto' },
  { position: '10°', amount: '$65.000', note: 'Se encarga del regalo del 1° puesto' },
  { position: '11°', amount: '$70.000', note: 'Se encarga de las camisetas' },
]
