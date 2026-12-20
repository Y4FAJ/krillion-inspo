// Widely recognized examples come first, especially in the state lists.
export const states = `
California|Sacramento
New York|Albany
Texas|Austin
Florida|Tallahassee
Hawaii|Honolulu
Alaska|Juneau
Washington|Olympia
Ohio|Columbus
Nevada|Carson City
Georgia|Atlanta
Illinois|Springfield
Arizona|Phoenix
Michigan|Lansing
Pennsylvania|Harrisburg
Massachusetts|Boston
Colorado|Denver
New Jersey|Trenton
Alabama|Montgomery
Louisiana|Baton Rouge
Virginia|Richmond
North Carolina|Raleigh
Tennessee|Nashville
Utah|Salt Lake City
Oregon|Salem
Mississippi|Jackson
Maryland|Annapolis
Indiana|Indianapolis
Kentucky|Frankfort
Kansas|Topeka
Minnesota|Saint Paul~St Paul
Montana|Helena
Oklahoma|Oklahoma City
South Carolina|Columbia
New Mexico|Santa Fe
Maine|Augusta
Wisconsin|Madison
Missouri|Jefferson City
Connecticut|Hartford
Arkansas|Little Rock
Idaho|Boise
Iowa|Des Moines
Wyoming|Cheyenne
Rhode Island|Providence
Nebraska|Lincoln
North Dakota|Bismarck
South Dakota|Pierre
Vermont|Montpelier
West Virginia|Charleston
New Hampshire|Concord
Delaware|Dover`.trim().split('\n').map(row => row.split('|'))

// Atomic number = array index + 1
export const elements = `
Hydrogen H
Helium He
Lithium Li
Beryllium Be
Boron B
Carbon C
Nitrogen N
Oxygen O
Fluorine F
Neon Ne
Sodium Na
Magnesium Mg
Aluminium~aluminum Al
Silicon Si
Phosphorus P
Sulfur~sulphur S
Chlorine Cl
Argon Ar
Potassium K
Calcium Ca
Scandium Sc
Titanium Ti
Vanadium V
Chromium Cr
Manganese Mn
Iron Fe
Cobalt Co
Nickel Ni
Copper Cu
Zinc Zn
Gallium Ga
Germanium Ge
Arsenic As
Selenium Se
Bromine Br
Krypton Kr
Rubidium Rb
Strontium Sr
Yttrium Y
Zirconium Zr
Niobium Nb
Molybdenum Mo
Technetium Tc
Ruthenium Ru
Rhodium Rh
Palladium Pd
Silver Ag
Cadmium Cd
Indium In
Tin Sn
Antimony Sb
Tellurium Te
Iodine I
Xenon Xe
Caesium~cesium Cs
Barium Ba
Lanthanum La
Cerium Ce
Praseodymium Pr
Neodymium Nd
Promethium Pm
Samarium Sm
Europium Eu
Gadolinium Gd
Terbium Tb
Dysprosium Dy
Holmium Ho
Erbium Er
Thulium Tm
Ytterbium Yb
Lutetium Lu
Hafnium Hf
Tantalum Ta
Tungsten~wolfram W
Rhenium Re
Osmium Os
Iridium Ir
Platinum Pt
Gold Au
Mercury Hg
Thallium Tl
Lead Pb
Bismuth Bi
Polonium Po
Astatine At
Radon Rn
Francium Fr
Radium Ra
Actinium Ac
Thorium Th
Protactinium Pa
Uranium U
Neptunium Np
Plutonium Pu
Americium Am
Curium Cm
Berkelium Bk
Californium Cf
Einsteinium Es
Fermium Fm
Mendelevium Md
Nobelium No
Lawrencium Lr
Rutherfordium Rf
Dubnium Db
Seaborgium Sg
Bohrium Bh
Hassium Hs
Meitnerium Mt
Darmstadtium Ds
Roentgenium Rg
Copernicium Cn
Nihonium Nh
Flerovium Fl
Moscovium Mc
Livermorium Lv
Tennessine Ts
Oganesson Og`.trim().split('\n').map(row=>row.replace(' ', '~'))

