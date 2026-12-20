import atlas from './data/atlas.js'
import films from './data/cinema.js'
import football from './data/football.js'
import names from './data/names.js'
import sets from './data/collections.js'
import more from './data/more.js'
import extra from './data/extra.js'
import { states, elements, teams, presidents, parks } from './data/lists.js'

export const bank = []
const label = s => s.split('~')[0]
const plain = s => s.normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '')
const byRank = list => {
  const order = new Map(list.map((v, i) => [v, i]))
  return (a,b) => (order.get(a) ?? Infinity) - (order.get(b) ?? Infinity)
}

// Only create questions with enough different answers for all six tiers.
function add(topic, text, list, family = 'classic') {
  const answers = [...new Set(list)]
  if (answers.length >= 6) bank.push({ topic, text, answers, family })
}
for (const [topic, lines] of Object.entries({...sets, ...more, ...extra})) {
  for (const line of lines.trim().split('\n')) {
    const [text, answers] = line.split('|')
    add(topic, text, answers.split(','))
  }
}

// Filters are applied to full names. Preserve the original familiarity order.
function variations(topic, noun, list, read = label) {
  const variants = {
    Aluminium:['Aluminum'], Sulfur:['Sulphur'], Caesium:['Cesium'], Türkiye:['Turkey'],
    'Ivory Coast':['Côte d’Ivoire'], Czechia:['Czech Republic'], 'Cape Verde':['Cabo Verde'],
    'Timor-Leste':['East Timor'], 'DR Congo':['Democratic Republic of the Congo']
  }
  const strings = list.map(item => {
    const name = read(item)
    return [name,...variants[name]??[]].map(plain)
  })
  const make = (suffix, fn) => {
    const filtered = list.flatMap((answer,i)=>{
      if(fn(strings[i][0])) return [answer]
      const alt=strings[i].findIndex(fn)
      return alt>0 ? [variants[read(answer)][alt-1]+'~'+answer] : []
    })
    add(topic,`Name ${noun} ${suffix}.`,filtered,'spelling')
  }
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    make(`starting with ${letter}`, s => s.startsWith(letter))
    make(`ending in ${letter}`, s => s.endsWith(letter))
    make(`containing the letter ${letter}`, s => s.includes(letter))
    make(`with exactly two ${letter}’s`, s => s.split(letter).length === 3)
  }
  for (let n=3; n<=14; n++) make(`with ${n} letters`, s => s.length === n)
  make('with a double letter', s => /(.)\1/.test(s))
  make('starting with a vowel', s => /^[AEIOU]/.test(s))
  make('ending in a vowel', s => /[AEIOU]$/.test(s))
}

