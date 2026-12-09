// Original name pools by culture (lore bible §10). No canon names: the
// originality checker and a test both verify these against banned-terms.json.

export const CULTURES = {
  gulf: {
    first: ["Remy", "Odile", "Lucien", "Josette", "Baptiste", "Celestine", "Antoine", "Margaux", "Desmond", "Fleur", "Thibault", "Nadège", "Etienne", "Rosalind", "Augustin", "Lisette", "Marius", "Dorothée", "Ambroise", "Clémence", "Jules", "Solange", "Cyprien", "Delphine", "Isaïe", "Mireille", "Ozias", "Paulette", "Valcour", "Yvette", "Lazare", "Simone", "Toussaint", "Eulalie", "Gaston", "Bernadette"],
    last: ["Arceneaux", "Boudreaux", "Thibodeaux", "Delacour", "Fontenot", "LaFleur", "Marchand", "Oriel", "Guidry", "Hebert", "Landry", "Robichaux", "Broussard", "Doucet", "Savoie", "Trahan", "Comeaux", "Mouton", "Benoit", "Prejean", "Theriot", "Ancelet", "Duplechin", "Lalonde", "Batiste", "Cormier", "Vidrine", "Sonnier", "Fusilier", "Grosjean"],
  },
  urban: {
    first: ["Theo", "Margo", "Lou", "Imogen", "Vesna", "Darius", "Tomasz", "Rosa", "Malik", "Agnieszka", "Desiree", "Felix", "Nkechi", "Ignatius", "Yolanda", "Casimir", "Priya", "Otis", "Renata", "Wendell", "Halina", "Moses", "Bea", "Kenji", "Lucia", "Jerome", "Svetlana", "Arturo", "Noor", "Clement", "Ines", "Booker", "Mae", "Dmitri", "Paz", "Vincenzo"],
    last: ["Kowalczyk", "Brennan", "O'Dowd", "Novak", "Washington", "Okafor", "Ruiz", "Haddad", "Marchetti", "Kuroda", "Lindqvist", "Saye", "Pike", "Wojcik", "Dunleavy", "Abernathy", "Castellano", "Whitaker", "Mbeki", "Szabo", "Delgado", "Fairbanks", "Quarles", "Petrovic", "Gallo", "Ostrowski", "Halvorsen", "Ventura", "Moretti", "Tanaka"],
  },
  virginia: {
    first: ["Constance", "Abigail", "Everett", "Ambrose", "Wren", "Calloway", "Hollis", "Temperance", "Augusta", "Beckett", "Clara", "Davis", "Eliza", "Fletcher", "Georgiana", "Harlan", "Ivy", "Judah", "Lettie", "Marlowe", "Nell", "Obadiah", "Prudence", "Quincy", "Rhett", "Sadie", "Thaddeus", "Ursula", "Virgil", "Winnie", "Amos", "Birdie", "Cyrus", "Delia", "Ezra", "Florence"],
    last: ["Hollister", "Varnell", "Wickham", "Carrow", "Ashby", "Pryor", "Lyle", "Calloway", "Pembroke", "Thorne", "Fairfax", "Garrison", "Ridley", "Stanhope", "Whitlock", "Beauchamp", "Coles", "Dabney", "Ellery", "Faulkner", "Granger", "Harwood", "Ingram", "Kendrick", "Langford", "Mercer", "Norwood", "Overton", "Pettigrew", "Rutledge"],
  },
  plains: {
    first: ["Ruth", "Beau", "Jolene", "Tucker", "Ada", "Cassidy", "Amos", "Hank", "Loretta", "Wade", "Nettie", "Clay", "Darlene", "Eldon", "Faye", "Gus", "Hattie", "Ike", "June", "Kip", "Lyle", "Myrtle", "Ned", "Opal", "Pruitt", "Reba", "Trudy", "Vern", "Wanda", "Yancy", "Zeke", "Arlo", "Bonita", "Cletus", "Della"],
    last: ["Cooper", "Danner", "Voss", "Strand", "Wexler", "Okafor", "Lindgren", "Jensen", "Pruitt", "Keller", "Brandt", "Schuler", "Tolliver", "Rasmussen", "McAlister", "Fenn", "Garber", "Holtz", "Iverson", "Jessup", "Krueger", "Larkin", "Mortensen", "Nyquist", "Ostrander", "Penner", "Quist", "Reinholt", "Sandoval", "Thorvald"],
  },
  oldworld: {
    first: ["Ysolde", "Corvane", "Isaura", "Aldric", "Seraphine", "Thessaly", "Ilsabet", "Gaspard", "Aurelie", "Leopold", "Mathilde", "Benedikt", "Ottoline", "Casimira", "Reinholt", "Sybille", "Anselm", "Bertrade", "Konstantin", "Liesl", "Wolfram", "Esmé", "Hieronymus", "Clotilde", "Valerian", "Adelheid", "Lothar", "Perpetua", "Ruprecht", "Tancred"],
    last: ["Vesper", "Mourne", "Sallow", "Carrowane", "Itzal", "Mallory", "von Aschen", "de Corbin", "Ravensworth", "Halloran", "Ostvald", "Szendrey", "Blackwood", "Thornquist", "Varga", "Lisle", "Montclaire", "Draskovic", "Aubrecht", "Kestrel"],
  },
};

// Celestial and infernal names are built from roots, not taken from scripture.
export const CELESTIAL = { roots: ["Haz", "Merr", "Tam", "Sar", "Ithur", "Vel", "Orif", "Calt", "Zeph", "Amar", "Nur", "Bethor", "Kael", "Ophan", "Rhad"], ends: ["iel", "ael", "uel", "ion", "ah"] };
export const INFERNAL = { roots: ["Vash", "Malle", "Ash", "Mord", "Velli", "Gorr", "Skel", "Thrax", "Bael", "Orob", "Zagr", "Hesk", "Krav", "Nemm", "Ulth"], ends: ["tor", "grin", "combe", "recht", "chor", "ax", "uul", "eth", "ith", "on"] };
export const FAE_NAMES = ["Thistledown", "Hollin", "Briarwyn", "Sorrel", "Ashmoth", "Quillon", "Rimeheart", "Emberlyn", "Gloamwyth", "Tansy", "Corriwen", "Duskmere", "Feverfew", "Larkspur", "Nettlewick", "Pyrewren", "Sleetmourn", "Wyndle", "Yarrowyn", "Candlewisp"];