export const teams = {
  NBA: 'Los Angeles Lakers~la lakers,Chicago Bulls,Golden State Warriors~gsw,Boston Celtics,Miami Heat,New York Knicks~ny knicks,Dallas Mavericks~mavs,Los Angeles Clippers~la clippers,Brooklyn Nets,Philadelphia 76ers~sixers,Toronto Raptors,Milwaukee Bucks,Houston Rockets,Denver Nuggets,San Antonio Spurs,Phoenix Suns,Cleveland Cavaliers~cavs,Oklahoma City Thunder~okc,Memphis Grizzlies,Atlanta Hawks,Minnesota Timberwolves~wolves,Orlando Magic,Detroit Pistons,Charlotte Hornets,Portland Trail Blazers~blazers,Utah Jazz,Sacramento Kings,Washington Wizards,Indiana Pacers,New Orleans Pelicans',
  NFL: 'Kansas City Chiefs,Dallas Cowboys,Philadelphia Eagles,San Francisco 49ers~niners~sf 49ers,New England Patriots,New York Giants~ny giants,Green Bay Packers,Miami Dolphins,Chicago Bears,Pittsburgh Steelers,Buffalo Bills,Las Vegas Raiders,Detroit Lions,New York Jets~ny jets,Los Angeles Rams~la rams,Seattle Seahawks,Denver Broncos,Baltimore Ravens,Minnesota Vikings,Washington Commanders,Tampa Bay Buccaneers~bucs,Cincinnati Bengals,Houston Texans,Los Angeles Chargers~la chargers,New Orleans Saints,Atlanta Falcons,Cleveland Browns,Indianapolis Colts,Arizona Cardinals,Carolina Panthers,Tennessee Titans,Jacksonville Jaguars',
  MLB: 'New York Yankees~ny yankees,Los Angeles Dodgers~la dodgers,Boston Red Sox~red sox,Chicago Cubs,New York Mets~ny mets,Toronto Blue Jays~blue jays,San Francisco Giants~sf giants,Philadelphia Phillies,Houston Astros,Atlanta Braves,Chicago White Sox~white sox,Los Angeles Angels~la angels,Texas Rangers,San Diego Padres,Miami Marlins,Seattle Mariners,St. Louis Cardinals,Oakland Athletics~as~oakland as,Detroit Tigers,Arizona Diamondbacks~dbacks,Baltimore Orioles,Cincinnati Reds,Cleveland Guardians,Pittsburgh Pirates,Tampa Bay Rays,Milwaukee Brewers,Minnesota Twins,Washington Nationals,Colorado Rockies,Kansas City Royals',
  'Premier League': 'Manchester United~man utd~man united~man u~united~mufc,Manchester City~man city~mcfc,Arsenal~afc,Liverpool~lfc,Chelsea~cfc,Tottenham Hotspur~tottenham~spurs,Newcastle United~newcastle,Aston Villa~villa,West Ham United~west ham,Everton,Brighton and Hove Albion~brighton,Leicester City~leicester,Wolverhampton Wanderers~wolves,Crystal Palace~palace,Fulham,Nottingham Forest~forest~notts forest,AFC Bournemouth~bournemouth,Brentford,Southampton,Ipswich Town~ipswich'
}

export const parks = 'Yellowstone,Yosemite,Grand Canyon,Zion,Grand Teton,Redwood,Sequoia,Glacier,Death Valley,Joshua Tree,Rocky Mountain,Everglades,Arches,Bryce Canyon,Acadia,Great Smoky Mountains~smoky mountains~smokies,Badlands,Denali,Olympic,Mount Rainier~mt rainier,Crater Lake,Hawaiʻi Volcanoes~hawaii volcanoes,Canyonlands,Capitol Reef,Shenandoah,Big Bend,Kings Canyon,Great Basin,White Sands,Hot Springs,Mammoth Cave,Carlsbad Caverns,Great Sand Dunes,Saguaro,Petrified Forest,Biscayne,Channel Islands,Virgin Islands,Glacier Bay,Kenai Fjords,Mesa Verde,Lassen Volcanic,Haleakalā,Dry Tortugas,Cuyahoga Valley,Theodore Roosevelt,North Cascades,Guadalupe Mountains,Black Canyon of the Gunnison~black canyon,Indiana Dunes,New River Gorge,Isle Royale,Katmai,Pinnacles,Wind Cave,Voyageurs,Congaree,Gates of the Arctic,Lake Clark,Wrangell–St. Elias,American Samoa~national park of american samoa,Gateway Arch,Kobuk Valley'.split(',')

export const presidents = 'George Washington,Abraham Lincoln,Barack Obama,Donald Trump,Joe Biden~joseph biden,John F. Kennedy~john kennedy~jfk,George W. Bush~george walker bush~bush jr,Thomas Jefferson,Theodore Roosevelt~teddy roosevelt,Franklin D. Roosevelt~franklin roosevelt~fdr,Bill Clinton~william clinton,Ronald Reagan,Richard Nixon,George H. W. Bush~george herbert walker bush~bush sr,John Adams,Jimmy Carter~james carter,Andrew Jackson,James Madison,Dwight D. Eisenhower~dwight eisenhower,Lyndon B. Johnson~lyndon johnson~lbj,Ulysses S. Grant~ulysses grant,Woodrow Wilson,Harry S. Truman~harry truman,Gerald Ford,James Monroe,Herbert Hoover,William Howard Taft~william taft,Grover Cleveland,John Quincy Adams,Andrew Johnson,Martin Van Buren~van buren,William McKinley,Calvin Coolidge,James K. Polk~james polk,James A. Garfield~james garfield,Zachary Taylor,Warren G. Harding~warren harding,John Tyler,William Henry Harrison,James Buchanan,Benjamin Harrison,Franklin Pierce,Rutherford B. Hayes~rutherford hayes,Millard Fillmore,Chester A. Arthur~chester arthur'.split(',')