const compareCode = byRank(countrySet())
const countries = atlas.slice().sort((a,b) => compareCode(a[0],b[0]))
function countrySet() {
  return `USA GBR FRA CHN JPN DEU ITA CAN BRA AUS IND RUS ESP MEX ARG EGY ZAF KOR GRC NZL PRT NLD SWE TUR IRL CHE THA NOR DNK PAK SAU POL BEL AUT IDN VNM IRN UKR SGP FIN ISL PER MAR ARE NGA KEN ISR CHL COL JAM CUB IRQ PRK HUN HRV CZE PHL QAT BGD VEN MYS AFG ROU BHS JOR CMR SRB LUX MNG CRI PAN LKA MCO CYP NPL URY ETH MLT TUN UGA TZA GEO MLI DZA GHA LBN MDG ZWE COD SYR KAZ ZMB LVA LTU EST FJI SVN BOL SVK
    ECU DOM SOM BGR MDV ALB SEN HTI SDN KHM PRY YEM ARM BLR CIV BIH RWA PNG AND AZE TTO LBY NAM UZB KWT TCD GIN AGO OMN MMR GTM LIE HND LAO BHR MKD MUS BRB KIR NIC LCA TON SMR MNE SSD WSM SYC BWA MOZ GUY LBR SLV KGZ GAB BLZ NER COG TKM BTN GMB LSO SLE MDA CAF MWI FSM BFA SLB ERI TGO TJK BEN BRN MHL CPV GNQ VUT GRD BDI DJI SUR ATG COM PLW DMA GNB SWZ KNA VCT TLS MRT TUV NRU STP`.split(/\s+/)
}
const alt = {USA:'US~USA~America~united states of america',GBR:'UK~Britain~Great Britain',NLD:'Holland',ARE:'UAE',CZE:'Czech Republic',KOR:'Republic of Korea',PRK:'DPRK',COD:'DRC~Democratic Republic of the Congo~Congo Kinshasa',COG:'Congo~Congo Brazzaville',CIV:'Côte d’Ivoire',TUR:'Turkey',TLS:'East Timor',CPV:'Cabo Verde',SWZ:'Swaziland',MMR:'Burma',BIH:'Bosnia~Bosnia Herzegovina',FSM:'Federated States of Micronesia',MKD:'Macedonia',LAO:'Lao PDR',RUS:'Russian Federation',IRL:'Republic of Ireland',TTO:'Trinidad',KNA:'St Kitts and Nevis',LCA:'St Lucia',VCT:'St Vincent and the Grenadines'}
const capitalAlt = {'Washington, D.C.':'Washington~DC',Kyiv:'Kiev',Ulaanbaatar:'Ulan Bator',Beijing:'Peking','New Delhi':'Delhi','Sri Jayawardenepura Kotte':'Kotte',Astana:'Nur Sultan',Luxembourg:'Luxembourg City', 'South Tarawa':'Tarawa','Saint John’s':'St Johns'}
const withAlias = (name, extra) => extra ? name+'~'+extra : name
const country = ([id, name]) => withAlias(name, alt[id])
const capitals = rows => rows.flatMap(row => row[3].split('|').filter(Boolean).map(city=>withAlias(city, capitalAlt[city])))
add('Geography','Name a country that’s a member of the United Nations.',countries.map(country))
add('Geography','Name a landlocked UN member country.', countries.filter(p=>p[4]).map(country))
add('Geography','Name the capital city of a UN member country.',capitals(countries))
variations('Geography','a UN member country',countries.map(country))
variations('Geography','a UN member’s capital',capitals(countries))
for (const region of ['Europe','Oceania','Asia','Africa','Americas','South America']) {
  const subset = countries.filter(([code,,continent])=>{
    if (region === 'South America') return 'ARG BOL BRA CHL COL ECU GUY PRY PER SUR URY VEN'.split(' ').includes(code)
    if (region==='Asia' && ['RUS','CYP'].includes(code)) return true
    if (region==='Europe' && ['TUR','KAZ','GEO','ARM','AZE'].includes(code)) return true
    return region===continent
  })
  const location = region==='Americas' ? 'the Americas' : region
  add('Geography',`Name a UN member country in ${location}.`,subset.map(country))
  add('Geography',`Name a national capital in ${location}.`, capitals(subset.filter(([code])=>{
    if (region==='Asia') return code!=='RUS'
    if (region==='Europe') return !['TUR','KAZ','GEO','ARM','AZE'].includes(code)
    return true
  })))
  add('Geography',`Name a landlocked country in ${location} that belongs to the UN.`,subset.filter(p=>p[4]).map(country))
  variations('Geography',`a UN member country in ${location}`,subset.map(country))
}
for (const [code,name,,,,edges] of countries) {
  const ids=edges.split(' ')
  if (code==='BRA' || code==='SUR') ids.push('FRA')
  if (code==='FRA') ids.push('BRA','SUR','NLD')
  add('Geography',`Name a UN member with a land border with ${['COD','CAF','COG'].includes(code)?'the ':''}${name}.`,
    countries.filter(p=>ids.includes(p[0])).map(country),'borders')
}

add('USA','Name one of the 50 US states.', states.map(s=>s[0]))
add('USA','Name a US state capital.',states.map(s=>s[1]))
add('USA','Name one of the 63 US national parks in 2024.',parks)
variations('USA','a US state',states.map(s=>s[0]))
variations('USA','a US state capital',states.map(s=>s[1]))
variations('USA','a US national park (2024)',parks)
const surname = s => label(s).replace(/\s+(Jr\.?|III|II)$/i,'').split(' ').at(-1)
const allowLast = s => s+'~'+surname(s)
add('History','Name a US president who held office before 2025.',presidents.map(allowLast))
variations('History','a US president’s surname (through 2024)',[...new Set(presidents.map(surname))])

const elementRank = byRank('O H C Au He Ag Fe Na N Li Cu Ca K U Ne Al Cl Pb Zn Hg Mg S Si Ti Pu F Pt Ni Ar I Ra B Xe Mn Kr P Co Cr Br Be Ba Sn As Fr W Rn Cs Bi Og Rb Sr Po Pd V Ga Se Te Cd Th Zr Ge Sb At Nd Os Pa Ru Rg Sg'.split(' '))
function rankedElements(items) { return items.slice().sort((a,b)=>elementRank(a.split('~').at(-1),b.split('~').at(-1))) }
add('Chemistry','Name any element on the periodic table.',rankedElements(elements))
add('Chemistry','Name an element with a one-letter chemical symbol.',rankedElements(elements.filter(e=>e.split('~').at(-1).length===1)))
variations('Chemistry','a chemical element',rankedElements(elements))
for (const size of [10,20,30,50]) {
  for (let n=0; n<118; n+=size) {
    const end = Math.min(118,n+size)
    if(size!==10 && end-n < size-3) continue
    add('Chemistry',`Name an element with atomic number ${n+1}–${end}.`,rankedElements(elements.slice(n,end)),'numbers')
  }
}
for (const [i, start] of [0,2,10,18,36,54,86].entries()) {
  add('Chemistry',`Name an element in row ${i+1} of the periodic table.`,rankedElements(elements.slice(start,[2,10,18,36,54,86,118][i])),'numbers')
}

