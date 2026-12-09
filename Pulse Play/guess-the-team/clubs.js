/* Guess the Team: the club database.
   Leagues are the 2025–26 season (2025 for leagues that run in the calendar year). Update them each summer.
   Each league: [country, league, default tier, clubs]
   Each club:   [name, city, year founded, colours, tier (optional), country (optional, if not the league's)]
   Tier = the difficulty that can pick the club as the answer:
     1 Easy   = well-known clubs, mostly European
     2 Medium = the rest of the major leagues
     3 Hard   = every other league
   Colours use the swatch names in game.js (SWC). Founding years were checked against Wikidata. */
const CLUB_LEAGUES=[
["England","Premier League",2,[
 ["Arsenal","London",1886,"red,white",1],["Aston Villa","Birmingham",1874,"claret,sky blue",1],["Bournemouth","Bournemouth",1899,"red,black"],["Brentford","London",1889,"red,white"],
 ["Brighton","Brighton",1901,"blue,white"],["Burnley","Burnley",1882,"claret,sky blue"],["Chelsea","London",1905,"blue",1],["Crystal Palace","London",1905,"red,blue"],
 ["Everton","Liverpool",1878,"blue,white",1],["Fulham","London",1879,"white,black"],["Leeds United","Leeds",1919,"white",1],["Liverpool","Liverpool",1892,"red",1],
 ["Man City","Manchester",1880,"sky blue,white",1],["Man United","Manchester",1878,"red,white",1],["Newcastle","Newcastle",1892,"black,white",1],["Nottingham Forest","Nottingham",1865,"red,white"],
 ["Sunderland","Sunderland",1879,"red,white"],["Tottenham","London",1882,"white,navy",1],["West Ham","London",1895,"claret,sky blue",1],["Wolves","Wolverhampton",1877,"gold,black"]]],
["England","Championship",3,[
 ["Birmingham City","Birmingham",1875,"blue,white"],["Blackburn Rovers","Blackburn",1875,"blue,white"],["Bristol City","Bristol",1894,"red,white"],["Charlton Athletic","London",1905,"red,white"],
 ["Coventry City","Coventry",1883,"sky blue"],["Derby County","Derby",1884,"white,black"],["Hull City","Hull",1904,"orange,black"],["Ipswich Town","Ipswich",1878,"blue,white"],
 ["Leicester City","Leicester",1884,"blue,white",1],["Middlesbrough","Middlesbrough",1876,"red,white"],["Millwall","London",1885,"navy,white"],["Norwich City","Norwich",1902,"yellow,green"],
 ["Oxford United","Oxford",1893,"yellow,navy"],["Portsmouth","Portsmouth",1898,"blue,white"],["Preston North End","Preston",1880,"white,navy"],["QPR","London",1882,"blue,white"],
 ["Sheffield United","Sheffield",1889,"red,white"],["Sheffield Wednesday","Sheffield",1867,"blue,white"],["Southampton","Southampton",1885,"red,white"],["Stoke City","Stoke-on-Trent",1863,"red,white"],
 ["Swansea City","Swansea",1912,"white",3,"Wales"],["Watford","Watford",1881,"yellow,black"],["West Brom","West Bromwich",1878,"navy,white"],["Wrexham","Wrexham",1864,"red,white",3,"Wales"]]],
["England","League One",3,[
 ["AFC Wimbledon","London",2002,"blue,yellow"],["Barnsley","Barnsley",1887,"red,white"],["Blackpool","Blackpool",1887,"orange,white"],["Bolton Wanderers","Bolton",1874,"white,navy"],
 ["Bradford City","Bradford",1903,"claret,yellow"],["Burton Albion","Burton upon Trent",1950,"yellow,black"],["Cardiff City","Cardiff",1899,"blue,white",3,"Wales"],["Doncaster Rovers","Doncaster",1879,"red,white"],
 ["Exeter City","Exeter",1904,"red,white"],["Huddersfield Town","Huddersfield",1908,"blue,white"],["Leyton Orient","London",1881,"red,white"],["Lincoln City","Lincoln",1884,"red,white"],
 ["Luton Town","Luton",1885,"orange,navy"],["Mansfield Town","Mansfield",1897,"yellow,blue"],["Northampton Town","Northampton",1897,"claret,white"],["Peterborough United","Peterborough",1934,"blue,white"],
 ["Plymouth Argyle","Plymouth",1886,"green,white"],["Port Vale","Stoke-on-Trent",1876,"white,black"],["Reading","Reading",1871,"blue,white"],["Rotherham United","Rotherham",1925,"red,white"],
 ["Stevenage","Stevenage",1976,"red,white"],["Stockport County","Stockport",1883,"blue,white"],["Wigan Athletic","Wigan",1932,"blue,white"],["Wycombe Wanderers","High Wycombe",1887,"navy,sky blue"]]],
["Spain","La Liga",2,[
 ["Alavés","Vitoria-Gasteiz",1921,"blue,white"],["Athletic Club","Bilbao",1898,"red,white",1],["Atlético Madrid","Madrid",1903,"red,white",1],["Barcelona","Barcelona",1899,"claret,blue",1],
 ["Celta Vigo","Vigo",1923,"sky blue,white"],["Elche","Elche",1923,"white,green"],["Espanyol","Barcelona",1900,"blue,white"],["Getafe","Getafe",1983,"blue"],
 ["Girona","Girona",1930,"red,white"],["Levante","Valencia",1909,"claret,blue"],["Mallorca","Palma",1916,"red,black"],["Osasuna","Pamplona",1920,"red,navy"],
 ["Rayo Vallecano","Madrid",1924,"white,red"],["Real Betis","Seville",1907,"green,white",1],["Real Madrid","Madrid",1902,"white",1],["Real Oviedo","Oviedo",1926,"blue,white"],
 ["Real Sociedad","San Sebastián",1909,"blue,white",1],["Sevilla","Seville",1890,"white,red",1],["Valencia","Valencia",1919,"white,black",1],["Villarreal","Villarreal",1923,"yellow",1]]],
["Spain","Segunda División",3,[
 ["Albacete","Albacete",1940,"white,black"],["Almería","Almería",1989,"red,white"],["Andorra","Andorra la Vella",1942,"blue,yellow,red",3,"Andorra"],["Burgos","Burgos",1985,"white,black"],
 ["Cádiz","Cádiz",1910,"yellow,blue"],["Castellón","Castellón de la Plana",1922,"black,white"],["Ceuta","Ceuta",1956,"white,black"],["Córdoba","Córdoba",1954,"white,green"],
 ["Cultural Leonesa","León",1923,"white"],["Deportivo La Coruña","A Coruña",1906,"blue,white"],["Eibar","Eibar",1940,"claret,blue"],["Granada","Granada",1931,"red,white"],
 ["Huesca","Huesca",1960,"claret,blue"],["Las Palmas","Las Palmas",1949,"yellow,blue"],["Leganés","Leganés",1928,"white,blue"],["Málaga","Málaga",1994,"sky blue,white"],
 ["Mirandés","Miranda de Ebro",1927,"red,black"],["Racing Santander","Santander",1913,"green,white"],["Real Sociedad B","San Sebastián",1951,"blue,white"],["Real Valladolid","Valladolid",1928,"purple,white"],
 ["Sporting Gijón","Gijón",1905,"red,white"],["Real Zaragoza","Zaragoza",1932,"white,blue"]]],
["Germany","Bundesliga",2,[
 ["Augsburg","Augsburg",1907,"red,green,white"],["Union Berlin","Berlin",1966,"red,white"],["Werder Bremen","Bremen",1899,"green,white",1],["Dortmund","Dortmund",1909,"yellow,black",1],
 ["Eintracht Frankfurt","Frankfurt",1899,"black,red",1],["Freiburg","Freiburg",1904,"red,black"],["Hamburger SV","Hamburg",1887,"blue,white,black",1],["Heidenheim","Heidenheim",1846,"red,blue"],
 ["Hoffenheim","Sinsheim",1899,"blue,white"],["FC Köln","Cologne",1948,"red,white"],["Leverkusen","Leverkusen",1904,"red,black",1],["Mainz","Mainz",1905,"red,white"],
 ["Borussia Mönchengladbach","Mönchengladbach",1900,"black,white,green",1],["Bayern Munich","Munich",1900,"red,white",1],["RB Leipzig","Leipzig",2009,"white,red",1],["St. Pauli","Hamburg",1910,"brown,white"],
 ["Stuttgart","Stuttgart",1893,"white,red",1],["Wolfsburg","Wolfsburg",1945,"green,white",1]]],
["Germany","2. Bundesliga",3,[
 ["Arminia Bielefeld","Bielefeld",1905,"blue,white,black"],["VfL Bochum","Bochum",1848,"blue,white"],["Eintracht Braunschweig","Braunschweig",1895,"yellow,blue"],["Darmstadt 98","Darmstadt",1898,"blue,white"],
 ["Dynamo Dresden","Dresden",1953,"yellow,black"],["Fortuna Düsseldorf","Düsseldorf",1895,"red,white"],["SV Elversberg","Spiesen-Elversberg",1907,"white,black"],["Greuther Fürth","Fürth",1903,"green,white"],
 ["Hannover 96","Hanover",1896,"red,black,green"],["Hertha BSC","Berlin",1892,"blue,white"],["Holstein Kiel","Kiel",1900,"blue,white,red"],["Kaiserslautern","Kaiserslautern",1900,"red,white"],
 ["Karlsruher SC","Karlsruhe",1894,"blue,white"],["Magdeburg","Magdeburg",1965,"blue,white"],["Preußen Münster","Münster",1906,"green,black,white"],["Nürnberg","Nuremberg",1900,"red,black"],
 ["SC Paderborn","Paderborn",1907,"blue,black"],["Schalke 04","Gelsenkirchen",1904,"blue,white",1]]],
["Italy","Serie A",2,[
 ["Atalanta","Bergamo",1907,"black,blue",1],["Bologna","Bologna",1909,"red,blue"],["Cagliari","Cagliari",1920,"red,blue"],["Como","Como",1907,"blue,white"],
 ["Cremonese","Cremona",1903,"red,grey"],["Fiorentina","Florence",1926,"purple",1],["Genoa","Genoa",1893,"red,blue"],["Hellas Verona","Verona",1903,"yellow,blue"],
 ["Inter","Milan",1908,"blue,black",1],["Juventus","Turin",1897,"black,white",1],["Lazio","Rome",1900,"sky blue,white",1],["Lecce","Lecce",1908,"yellow,red"],
 ["AC Milan","Milan",1899,"red,black",1],["Napoli","Naples",1926,"sky blue",1],["Parma","Parma",1913,"yellow,blue"],["Pisa","Pisa",1909,"black,blue"],
 ["Roma","Rome",1927,"red,yellow",1],["Sassuolo","Sassuolo",1920,"green,black"],["Torino","Turin",1906,"claret"],["Udinese","Udine",1896,"black,white"]]],
["Italy","Serie B",3,[
 ["Avellino","Avellino",1912,"green,white"],["Bari","Bari",1908,"red,white"],["Carrarese","Carrara",1908,"yellow,blue"],["Catanzaro","Catanzaro",1929,"yellow,red"],
 ["Cesena","Cesena",1940,"white,black"],["Empoli","Empoli",1920,"blue,white"],["Virtus Entella","Chiavari",1914,"sky blue,white"],["Frosinone","Frosinone",1928,"yellow,blue"],
 ["Juve Stabia","Castellammare di Stabia",1907,"yellow,blue"],["Mantova","Mantua",1911,"red,white"],["Modena","Modena",1912,"yellow,blue"],["Monza","Monza",1912,"red,white"],
 ["Padova","Padua",1910,"white,red"],["Palermo","Palermo",1900,"pink,black"],["Pescara","Pescara",1936,"white,sky blue"],["Reggiana","Reggio Emilia",1919,"claret"],
 ["Sampdoria","Genoa",1946,"blue,white,red,black"],["Spezia","La Spezia",1906,"white,black"],["Südtirol","Bolzano",1974,"white,red"],["Venezia","Venice",1907,"orange,black,green"]]],
["France","Ligue 1",2,[
 ["Angers","Angers",1919,"black,white"],["Auxerre","Auxerre",1905,"white,blue"],["Brest","Brest",1950,"red,white"],["Le Havre","Le Havre",1872,"sky blue,navy"],
 ["Lens","Lens",1906,"red,yellow"],["Lille","Lille",1944,"red,navy",1],["Lorient","Lorient",1926,"orange,black"],["Lyon","Lyon",1950,"white,red,blue",1],
 ["Marseille","Marseille",1899,"white,sky blue",1],["Metz","Metz",1932,"claret"],["Monaco","Monaco",1924,"red,white",1],["Nantes","Nantes",1943,"yellow,green"],
 ["Nice","Nice",1904,"red,black"],["Paris FC","Paris",1969,"blue,white"],["PSG","Paris",1970,"navy,red",1],["Rennes","Rennes",1901,"red,black"],
 ["Strasbourg","Strasbourg",1906,"blue,white"],["Toulouse","Toulouse",1970,"purple,white"]]],
["France","Ligue 2",3,[
 ["Amiens","Amiens",1901,"white,black"],["Annecy","Annecy",1927,"red,white"],["Bastia","Bastia",1905,"blue,white"],["Boulogne","Boulogne-sur-Mer",1898,"red,black"],
 ["Clermont Foot","Clermont-Ferrand",1990,"red,blue"],["Dunkerque","Dunkirk",1909,"blue,white"],["Grenoble","Grenoble",1892,"blue,white"],["Guingamp","Guingamp",1912,"red,black"],
 ["Laval","Laval",1902,"orange,black"],["Le Mans","Le Mans",1985,"red,yellow"],["Montpellier","Montpellier",1974,"orange,navy"],["Nancy","Nancy",1967,"red,white"],
 ["Pau","Pau",1959,"yellow,blue"],["Red Star","Paris",1897,"green,white"],["Reims","Reims",1931,"red,white"],["Rodez","Rodez",1929,"red,yellow"],
 ["Saint-Étienne","Saint-Étienne",1919,"green,white",1],["Troyes","Troyes",1986,"blue,white"]]],
["Portugal","Primeira Liga",2,[
 ["Alverca","Alverca do Ribatejo",1939,"red,white"],["Arouca","Arouca",1951,"yellow,blue"],["AVS","Vila das Aves",2023,"red,white"],["Benfica","Lisbon",1904,"red,white",1],
 ["Braga","Braga",1921,"red,white"],["Casa Pia","Lisbon",1920,"black,white"],["Estoril","Estoril",1939,"yellow,blue"],["Estrela da Amadora","Amadora",1932,"red,white,green"],
 ["Famalicão","Vila Nova de Famalicão",1931,"white,blue"],["Gil Vicente","Barcelos",1924,"red,white"],["Moreirense","Moreira de Cónegos",1938,"green,white"],["CD Nacional","Funchal",1910,"black,white"],
 ["Porto","Porto",1893,"blue,white",1],["Rio Ave","Vila do Conde",1939,"green,white"],["Santa Clara","Ponta Delgada",1921,"red,white"],["Sporting CP","Lisbon",1906,"green,white",1],
 ["Tondela","Tondela",1933,"yellow,green"],["Vitória de Guimarães","Guimarães",1922,"white,black"]]],
["Netherlands","Eredivisie",2,[
 ["Ajax","Amsterdam",1900,"white,red",1],["AZ Alkmaar","Alkmaar",1967,"red,white"],["Excelsior","Rotterdam",1902,"red,black"],["Feyenoord","Rotterdam",1908,"red,white",1],
 ["Fortuna Sittard","Sittard",1968,"yellow,green"],["Go Ahead Eagles","Deventer",1902,"red,yellow"],["Groningen","Groningen",1971,"green,white"],["Heerenveen","Heerenveen",1920,"blue,white"],
 ["Heracles Almelo","Almelo",1903,"black,white"],["NAC Breda","Breda",1912,"yellow,black"],["NEC Nijmegen","Nijmegen",1900,"red,green,black"],["PEC Zwolle","Zwolle",1910,"blue,white"],
 ["PSV","Eindhoven",1913,"red,white",1],["Sparta Rotterdam","Rotterdam",1888,"red,white"],["Telstar","Velsen",1963,"white"],["Twente","Enschede",1965,"red,white"],
 ["Utrecht","Utrecht",1970,"red,white"],["Volendam","Volendam",1920,"orange,white"]]],
["Belgium","Belgian Pro League",2,[
 ["Anderlecht","Brussels",1908,"purple,white",1],["Antwerp","Antwerp",1880,"red,white"],["Cercle Brugge","Bruges",1899,"green,black"],["Charleroi","Charleroi",1904,"black,white"],
 ["Club Brugge","Bruges",1891,"blue,black",1],["Dender","Denderleeuw",1943,"white,blue"],["Genk","Genk",1988,"blue,white"],["Gent","Ghent",1900,"blue,white"],
 ["La Louvière","La Louvière",2009,"green,white"],["Mechelen","Mechelen",1904,"yellow,red"],["OH Leuven","Leuven",2002,"white,red"],["Standard Liège","Liège",1898,"red,white"],
 ["Sint-Truiden","Sint-Truiden",1924,"yellow,blue"],["Union Saint-Gilloise","Brussels",1897,"yellow,blue"],["Westerlo","Westerlo",1933,"yellow,blue"],["Zulte Waregem","Waregem",2001,"red,green"]]],
["Scotland","Scottish Premiership",2,[
 ["Aberdeen","Aberdeen",1903,"red"],["Celtic","Glasgow",1887,"green,white",1],["Dundee","Dundee",1893,"navy,white"],["Dundee United","Dundee",1909,"orange,black"],
 ["Falkirk","Falkirk",1876,"navy,white"],["Hearts","Edinburgh",1874,"claret"],["Hibernian","Edinburgh",1875,"green,white"],["Kilmarnock","Kilmarnock",1869,"blue,white"],
 ["Livingston","Livingston",1943,"yellow,black"],["Motherwell","Motherwell",1886,"claret,yellow"],["Rangers","Glasgow",1872,"blue,white",1],["St Mirren","Paisley",1877,"black,white"]]],
["Turkey","Süper Lig",2,[
 ["Alanyaspor","Alanya",1948,"orange,green"],["Antalyaspor","Antalya",1966,"red,white"],["Başakşehir","Istanbul",1990,"orange,navy"],["Beşiktaş","Istanbul",1903,"black,white",1],
 ["Eyüpspor","Istanbul",1919,"purple,yellow"],["Fatih Karagümrük","Istanbul",1926,"red,black"],["Fenerbahçe","Istanbul",1907,"yellow,navy",1],["Galatasaray","Istanbul",1905,"red,yellow",1],
 ["Gaziantep","Gaziantep",1988,"red,black"],["Gençlerbirliği","Ankara",1923,"red,black"],["Göztepe","İzmir",1925,"yellow,red"],["Kasımpaşa","Istanbul",1921,"navy,white"],
 ["Kayserispor","Kayseri",1966,"yellow,red"],["Kocaelispor","İzmit",1966,"green,black"],["Konyaspor","Konya",1922,"green,white"],["Rizespor","Rize",1953,"green,blue"],
 ["Samsunspor","Samsun",1965,"red,white"],["Trabzonspor","Trabzon",1967,"claret,sky blue",1]]],
["Brazil","Brasileirão",2,[
 ["Atlético Mineiro","Belo Horizonte",1908,"black,white"],["Bahia","Salvador",1931,"blue,red,white"],["Botafogo","Rio de Janeiro",1904,"black,white",1],["Ceará","Fortaleza",1914,"black,white"],
 ["Corinthians","São Paulo",1910,"white,black",1],["Cruzeiro","Belo Horizonte",1921,"blue,white"],["Flamengo","Rio de Janeiro",1895,"red,black",1],["Fluminense","Rio de Janeiro",1902,"claret,green,white",1],
 ["Fortaleza","Fortaleza",1918,"red,blue,white"],["Grêmio","Porto Alegre",1903,"blue,black,white"],["Internacional","Porto Alegre",1909,"red,white"],["Juventude","Caxias do Sul",1913,"green,white"],
 ["Mirassol","Mirassol",1925,"yellow,green"],["Palmeiras","São Paulo",1914,"green,white",1],["Red Bull Bragantino","Bragança Paulista",1928,"white,red"],["Santos","Santos",1912,"white,black",1],
 ["São Paulo","São Paulo",1930,"red,white,black",1],["Sport Recife","Recife",1905,"red,black"],["Vasco da Gama","Rio de Janeiro",1898,"black,white"],["Vitória","Salvador",1899,"red,black"]]],
["Argentina","Liga Profesional",2,[
 ["Aldosivi","Mar del Plata",1913,"green,yellow"],["Argentinos Juniors","Buenos Aires",1904,"red,white"],["Atlético Tucumán","San Miguel de Tucumán",1902,"sky blue,white"],["Banfield","Banfield",1896,"green,white"],
 ["Barracas Central","Buenos Aires",1904,"red,white"],["Belgrano","Córdoba",1905,"sky blue"],["Boca Juniors","Buenos Aires",1905,"blue,yellow",1],["Central Córdoba","Santiago del Estero",1919,"black,white"],
 ["Defensa y Justicia","Florencio Varela",1935,"yellow,green"],["Deportivo Riestra","Buenos Aires",1931,"black,white"],["Estudiantes","La Plata",1905,"red,white"],["Gimnasia La Plata","La Plata",1887,"white,navy"],
 ["Godoy Cruz","Mendoza",1921,"blue,white"],["Huracán","Buenos Aires",1908,"white,red"],["Independiente","Avellaneda",1905,"red"],["Independiente Rivadavia","Mendoza",1913,"navy,white"],
 ["Instituto","Córdoba",1918,"red,white"],["Lanús","Lanús",1915,"claret"],["Newell's Old Boys","Rosario",1903,"red,black"],["Platense","Buenos Aires",1905,"brown,white"],
 ["Racing Club","Avellaneda",1903,"sky blue,white"],["River Plate","Buenos Aires",1901,"white,red",1],["Rosario Central","Rosario",1889,"blue,yellow"],["San Lorenzo","Buenos Aires",1908,"blue,red"],
 ["San Martín de San Juan","San Juan",1907,"green,black"],["Sarmiento","Junín",1911,"green,white"],["Talleres","Córdoba",1913,"navy,white"],["Tigre","Victoria",1902,"blue,red"],
 ["Unión","Santa Fe",1907,"red,white"],["Vélez Sarsfield","Buenos Aires",1910,"white,blue"]]],
["USA","MLS",2,[
 ["Atlanta United","Atlanta",2014,"red,black"],["Austin FC","Austin",2018,"green,black"],["Charlotte FC","Charlotte",2019,"blue,black"],["Chicago Fire","Chicago",1997,"red,navy"],
 ["FC Cincinnati","Cincinnati",2015,"orange,navy"],["Colorado Rapids","Denver",1995,"claret,sky blue"],["Columbus Crew","Columbus",1994,"yellow,black"],["D.C. United","Washington, D.C.",1995,"black,red"],
 ["FC Dallas","Dallas",1995,"red,blue"],["Houston Dynamo","Houston",2005,"orange,black"],["Inter Miami","Miami",2018,"pink,black",1],["LA Galaxy","Los Angeles",1994,"navy,gold",1],
 ["LAFC","Los Angeles",2014,"black,gold"],["Minnesota United","Saint Paul",2010,"grey,sky blue"],["CF Montréal","Montreal",1992,"blue,black",2,"Canada"],["Nashville SC","Nashville",2016,"yellow,navy"],
 ["New England Revolution","Foxborough",1994,"navy,red"],["New York City FC","New York City",2013,"sky blue,navy"],["New York Red Bulls","Harrison",1994,"red,white"],["Orlando City","Orlando",2010,"purple,white"],
 ["Philadelphia Union","Chester",2008,"navy,gold"],["Portland Timbers","Portland",2009,"green,gold"],["Real Salt Lake","Sandy",2004,"claret,blue"],["San Diego FC","San Diego",2023,"navy,pink"],
 ["San Jose Earthquakes","San Jose",1994,"blue,black"],["Seattle Sounders","Seattle",2007,"green,blue"],["Sporting Kansas City","Kansas City",1995,"sky blue,navy"],["St. Louis City","St. Louis",2019,"red,navy"],
 ["Toronto FC","Toronto",2005,"red,grey",2,"Canada"],["Vancouver Whitecaps","Vancouver",2009,"blue,white",2,"Canada"]]],
["Mexico","Liga MX",2,[
 ["Club América","Mexico City",1916,"yellow,navy",1],["Atlas","Guadalajara",1916,"red,black"],["Atlético San Luis","San Luis Potosí",2013,"red,white"],["Cruz Azul","Mexico City",1927,"blue,white"],
 ["Chivas","Guadalajara",1906,"red,white,blue",1],["Juárez","Ciudad Juárez",2015,"red,green"],["León","León",1944,"green,white"],["Mazatlán","Mazatlán",2020,"purple,white"],
 ["Monterrey","Monterrey",1945,"navy,white"],["Necaxa","Aguascalientes",1923,"red,white"],["Pachuca","Pachuca",1901,"navy,white"],["Puebla","Puebla",1944,"white,blue"],
 ["Querétaro","Querétaro",1950,"blue,black"],["Santos Laguna","Torreón",1983,"green,white"],["Tijuana","Tijuana",2007,"red,black"],["Toluca","Toluca",1917,"red,white"],
 ["Tigres UANL","Monterrey",1960,"yellow,blue"],["Pumas UNAM","Mexico City",1954,"navy,gold"]]],
["Saudi Arabia","Saudi Pro League",2,[
 ["Al-Ahli","Jeddah",1937,"green,white"],["Al-Ettifaq","Dammam",1944,"green,red"],["Al-Fateh","Al-Hasa",1958,"blue,white"],["Al-Fayha","Al Majma'ah",1953,"orange,blue"],
 ["Al-Hazem","Ar Rass",1957,"orange,black"],["Al-Hilal","Riyadh",1957,"blue,white",1],["Al-Ittihad","Jeddah",1927,"yellow,black"],["Al-Khaleej","Saihat",1945,"green,yellow"],
 ["Al-Kholood","Ar Rass",1970,"red,yellow"],["Al-Najma","Unaizah",1960,"red,white"],["Al-Nassr","Riyadh",1955,"yellow,blue",1],["Al-Okhdood","Najran",1976,"green,white"],
 ["Al-Qadsiah","Khobar",1967,"red,yellow"],["Al-Riyadh","Riyadh",1953,"red,black"],["Al-Shabab","Riyadh",1947,"white,black"],["Al-Taawoun","Buraidah",1956,"yellow,blue"],
 ["Damac","Khamis Mushait",1972,"red,yellow"],["Neom","Neom",1951,"black,white"]]],
// ── Hard: every other league ──
["Greece","Super League Greece",3,[
 ["Olympiacos","Piraeus",1925,"red,white",1],["Panathinaikos","Athens",1908,"green,white",1],["AEK Athens","Athens",1924,"yellow,black"],["PAOK","Thessaloniki",1926,"black,white"],
 ["Aris","Thessaloniki",1914,"yellow,black"],["Asteras Tripolis","Tripoli",1931,"yellow,blue"],["OFI","Heraklion",1925,"black,white"],["Atromitos","Athens",1923,"blue,white"],
 ["Panetolikos","Agrinio",1926,"yellow,blue"],["Volos","Volos",2017,"blue,white"],["Levadiakos","Livadeia",1961,"green,white"],["Kifisia","Kifisia",2012,"blue,white"],
 ["AEL","Larissa",1964,"claret,white"],["Panserraikos","Serres",1964,"red,white"]]],
["Switzerland","Swiss Super League",3,[
 ["Basel","Basel",1893,"red,blue",1],["Young Boys","Bern",1898,"yellow,black"],["Servette","Geneva",1890,"claret"],["Lugano","Lugano",1908,"black,white"],
 ["Lausanne-Sport","Lausanne",1896,"blue,white"],["Luzern","Lucerne",1901,"blue,white"],["St. Gallen","St. Gallen",1879,"green,white"],["Sion","Sion",1909,"red,white"],
 ["Thun","Thun",1898,"red,white"],["Winterthur","Winterthur",1896,"red,white"],["FC Zürich","Zürich",1896,"white,blue"],["Grasshoppers","Zürich",1886,"blue,white"]]],
["Austria","Austrian Bundesliga",3,[
 ["Red Bull Salzburg","Salzburg",1933,"red,white",1],["Sturm Graz","Graz",1909,"black,white"],["Rapid Wien","Vienna",1899,"green,white"],["Austria Wien","Vienna",1911,"purple,white"],
 ["LASK","Linz",1908,"black,white"],["Wolfsberger AC","Wolfsberg",1931,"black,white"],["Hartberg","Hartberg",1946,"blue,white"],["Blau-Weiß Linz","Linz",1997,"blue,white"],
 ["WSG Tirol","Wattens",1930,"green,white"],["Grazer AK","Graz",1902,"red,white"],["SV Ried","Ried im Innkreis",1912,"green,black"],["Rheindorf Altach","Altach",1929,"black,white"]]],
["Denmark","Danish Superliga",3,[
 ["FC Copenhagen","Copenhagen",1992,"white,blue"],["Midtjylland","Herning",1999,"black,red"],["Brøndby","Brøndby",1964,"yellow,blue"],["AGF","Aarhus",1880,"white,blue"],
 ["Nordsjælland","Farum",1991,"red,white"],["Randers","Randers",2003,"blue,white"],["Silkeborg","Silkeborg",1917,"red,white"],["Viborg","Viborg",1896,"green,white"],
 ["SønderjyskE","Haderslev",2004,"sky blue,white"],["Vejle","Vejle",1891,"red,white"],["OB","Odense",1887,"blue,white"],["Fredericia","Fredericia",1991,"red,white"]]],
["Norway","Eliteserien",3,[
 ["Bodø/Glimt","Bodø",1916,"yellow,black"],["Molde","Molde",1911,"blue,white"],["Rosenborg","Trondheim",1917,"white,black"],["Brann","Bergen",1908,"red,white"],
 ["Viking","Stavanger",1899,"navy,white"],["Vålerenga","Oslo",1913,"blue,red"],["Fredrikstad","Fredrikstad",1903,"red,white"],["Sarpsborg 08","Sarpsborg",2000,"blue,white"],
 ["Strømsgodset","Drammen",1907,"blue,white"],["Tromsø","Tromsø",1920,"red,white"],["HamKam","Hamar",1918,"green,white"],["KFUM Oslo","Oslo",1939,"red,white"],
 ["Sandefjord","Sandefjord",1998,"blue,white"],["Kristiansund","Kristiansund",2003,"blue,white"],["Haugesund","Haugesund",1993,"blue,white"],["Bryne","Bryne",1926,"red,white"]]],
["Sweden","Allsvenskan",3,[
 ["Malmö FF","Malmö",1910,"sky blue,white"],["AIK","Stockholm",1891,"black,yellow"],["Djurgården","Stockholm",1891,"blue,red"],["Hammarby","Stockholm",1897,"green,white"],
 ["IFK Göteborg","Gothenburg",1904,"blue,white"],["Häcken","Gothenburg",1940,"yellow,black"],["Elfsborg","Borås",1904,"yellow,black"],["Mjällby","Hällevik",1939,"yellow,black"],
 ["Sirius","Uppsala",1907,"blue,black"],["IFK Norrköping","Norrköping",1897,"white,blue"],["GAIS","Gothenburg",1894,"green,black"],["Halmstad","Halmstad",1914,"blue,white"],
 ["Degerfors","Degerfors",1907,"red,white"],["Brommapojkarna","Stockholm",1942,"red,black"],["Värnamo","Värnamo",1912,"red,white"],["Östers IF","Växjö",1930,"red,white"]]],
["Croatia","Croatian Football League",3,[
 ["Dinamo Zagreb","Zagreb",1945,"blue",1],["Hajduk Split","Split",1911,"white,blue"],["Rijeka","Rijeka",1946,"white"],["Osijek","Osijek",1947,"white,blue"],
 ["Lokomotiva Zagreb","Zagreb",1914,"blue,white"],["Slaven Belupo","Koprivnica",1907,"white,blue"],["Gorica","Velika Gorica",2009,"orange,blue"],["Istra 1961","Pula",1961,"yellow,green"],
 ["Varaždin","Varaždin",2012,"blue,white"],["Vukovar 1991","Vukovar",2012,"red,white"]]],
["Serbia","Serbian SuperLiga",3,[
 ["Red Star Belgrade","Belgrade",1945,"red,white",1],["Partizan","Belgrade",1945,"black,white"],["Vojvodina","Novi Sad",1914,"red,white"],["TSC","Bačka Topola",1913,"blue,white"],
 ["Čukarički","Belgrade",1926,"black,white"],["Radnički Niš","Niš",1923,"red,blue"],["Novi Pazar","Novi Pazar",1928,"blue,red"]]],
["Czech Republic","Czech First League",3,[
 ["Slavia Prague","Prague",1892,"red,white"],["Sparta Prague","Prague",1893,"claret"],["Viktoria Plzeň","Plzeň",1911,"red,blue"],["Baník Ostrava","Ostrava",1922,"blue,white"],
 ["Slovan Liberec","Liberec",1958,"blue,white"],["Sigma Olomouc","Olomouc",1919,"blue,white"],["Mladá Boleslav","Mladá Boleslav",1902,"white,blue"],["Hradec Králové","Hradec Králové",1905,"black,white"],
 ["Bohemians 1905","Prague",1905,"green,white"],["Teplice","Teplice",1945,"yellow,blue"],["Jablonec","Jablonec nad Nisou",1945,"green,white"],["Slovácko","Uherské Hradiště",1927,"blue,white"]]],
["Poland","Ekstraklasa",3,[
 ["Legia Warsaw","Warsaw",1916,"green,white,red"],["Lech Poznań","Poznań",1922,"blue,white"],["Raków Częstochowa","Częstochowa",1921,"red,blue"],["Jagiellonia Białystok","Białystok",1920,"yellow,red"],
 ["Pogoń Szczecin","Szczecin",1948,"claret,navy"],["Górnik Zabrze","Zabrze",1948,"blue,white,red"],["Widzew Łódź","Łódź",1910,"red,white"],["Cracovia","Kraków",1906,"red,white"],
 ["Wisła Płock","Płock",1947,"blue,white"],["Lechia Gdańsk","Gdańsk",1945,"white,green"],["Zagłębie Lubin","Lubin",1945,"orange,green"],["Korona Kielce","Kielce",1973,"yellow,red"],
 ["Piast Gliwice","Gliwice",1945,"blue,red"],["Radomiak Radom","Radom",1910,"green,white"],["Motor Lublin","Lublin",1950,"yellow,white,blue"],["GKS Katowice","Katowice",1964,"green,yellow,black"]]],
["Ukraine","Ukrainian Premier League",3,[
 ["Shakhtar Donetsk","Donetsk",1936,"orange,black",1],["Dynamo Kyiv","Kyiv",1927,"white,blue",1],["Zorya Luhansk","Luhansk",1923,"black,white"],["Kryvbas","Kryvyi Rih",1959,"red,white"],
 ["Polissya Zhytomyr","Zhytomyr",2016,"green,yellow"],["Oleksandriya","Oleksandriya",1948,"yellow,black"],["Karpaty Lviv","Lviv",1963,"green,white"],["Rukh Lviv","Lviv",2003,"yellow,black"]]],
["Russia","Russian Premier League",3,[
 ["Zenit","Saint Petersburg",1925,"blue,white"],["Spartak Moscow","Moscow",1922,"red,white"],["CSKA Moscow","Moscow",1911,"red,blue"],["Lokomotiv Moscow","Moscow",1922,"red,green"],
 ["Dynamo Moscow","Moscow",1923,"blue,white"],["Krasnodar","Krasnodar",2008,"black,green"],["Rostov","Rostov-on-Don",1930,"yellow,blue"],["Rubin Kazan","Kazan",1958,"claret,green"],
 ["Akhmat Grozny","Grozny",1946,"green,white"],["Krylia Sovetov","Samara",1942,"blue,white"]]],
["Japan","J1 League",3,[
 ["Kashima Antlers","Kashima",1947,"claret,navy"],["Urawa Red Diamonds","Saitama",1950,"red,black"],["Kawasaki Frontale","Kawasaki",1955,"sky blue,black"],["Yokohama F. Marinos","Yokohama",1972,"blue,white,red"],
 ["Gamba Osaka","Suita",1980,"blue,black"],["Cerezo Osaka","Osaka",1957,"pink,navy"],["Vissel Kobe","Kobe",1966,"claret,black"],["Sanfrecce Hiroshima","Hiroshima",1938,"purple,white"],
 ["Nagoya Grampus","Nagoya",1939,"red,yellow"],["FC Tokyo","Tokyo",1935,"blue,red"],["Tokyo Verdy","Tokyo",1969,"green,white"],["Machida Zelvia","Machida",1989,"blue,navy"],
 ["Kashiwa Reysol","Kashiwa",1940,"yellow,black"],["Shimizu S-Pulse","Shizuoka",1991,"orange,white"],["Albirex Niigata","Niigata",1955,"orange,blue"],["Avispa Fukuoka","Fukuoka",1982,"navy,white"],
 ["Kyoto Sanga","Kyoto",1922,"purple,white"],["Shonan Bellmare","Hiratsuka",1968,"green,blue"],["Yokohama FC","Yokohama",1999,"sky blue,white"],["Fagiano Okayama","Okayama",1975,"claret,blue"]]],
["South Korea","K League 1",3,[
 ["Ulsan HD","Ulsan",1983,"blue,yellow"],["Jeonbuk Hyundai Motors","Jeonju",1994,"green,white"],["Pohang Steelers","Pohang",1973,"red,black"],["FC Seoul","Seoul",1983,"red,black"],
 ["Suwon FC","Suwon",2003,"blue,red"],["Gangwon FC","Chuncheon",2008,"orange,navy"],["Daejeon Hana Citizen","Daejeon",1997,"purple,green"],["Gwangju FC","Gwangju",2010,"yellow,red"],
 ["Jeju SK","Jeju",1982,"orange,red"],["Daegu FC","Daegu",2002,"sky blue,navy"],["FC Anyang","Anyang",2013,"purple,white"]]],
["Australia","A-League",3,[
 ["Sydney FC","Sydney",2004,"sky blue,navy"],["Melbourne Victory","Melbourne",2004,"navy,white"],["Melbourne City","Melbourne",2009,"sky blue,white"],["Western Sydney Wanderers","Sydney",2012,"red,black"],
 ["Central Coast Mariners","Gosford",2004,"yellow,navy"],["Adelaide United","Adelaide",2003,"red,white"],["Brisbane Roar","Brisbane",1957,"orange,black"],["Perth Glory","Perth",1995,"purple,orange"],
 ["Newcastle Jets","Newcastle",2000,"red,white"],["Macarthur FC","Campbelltown",2017,"black,gold"],["Wellington Phoenix","Wellington",2007,"yellow,black",3,"New Zealand"],["Auckland FC","Auckland",2024,"navy,white",3,"New Zealand"]]],
["China","Chinese Super League",3,[
 ["Shanghai Port","Shanghai",2005,"red,white"],["Shanghai Shenhua","Shanghai",1993,"blue,white"],["Shandong Taishan","Jinan",1988,"orange,white"],["Beijing Guoan","Beijing",1992,"green,white"],
 ["Chengdu Rongcheng","Chengdu",2018,"red,white"],["Wuhan Three Towns","Wuhan",2013,"blue,white"]]],
["Egypt","Egyptian Premier League",3,[
 ["Al Ahly","Cairo",1907,"red,white",1],["Zamalek","Giza",1911,"white,red"],["Pyramids","Cairo",2008,"navy,sky blue"],["Al Masry","Port Said",1920,"green,white"],
 ["Ismaily","Ismailia",1924,"yellow,blue"],["Al Ittihad Alexandria","Alexandria",1914,"green,white"],["ENPPI","Cairo",1985,"red,blue"],["Smouha","Alexandria",1949,"blue,white"]]],
["South Africa","Premiership",3,[
 ["Mamelodi Sundowns","Pretoria",1970,"yellow,blue"],["Kaizer Chiefs","Johannesburg",1970,"gold,black"],["Orlando Pirates","Johannesburg",1937,"black,white"],["Stellenbosch","Stellenbosch",2016,"claret,white"],
 ["AmaZulu","Durban",1932,"green,white"],["Sekhukhune United","Sekhukhune",2019,"blue,white"],["TS Galaxy","Mbombela",2015,"red,white"],["Golden Arrows","Durban",1943,"green,gold"],
 ["Polokwane City","Polokwane",2012,"orange,blue"],["Richards Bay","Richards Bay",2006,"blue,white"],["Chippa United","Gqeberha",2010,"blue,white"]]],
["Morocco","Botola Pro",3,[
 ["Wydad Casablanca","Casablanca",1937,"red,white"],["Raja Casablanca","Casablanca",1949,"green,white"],["AS FAR","Rabat",1958,"red,green"],["RS Berkane","Berkane",1938,"orange,black"],
 ["FUS Rabat","Rabat",1946,"red,yellow"],["Maghreb Fès","Fez",1946,"yellow,black"],["Hassania Agadir","Agadir",1946,"red,white"]]],
["Tunisia","Tunisian Ligue 1",3,[
 ["Espérance de Tunis","Tunis",1919,"red,yellow"],["Club Africain","Tunis",1920,"red,white"],["Étoile du Sahel","Sousse",1925,"red,white"],["CS Sfaxien","Sfax",1928,"black,white"]]],
["Algeria","Algerian Ligue 1",3,[
 ["MC Alger","Algiers",1921,"red,green"],["JS Kabylie","Tizi Ouzou",1946,"yellow,green"],["CR Belouizdad","Algiers",1962,"red,white"],["USM Alger","Algiers",1937,"red,black"]]],
["Colombia","Categoría Primera A",3,[
 ["Atlético Nacional","Medellín",1947,"green,white"],["Millonarios","Bogotá",1946,"blue,white"],["América de Cali","Cali",1927,"red,white"],["Deportivo Cali","Cali",1912,"green,white"],
 ["Junior","Barranquilla",1924,"red,white"],["Independiente Santa Fe","Bogotá",1941,"red,white"],["Independiente Medellín","Medellín",1913,"red,blue"],["Once Caldas","Manizales",1961,"white,black"],
 ["Deportes Tolima","Ibagué",1954,"claret,yellow"],["Atlético Bucaramanga","Bucaramanga",1949,"yellow,green"]]],
["Chile","Chilean Primera División",3,[
 ["Colo-Colo","Santiago",1925,"white,black"],["Universidad de Chile","Santiago",1927,"blue,red"],["Universidad Católica","Santiago",1937,"white,blue"],["Cobreloa","Calama",1977,"orange,white"],
 ["Palestino","Santiago",1920,"green,white,red"],["Everton de Viña del Mar","Viña del Mar",1909,"blue,yellow"],["Huachipato","Talcahuano",1947,"blue,black"],["O'Higgins","Rancagua",1955,"sky blue,white"],
 ["Audax Italiano","Santiago",1910,"green,white"],["Unión Española","Santiago",1897,"red,yellow"]]],
["Uruguay","Uruguayan Primera División",3,[
 ["Peñarol","Montevideo",1891,"yellow,black",1],["Nacional","Montevideo",1899,"white,blue,red",1],["Defensor Sporting","Montevideo",1913,"purple,white"],["Danubio","Montevideo",1932,"white,black"],
 ["Liverpool Montevideo","Montevideo",1915,"black,blue"],["Montevideo Wanderers","Montevideo",1902,"black,white"],["Cerro","Montevideo",1922,"sky blue,white"],["Boston River","Montevideo",1939,"red,green"]]],
["Paraguay","Paraguayan Primera División",3,[
 ["Olimpia","Asunción",1902,"black,white"],["Cerro Porteño","Asunción",1912,"claret,blue"],["Libertad","Asunción",1905,"black,white"],["Guaraní","Asunción",1903,"yellow,black"]]],
["Ecuador","LigaPro",3,[
 ["LDU Quito","Quito",1930,"white,red"],["Barcelona SC","Guayaquil",1925,"yellow,black"],["Emelec","Guayaquil",1929,"blue,white"],["Independiente del Valle","Sangolquí",1958,"black,blue"]]],
["Peru","Liga 1",3,[
 ["Universitario","Lima",1924,"white,claret"],["Alianza Lima","Lima",1901,"blue,white"],["Sporting Cristal","Lima",1955,"sky blue,white"],["Melgar","Arequipa",1915,"red,black"],["Cienciano","Cusco",1901,"red,white"]]],
["Qatar","Qatar Stars League",3,[
 ["Al Sadd","Doha",1969,"white,black"],["Al Duhail","Doha",2009,"red,white"],["Al Rayyan","Al Rayyan",1967,"red,black"],["Al Gharafa","Doha",1979,"yellow,blue"],["Al Arabi","Doha",1952,"red,white"]]],
["UAE","UAE Pro League",3,[
 ["Al Ain","Al Ain",1968,"purple,white"],["Shabab Al Ahli","Dubai",1958,"red,white"],["Al Wahda","Abu Dhabi",1974,"claret,white"],["Al Jazira","Abu Dhabi",1974,"red,black"],["Sharjah","Sharjah",1966,"white,red"]]],
["Israel","Israeli Premier League",3,[
 ["Maccabi Tel Aviv","Tel Aviv",1906,"yellow,blue"],["Maccabi Haifa","Haifa",1913,"green,white"],["Hapoel Be'er Sheva","Beersheba",1949,"red,white"],["Hapoel Tel Aviv","Tel Aviv",1923,"red,white"],["Beitar Jerusalem","Jerusalem",1936,"yellow,black"]]],
["Cyprus","Cypriot First Division",3,[
 ["APOEL","Nicosia",1926,"yellow,blue"],["Omonia","Nicosia",1948,"green,white"],["Anorthosis","Larnaca",1911,"blue,white"],["AEK Larnaca","Larnaca",1994,"yellow,green"],["Apollon Limassol","Limassol",1954,"blue,white"],["Pafos","Paphos",2014,"blue,white"]]],
["Romania","Liga I",3,[
 ["FCSB","Bucharest",1947,"red,blue"],["CFR Cluj","Cluj-Napoca",1907,"claret,white"],["Rapid București","Bucharest",1923,"claret,white"],["Universitatea Craiova","Craiova",1948,"blue,white"],["Dinamo București","Bucharest",1948,"red,white"]]],
["Bulgaria","First League",3,[
 ["Ludogorets","Razgrad",2001,"green,white"],["CSKA Sofia","Sofia",1948,"red,white"],["Levski Sofia","Sofia",1914,"blue,white"]]],
["Hungary","NB I",3,[
 ["Ferencváros","Budapest",1899,"green,white"],["Puskás Akadémia","Felcsút",2005,"blue,yellow"],["Fehérvár","Székesfehérvár",1941,"red,blue"],["Debrecen","Debrecen",1902,"red,white"],["Újpest","Budapest",1885,"purple,white"]]],
["Slovakia","Slovak First League",3,[
 ["Slovan Bratislava","Bratislava",1919,"sky blue,white"],["Spartak Trnava","Trnava",1923,"red,black"],["DAC Dunajská Streda","Dunajská Streda",1904,"yellow,blue"]]],
["Slovenia","Slovenian PrvaLiga",3,[
 ["Olimpija Ljubljana","Ljubljana",2005,"green,white"],["Maribor","Maribor",1960,"claret,yellow"],["Celje","Celje",1919,"yellow,blue"]]],
["Finland","Veikkausliiga",3,[
 ["HJK Helsinki","Helsinki",1907,"blue,white"],["KuPS","Kuopio",1923,"yellow,black"],["SJK","Seinäjoki",2007,"black,white"]]],
["Republic of Ireland","League of Ireland",3,[
 ["Shamrock Rovers","Dublin",1899,"green,white"],["Bohemians","Dublin",1890,"red,black"],["Shelbourne","Dublin",1895,"red,white"],["Derry City","Derry",1928,"red,white",3,"Northern Ireland"],["St Patrick's Athletic","Dublin",1929,"red,white"]]],
["Northern Ireland","NIFL Premiership",3,[
 ["Linfield","Belfast",1886,"blue,white"],["Glentoran","Belfast",1882,"green,red,black"],["Larne","Larne",1889,"red,white"],["Cliftonville","Belfast",1879,"red,white"]]],
["Wales","Cymru Premier",3,[
 ["The New Saints","Oswestry",1959,"green,white"]]],
["Kazakhstan","Kazakhstan Premier League",3,[
 ["Astana","Astana",2009,"yellow,sky blue"],["Kairat","Almaty",1954,"yellow,black"]]],
["Azerbaijan","Azerbaijan Premier League",3,[
 ["Qarabağ","Baku",1951,"black,white"]]],
["Moldova","Moldovan Super Liga",3,[
 ["Sheriff Tiraspol","Tiraspol",1997,"yellow,black"]]]
];
// flatten to the rows the game uses: [club, country, league, city, founded, colours, tier]
const DLECLUBS=CLUB_LEAGUES.flatMap(([ct,lg,dt,cl])=>cl.map(([n,city,f,col,t,c2])=>[n,c2||ct,lg,city,f,col.split(','),t||dt]));
