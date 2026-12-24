export const teams = {
  IND: ['India', '🇮🇳', ['Virat Kohli', 'Suryakumar Yadav', 'Rohit Sharma', 'Jasprit Bumrah']],
  AUS: ['Australia', '🇦🇺', ['Travis Head', 'Glenn Maxwell', 'Mitchell Marsh', 'Mitchell Starc']],
  ENG: ['England', '🇬🇧', ['Jos Buttler', 'Harry Brook', 'Phil Salt', 'Jofra Archer']],
  SA: ['South Africa', '🇿🇦', ['Aiden Markram', 'Heinrich Klaasen', 'Reeza Hendricks', 'Kagiso Rabada']],
  NZ: ['New Zealand', '🇳🇿', ['Kane Williamson', 'Glenn Phillips', 'Finn Allen', 'Trent Boult']],
  PAK: ['Pakistan', '🇵🇰', ['Babar Azam', 'Mohammad Rizwan', 'Fakhar Zaman', 'Shaheen Afridi']],
  WI: ['West Indies', '🏝', ['Nicholas Pooran', 'Rovman Powell', 'Brandon King', 'Alzarri Joseph']],
  SL: ['Sri Lanka', '🇱🇰', ['Kusal Mendis', 'Charith Asalanka', 'Pathum Nissanka', 'Wanindu Hasaranga']],
}

export const fixtures = [
  { id: 'ind-aus', sides: ['IND', 'AUS'], status: 'Live', format: 'T20I', series: '1st T20I', venue: 'Wankhede Stadium, Mumbai', runs: 156, wickets: 4, balls: 104, target: 181, recent: [1, 0, 4, 1, 'W', 2] },
  { id: 'eng-sa', sides: ['ENG', 'SA'], status: 'Live', format: 'ODI', series: '2nd ODI', venue: 'Lord’s, London', runs: 218, wickets: 5, balls: 230, target: 277, recent: [0, 1, 1, 4, 0, 1] },
  { id: 'nz-pak', sides: ['NZ', 'PAK'], status: 'Upcoming', format: 'T20I', series: '3rd T20I', venue: 'Eden Park, Auckland', day: 0, time: '7:30 PM' },
  { id: 'wi-sl', sides: ['WI', 'SL'], status: 'Upcoming', format: 'T20I', series: '1st T20I', venue: 'Kensington Oval, Barbados', day: 1, time: '8:00 PM' },
  { id: 'aus-eng', sides: ['AUS', 'ENG'], status: 'Completed', format: 'T20I', series: '3rd T20I', venue: 'Melbourne Cricket Ground', runs: 174, wickets: 5, balls: 114, target: 174, recent: [1, 0, 4, 1, 1, 4] },
]
export const overs = balls => `${Math.floor(balls / 6)}.${balls % 6}`
export const totalBalls = m => m.format === 'ODI' ? 300 : 120
export function matchNote(m) {
  if (m.status === 'Upcoming') return `${fixtureDate(m)} · ${m.time}`
  if (m.stopped) return 'Simulation ended early · No result'
  const left = m.target - m.runs
  if (m.status === 'Completed') return left === 1 ? 'Match tied' : left <= 0 ? `${teams[m.sides[0]][0]} won by ${10 - m.wickets} wickets` : `${teams[m.sides[1]][0]} won by ${left - 1} runs`
  return `${teams[m.sides[0]][0]} need ${left} runs in ${totalBalls(m) - m.balls} balls`
}
export function fixtureDate(m) {
  if (!m.day) return 'Today'
  const date = new Date()
  date.setDate(date.getDate() + m.day)
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(date)
}
export const pickOptions = [
  { label: '0–5 runs', desc: 'The bowlers hold their nerve', percent: 24, photo: 'ball', style: 'bg-[#e7f4ed] text-[#164a36]' },
  { label: '6–10 runs', desc: 'A steady over with a boundary', percent: 52, photo: 'bat', style: 'bg-[#fff0bb] text-[#594209]' },
  { label: '11+ runs', desc: 'The batters go big', percent: 24, photo: 'stumps', style: 'bg-[#e7edf5] text-ink' },
]
export const fans = [
  { name: 'CoverDrive', initials: 'CD', portrait: 2, weekly: 820, overall: 2480, move: 2, color: 'bg-[#ffe3d9] text-[#822c23]' },
  { name: 'YorkerKing', initials: 'YK', portrait: 9, weekly: 780, overall: 2210, move: 1, color: 'bg-[#e5edff] text-[#254789]' },
  { name: 'TheThirdUmp', initials: 'TU', portrait: 6, weekly: 720, overall: 2310, move: -1, color: 'bg-[#e5f5eb] text-[#20563f]' },
  { name: 'BoundaryClub', initials: 'BC', portrait: 17, weekly: 690, overall: 1880, move: 3, color: 'bg-[#fff1c9] text-[#604700]' },
  { name: 'SpinDoctor', initials: 'SD', portrait: 10, weekly: 610, overall: 1960, move: 0, color: 'bg-[#efe6fe] text-[#543185]' },
]
export const seedMessages = {
  'ind-aus': [[0, 'That cover drive is worth watching twice.'], [1, 'Starc has to get the yorker right in this last stretch.'], [2, 'I still think this goes down to the final over.']],
  'eng-sa': [[3, 'England have set this chase up nicely.'], [4, 'Rabada still has a couple of overs to bowl.']],
  'nz-pak': [], 'wi-sl': [], 'aus-eng': [[1, 'Great finish from Australia.']],
}
export const news = [
  ['MATCH ANALYSIS', 'How to pace a tight T20 chase', 'With wickets in hand, striking early in the death overs can take pressure off the last six balls. Watch how the required rate responds to a single boundary.', 'ind-aus'],
  ['TACTICS', 'Why the middle overs matter', 'In a 50-over chase, rotating the strike through the middle overs can make a steep target manageable without taking unnecessary risks.', 'eng-sa'],
  ['FIXTURE PREVIEW', 'What to watch for at Eden Park', 'The short straight boundaries reward clean hitting. Expect both teams to protect that area when the powerplay ends.', 'nz-pak'],
]
