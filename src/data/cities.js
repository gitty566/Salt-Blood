// The four cities (lore bible §6). Each district:
//   control: starting % per faction (the remainder is unclaimed)
//   pros: prosperity 0-100, danger 0-100, strain: starting Veil Strain
//   bal: Pressure balance { h: hollowing, s: stillness, w: wildgrowth }, roughly summing to 100
//   adj: neighboring districts (for expansion and spreading threats)
//   places: { id, n, tag, use } where use is one of
//     home | work | social | sacred | wild | neutral | lair | public
//   (tags let storylets and actions target places, e.g. "bar", "cemetery", "woods")
// cultures: name-pool weights for NPCs generated here.

export const CITIES = {
  marrow: {
    n: "Saint-Marrow", sub: "Louisiana", icon: "saxophone", epithet: "The Wet Crown",
    d: "A Gulf port of jazz, wrought iron, cemeteries above the ground, and bayou all around. Vampires and witches have fought over it for three hundred years.",
    cultures: { gulf: 6, urban: 2, oldworld: 1 },
    districts: {
      quarter: {
        n: "The Quarter", pros: 55, danger: 55, strain: 22, bal: { h: 40, s: 20, w: 40 },
        control: { freeblood: 45, concordat: 20, saldana: 15 }, adj: ["garden", "docks", "sixsaints"],
        places: [
          { id: "rouge", n: "Rouge Hall", tag: "club", use: "social" },
          { id: "gallows", n: "The Gallows Balcony", tag: "bar", use: "social" },
          { id: "oriel", n: "Mama Oriel's Remedies", tag: "shop", use: "work" },
          { id: "agathe", n: "St. Agathe's Church", tag: "church", use: "sacred" },
          { id: "jackson", n: "Pirate's Square", tag: "street", use: "public" },
        ],
      },
      garden: {
        n: "Garden Row", pros: 85, danger: 15, strain: 8, bal: { h: 25, s: 55, w: 20 },
        control: { concordat: 50, families: 25 }, adj: ["quarter", "uptown"],
        places: [
          { id: "vesperhouse", n: "Vesper House", tag: "manor", use: "home" },
          { id: "exchange", n: "The Cotton Exchange", tag: "office", use: "work" },
          { id: "delacour", n: "Delacour Estate", tag: "manor", use: "home" },
          { id: "oaks", n: "Live-Oak Promenade", tag: "park", use: "public" },
        ],
      },
      sixsaints: {
        n: "Six Saints Cemetery", pros: 30, danger: 40, strain: 15, bal: { h: 30, s: 30, w: 40 },
        control: { covens: 60 }, adj: ["quarter", "bayou"],
        places: [
          { id: "tombs", n: "Tombs of the Seven Covens", tag: "cemetery", use: "sacred" },
          { id: "regentcrypt", n: "The Regent's Crypt", tag: "crypt", use: "sacred" },
          { id: "weepgate", n: "The Weeping Gate", tag: "gate", use: "public" },
        ],
      },
      docks: {
        n: "The Docks & Canal", pros: 45, danger: 65, strain: 18, bal: { h: 55, s: 20, w: 25 },
        control: { saldana: 35, lotus: 30, hpc: 10 }, adj: ["quarter", "uptown", "bayou"],
        places: [
          { id: "wh9", n: "Warehouse 9", tag: "warehouse", use: "work" },
          { id: "fishmkt", n: "The Fish Market", tag: "market", use: "work" },
          { id: "lotustea", n: "Lotus Tea House", tag: "teahouse", use: "social" },
          { id: "canal", n: "The Canal Walk", tag: "street", use: "public" },
        ],
      },
      bayou: {
        n: "Bayou Tisserand", pros: 15, danger: 60, strain: 10, bal: { h: 15, s: 10, w: 75 },
        control: { moonbound: 60 }, adj: ["sixsaints", "docks", "belvallon"],
        places: [
          { id: "sablecamp", n: "Sablecrest Camp", tag: "camp", use: "home" },
          { id: "drownchurch", n: "The Drowned Church", tag: "ruin", use: "sacred" },
          { id: "faemound", n: "The Mound at Tisserand Bend", tag: "gate", use: "wild" },
          { id: "bayouwater", n: "Black Water", tag: "woods", use: "wild" },
        ],
      },
      belvallon: {
        n: "Bel Vallon", pros: 35, danger: 35, strain: 12, bal: { h: 30, s: 30, w: 40 },
        control: { families: 30, concordat: 20 }, adj: ["bayou", "uptown"],
        places: [
          { id: "luckys", n: "Lucky's Bar & Grill", tag: "bar", use: "social" },
          { id: "farmhouse", n: "The Cemetery Road Farmhouse", tag: "house", use: "home" },
          { id: "glassfang", n: "The Glass Fang", tag: "club", use: "social" },
          { id: "bvsheriff", n: "Parish Sheriff's Office", tag: "police", use: "work" },
        ],
      },
      uptown: {
        n: "Uptown", pros: 75, danger: 20, strain: 6, bal: { h: 20, s: 60, w: 20 },
        control: { families: 35, meridian: 15 }, adj: ["garden", "docks", "belvallon"],
        places: [
          { id: "stives", n: "St. Ives College", tag: "college", use: "work" },
          { id: "meridiangulf", n: "Meridian Gulf Office", tag: "office", use: "work" },
          { id: "precinct6", n: "Sixth Precinct", tag: "police", use: "work" },
          { id: "streetcar", n: "The Streetcar Line", tag: "street", use: "public" },
        ],
      },
    },
  },

  greywater: {
    n: "Greywater", sub: "Illinois", icon: "modern-city", epithet: "The City That Forgets",
    d: "A big lake city of wind, iron and old money. The Grey Assembly keeps its American hall here, and the Crimson Throne wants it burned.",
    cultures: { urban: 7, oldworld: 1, gulf: 1 },
    districts: {
      loop: {
        n: "The Loop", pros: 90, danger: 25, strain: 8, bal: { h: 35, s: 50, w: 15 },
        control: { marchetti: 30, concordat: 25, hpc: 20 }, adj: ["exchange", "lakeshore", "southside", "undertown"],
        places: [
          { id: "hpctower", n: "Halvorsen-Pike Tower", tag: "office", use: "work" },
          { id: "vesperlounge", n: "The Vesper Lounge", tag: "club", use: "social" },
          { id: "cityhall", n: "City Hall", tag: "office", use: "work" },
          { id: "plaza", n: "Daley-Iron Plaza", tag: "street", use: "public" },
        ],
      },
      exchange: {
        n: "Old Exchange", pros: 60, danger: 20, strain: 10, bal: { h: 20, s: 50, w: 30 },
        control: { assembly: 60 }, adj: ["loop", "northfield", "undertown"],
        places: [
          { id: "greyhall", n: "The Grey Hall", tag: "hall", use: "work" },
          { id: "wardyard", n: "Wardens' Yard", tag: "training", use: "work" },
          { id: "bindery", n: "Bindery Books", tag: "shop", use: "work" },
          { id: "exsteps", n: "The Exchange Steps", tag: "street", use: "public" },
        ],
      },
      lakeshore: {
        n: "Lakeshore", pros: 80, danger: 20, strain: 9, bal: { h: 25, s: 40, w: 35 },
        control: { kuroda: 30, concordat: 25 }, adj: ["loop", "northfield"],
        places: [
          { id: "lanternpier", n: "The Lantern Pier", tag: "pier", use: "public" },
          { id: "kurodagallery", n: "Kuroda Gallery", tag: "gallery", use: "work" },
          { id: "lakefront", n: "The Lakefront", tag: "park", use: "public" },
          { id: "rimeholtgate", n: "The Frozen Boathouse", tag: "gate", use: "wild" },
        ],
      },
      southside: {
        n: "Southside Yards", pros: 30, danger: 60, strain: 16, bal: { h: 45, s: 25, w: 30 },
        control: { moonbound: 40, marchetti: 25 }, adj: ["loop", "undertown", "campus"],
        places: [
          { id: "ironhowlgym", n: "Ironhowl Gym", tag: "gym", use: "home" },
          { id: "railyards", n: "The Rail Yards", tag: "yard", use: "work" },
          { id: "pennys", n: "Mother Penny's Diner", tag: "diner", use: "social" },
        ],
      },
      undertown: {
        n: "Undertown", pros: 10, danger: 85, strain: 25, bal: { h: 60, s: 10, w: 30 },
        control: { throne: 20 }, adj: ["loop", "exchange", "southside"],
        places: [
          { id: "tunnels", n: "The Old Tunnels", tag: "tunnels", use: "lair" },
          { id: "drownstation", n: "The Drowned Station", tag: "ruin", use: "lair" },
          { id: "ratmarket", n: "Rat-King's Market", tag: "market", use: "social" },
        ],
      },
      northfield: {
        n: "Northfield", pros: 65, danger: 15, strain: 7, bal: { h: 20, s: 45, w: 35 },
        control: { lantern: 35, families: 20 }, adj: ["exchange", "lakeshore", "campus"],
        places: [
          { id: "archive", n: "The Archive (Northfield Seminary)", tag: "library", use: "work" },
          { id: "tallow", n: "The Tallow & Thorn", tag: "bar", use: "neutral" },
          { id: "gracefulrest", n: "Graceful Rest Cemetery", tag: "cemetery", use: "sacred" },
          { id: "nfhomes", n: "The Brownstones", tag: "house", use: "home" },
        ],
      },
      campus: {
        n: "Meridian Campus", pros: 70, danger: 30, strain: 5, bal: { h: 15, s: 75, w: 10 },
        control: { meridian: 70 }, adj: ["southside", "northfield"],
        places: [
          { id: "respark", n: "Institute Research Park", tag: "lab", use: "work" },
          { id: "wardd", n: "Ward D", tag: "hospital", use: "work" },
          { id: "garage", n: "The Parking Structure", tag: "garage", use: "public" },
        ],
      },
    },
  },

  ashgrove: {
    n: "Ashgrove Falls", sub: "Virginia", icon: "spooky-house", epithet: "The Town That Keeps Secrets",
    d: "A small town of founding families, a high school with an ugly history, deep woods, and an old heartwood tree that is starting to wake.",
    cultures: { virginia: 7, oldworld: 1, urban: 1 },
    districts: {
      square: {
        n: "Town Square", pros: 60, danger: 15, strain: 8, bal: { h: 20, s: 50, w: 30 },
        control: { families: 55 }, adj: ["estates", "school", "eastside", "bridge"],
        places: [
          { id: "grill", n: "The Ashgrove Grill", tag: "bar", use: "social" },
          { id: "foundershall", n: "Founders' Hall", tag: "hall", use: "work" },
          { id: "sheriff", n: "Sheriff's Office", tag: "police", use: "work" },
          { id: "green", n: "The Town Green", tag: "park", use: "public" },
        ],
      },
      estates: {
        n: "The Old Estates", pros: 80, danger: 20, strain: 9, bal: { h: 25, s: 50, w: 25 },
        control: { families: 30, concordat: 20 }, adj: ["square", "preserve"],
        places: [
          { id: "varnell", n: "The Varnell Boarding House", tag: "manor", use: "home" },
          { id: "hollister", n: "Hollister Manor", tag: "manor", use: "home" },
          { id: "agcemetery", n: "Ashgrove Cemetery", tag: "cemetery", use: "sacred" },
        ],
      },
      school: {
        n: "Ashgrove High & Hallowmere", pros: 55, danger: 25, strain: 14, bal: { h: 25, s: 35, w: 40 },
        control: { hallowmere: 60 }, adj: ["square", "preserve"],
        places: [
          { id: "hallowmere", n: "Hallowmere Academy", tag: "school", use: "work" },
          { id: "agh", n: "Ashgrove High School", tag: "school", use: "work" },
          { id: "pit", n: "The Old Chapel (the Pit)", tag: "seal", use: "sacred" },
        ],
      },
      preserve: {
        n: "The Preserve", pros: 10, danger: 55, strain: 12, bal: { h: 10, s: 10, w: 80 },
        control: { moonbound: 40, covens: 15 }, adj: ["estates", "school", "bridge"],
        places: [
          { id: "heartwood", n: "The Heartwood", tag: "grove", use: "sacred" },
          { id: "wickham", n: "Wickham Falls", tag: "woods", use: "wild" },
          { id: "cabins", n: "The Hunting Cabins", tag: "cabin", use: "home" },
          { id: "witchcottage", n: "The Witch's Cottage", tag: "ruin", use: "sacred" },
        ],
      },
      bridge: {
        n: "Millrace Bridge", pros: 20, danger: 50, strain: 15, bal: { h: 45, s: 20, w: 35 },
        control: {}, adj: ["square", "preserve", "eastside"],
        places: [
          { id: "millrace", n: "Millrace Bridge", tag: "bridge", use: "public" },
          { id: "quarry", n: "The Quarry", tag: "quarry", use: "lair" },
        ],
      },
      eastside: {
        n: "Eastside", pros: 35, danger: 35, strain: 10, bal: { h: 35, s: 35, w: 30 },
        control: { families: 20, roadhouse: 15 }, adj: ["square", "bridge"],
        places: [
          { id: "brennanvet", n: "Brennan Animal Clinic", tag: "clinic", use: "work" },
          { id: "motelstrip", n: "The Motel Strip", tag: "motel", use: "home" },
          { id: "dymphna", n: "Saint Dymphna's Asylum", tag: "hospital", use: "work" },
          { id: "eastbar", n: "The Last Call", tag: "bar", use: "social" },
        ],
      },
    },
  },

  carrow: {
    n: "Carrow's Bend", sub: "Kansas", icon: "crossroad", epithet: "Crossroads Country",
    d: "A river-bend town of grain elevators and two-lane roads, home to the most famous roadhouse in the hunting life and a crossroads where deals get made.",
    cultures: { plains: 7, urban: 1, gulf: 1 },
    districts: {
      main: {
        n: "Main Street", pros: 45, danger: 20, strain: 8, bal: { h: 25, s: 45, w: 30 },
        control: { families: 30, volkov: 15 }, adj: ["strip", "salvage", "woods"],
        places: [
          { id: "pinewood", n: "Pinewood Precinct", tag: "police", use: "work" },
          { id: "odiles", n: "Odile's Apothecary & Tea", tag: "shop", use: "work" },
          { id: "hollowlog", n: "The Hollow Log", tag: "bar", use: "social" },
          { id: "cbbank", n: "Plains Savings & Loan", tag: "bank", use: "work" },
        ],
      },
      strip: {
        n: "Highway 24 Strip", pros: 35, danger: 45, strain: 12, bal: { h: 35, s: 25, w: 40 },
        control: { roadhouse: 45, ironwraiths: 20 }, adj: ["main", "crossroads", "elevators"],
        places: [
          { id: "coopers", n: "Cooper's Roadhouse", tag: "bar", use: "neutral" },
          { id: "starlite", n: "The Starlite Motel", tag: "motel", use: "home" },
          { id: "wraithclub", n: "Iron Wraiths Clubhouse", tag: "clubhouse", use: "home" },
        ],
      },
      crossroads: {
        n: "The Crossroads", pros: 10, danger: 55, strain: 18, bal: { h: 65, s: 15, w: 20 },
        control: { deep: 40 }, adj: ["strip", "woods"],
        places: [
          { id: "fourway", n: "The Four-Way", tag: "crossroads", use: "sacred" },
          { id: "burnedchurch", n: "The Burned Church", tag: "ruin", use: "lair" },
        ],
      },
      salvage: {
        n: "Salvage & Rail", pros: 30, danger: 40, strain: 10, bal: { h: 35, s: 40, w: 25 },
        control: { roadhouse: 30, volkov: 25 }, adj: ["main", "elevators"],
        places: [
          { id: "okafor", n: "Okafor Salvage", tag: "yard", use: "work" },
          { id: "switchyard", n: "The Switchyard", tag: "yard", use: "public" },
        ],
      },
      woods: {
        n: "Cottonwood River Woods", pros: 15, danger: 50, strain: 9, bal: { h: 15, s: 10, w: 75 },
        control: { moonbound: 30 }, adj: ["main", "crossroads", "bunker"],
        places: [
          { id: "trailer", n: "The Riverbank Trailer", tag: "trailer", use: "home" },
          { id: "ferry", n: "The Old Ferry Crossing", tag: "river", use: "wild" },
          { id: "cottonwoods", n: "The Cottonwoods", tag: "woods", use: "wild" },
        ],
      },
      bunker: {
        n: "Lantern Bunker", pros: 25, danger: 15, strain: 4, bal: { h: 15, s: 60, w: 25 },
        control: { lantern: 70 }, adj: ["woods"],
        places: [
          { id: "lbunker", n: "The Lantern Bunker", tag: "library", use: "work" },
          { id: "silo", n: "The Old Missile Silo", tag: "ruin", use: "public" },
        ],
      },
      elevators: {
        n: "Grain Elevators", pros: 40, danger: 45, strain: 11, bal: { h: 55, s: 30, w: 15 },
        control: { hpc: 25, volkov: 25 }, adj: ["strip", "salvage"],
        places: [
          { id: "coop", n: "The Farmers' Co-op", tag: "warehouse", use: "work" },
          { id: "labnest", n: "The Old Cookhouse", tag: "ruin", use: "lair" },
          { id: "elevatorbar", n: "The Silo Tap", tag: "bar", use: "social" },
        ],
      },
    },
  },
};