for(const [league,raw] of Object.entries(teams)) {
  const title = league==='Premier League' ? 'a 2024–25 Premier League club' : `${league==='MLB'?'a':'an'} ${league} team from 2024`
  const list=raw.split(',').map(s=>league==='Premier League'?s:allowLast(s))
  add('Sport',`Name ${title}.`,list)
  if (league!=='Premier League') variations('Sport',`a full 2024 ${league} team name`, list)
}
const familiarTeams = byRank('Brazil,Argentina,France,Germany,West Germany,England,Spain,Italy,Portugal,Netherlands,USA,Japan,Mexico,South Korea,Croatia,Belgium,Uruguay,Australia'.split(','))
for(const [year,entries] of Object.entries(football)) {
  const expand = team => withAlias(team, {USA:'US~United States~United States of America','United States':'USA~US','West Germany':'Germany','Soviet Union':'ussr','Côte d’Ivoire':'ivory coast',"Côte d'Ivoire":'ivory coast','Czech Republic':'Czechia','Bosnia-Herzegovina':'bosnia~bosnia and herzegovina',Ireland:'Republic of Ireland', Netherlands:'Holland'}[team])
  for(const [stage,n] of [['played at',32],['reached the round of 16 at',16],['made the quarter-finals at',8]]) {
    add('Sport',`Name a team that ${stage} the ${year} men’s World Cup.`, entries.slice(0,n).sort(familiarTeams).map(expand),'cup')
  }
}

for(const [key,list] of Object.entries(names)){
  const [year,sex]=key.split(' ')
  add('Names',`Name a top 100 US baby name for ${sex}s in ${year}.`,list,'names')
  add('Names',`Name a top 10 US baby name for ${sex}s in ${year}.`,list.slice(0,10),'names')
  variations('Names',`a top 100 US baby name for ${sex}s in ${year}`,list)
}

const categories={picture:'Best Picture',effects:'Visual Effects',animation:'Animated Feature',score:'Original Score',costume:'Costume Design',cinematography:'Cinematography',director:'Best Director',actor:'Best Actor',actress:'Best Actress',supportingActor:'Supporting Actor',supportingActress:'Supporting Actress'}
const blockbuster = /titanic|interstellar|oppenheimer|return of the king|star wars|spider.man|barbie|harry potter|dune|lord of the rings|inception|lion king|joker|avatar|frozen|batman|toy story|forrest gump|la la land|gravity|nemo|mad max|iron man|disney|shrek|leonardo dicaprio|meryl streep|tom hanks|emma stone|brad pitt|nolan|spielberg|jennifer lawrence|heath ledger|denzel washington|scorsese|kate winslet/i
function aliases(value,person){
  if(person) return allowLast(value)
  const short = value.split(': ').at(-1)
  const extra = {"Guillermo del Toro's Pinocchio":'Pinocchio','WALL-E':'wall e', 'Dune: Part Two':'dune 2','The Lord of the Rings: The Return of the King':'lotr return of the king~return of the king','Birdman or (The Unexpected Virtue of Ignorance)':'birdman','Zootopia':'zootropolis','The Incredibles':'incredibles'}
  return withAlias(value,extra[value] ?? (short.length>=5 && short!==value ? short : ''))
}
for(const [key,years] of Object.entries(films)){
  const person = /actor|actress|director/i.test(key)
  const totals = new Map()
  for(const name of Object.values(years).flat()){
    const v=name.replace(/^\*/,'')
    totals.set(v, (totals.get(v)??0) + (name.startsWith('*')?4:1) + (blockbuster.test(v)?10:0))
  }
  for(const size of [3,5,10,37]) {
    for(let start=(key==='animation'?2002:1990);start<=2026;start+=size){
      const end=Math.min(start+size-1,2026)
      if (end-start<2 || end-start+1<size && size!==37) continue
      const titles=Object.entries(years).filter(([year])=>year>=start && year<=end).flatMap(([,items])=>items)
      for(const won of size>=10?[true,false]:[false]) {
        const values = [...new Set(titles.filter(s=>!won||s.startsWith('*')).map(s=>s.replace(/^\*/,'')))]
        values.sort((a,b)=>totals.get(b)-totals.get(a))
        const who = person ? 'someone' : 'a movie'
        const what = won ? `${person?'who':'that'} won ${categories[key]}` : `nominated for ${categories[key]}`
        add('Cinema', `Name ${who} ${what} at the ${start}–${end} Oscars.`,values.map(v=>aliases(v,person)),'oscars')
      }
    }
  }
}