export const CITY_IDS = Object.keys(CITIES);

// Which factions maintain a presence (and members) in which cities, beyond what
// district control implies. [faction, city, weight]
export const PRESENCE = [
  ["lantern", "greywater", 3], ["lantern", "carrow", 2], ["lantern", "ashgrove", 1], ["lantern", "marrow", 1],
  ["roadhouse", "carrow", 3], ["roadhouse", "ashgrove", 1], ["roadhouse", "marrow", 1], ["roadhouse", "greywater", 1],
  ["families", "ashgrove", 3], ["families", "marrow", 2], ["families", "carrow", 2], ["families", "greywater", 1],
  ["meridian", "greywater", 3], ["meridian", "marrow", 1], ["meridian", "ashgrove", 1],
  ["assembly", "greywater", 3], ["assembly", "marrow", 1], ["assembly", "ashgrove", 1],
  ["covens", "marrow", 3], ["covens", "ashgrove", 1],
  ["hallowmere", "ashgrove", 3],
  ["concordat", "marrow", 3], ["concordat", "greywater", 2], ["concordat", "ashgrove", 1],
  ["freeblood", "marrow", 3], ["freeblood", "greywater", 1],
  ["throne", "greywater", 2], ["throne", "marrow", 1],
  ["eldest", "marrow", 1], ["eldest", "ashgrove", 1],
  ["moonbound", "marrow", 2], ["moonbound", "greywater", 2], ["moonbound", "ashgrove", 2], ["moonbound", "carrow", 2],
  ["hoarfrost", "greywater", 2], ["hoarfrost", "ashgrove", 1],
  ["ember", "marrow", 2], ["ember", "ashgrove", 1],
  ["choir", "carrow", 1], ["choir", "greywater", 1], ["choir", "marrow", 1],
  ["deep", "carrow", 3], ["deep", "marrow", 1], ["deep", "greywater", 1],
  ["coinbound", "greywater", 1], ["coinbound", "marrow", 1],
  ["hpc", "greywater", 3], ["hpc", "carrow", 2], ["hpc", "marrow", 1],
  ["marchetti", "greywater", 3], ["kuroda", "greywater", 3], ["volkov", "carrow", 3],
  ["lotus", "marrow", 3], ["saldana", "marrow", 3], ["ironwraiths", "carrow", 3],
];
