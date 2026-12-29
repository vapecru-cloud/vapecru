// Cru. — i liquidi del negozio che il quiz può consigliare, divisi per famiglia di gusto.
// Solo aromi e shot SENZA nicotina (i prodotti con nicotina non si promuovono: D.Lgs. 6/2016).
// Fonte: catalogo e scorte del negozio (ordine Svapo e Basta del 5/12/2026). Quando un prodotto finisce
// o ne arriva uno nuovo, si aggiorna questa lista e si alza il numero di versione in _pagine.py.
// Formato: [nome, linea, tipo, descrizione, foto]. La foto è img/liquidi/<foto>.jpg (dal catalogo del negozio). tipo "s" = shot da 20 ml (flacone da 60 ml), "a" = aroma da 10 ml (fa 100 ml).

const LIQUIDI = {
  "Fresco": [
    ["Menta", "Vaporice · Vaporart", "s", "Menta piena con ghiaccio. Pulita e netta a ogni tiro.", "23499"],
    ["Mint Antartika", "Vaporart", "a", "Menta intensa e fredda, senza zucchero intorno. Solo fresco.", "1034"],
    ["Menta & Limone", "Granitika · King Liquid", "s", "Menta e limone ghiacciati, come una granita d'estate.", "23682"],
    ["Mentolone", "Suprem-e", "a", "Menta con un filo di panna e ghiaccio. Fresca ma morbida.", "16557"],
    ["Artic", "Suprem-e", "a", "Mentolo e tè verde. Fresco, leggero, un po' erbaceo.", "5009"],
  ],
  "Agrumato": [
    ["Lemonissimo", "Vaporice · Vaporart", "s", "Limone succoso con ghiaccio. Asprigno e dissetante.", "23365"],
    ["Pink Party", "Seven Wonders", "s", "Pompelmo rosa, litchi e frutto della passione. Frizzante e solare.", "23586"],
    ["Lemonissimo", "Vaporart", "a", "Limone e ghiaccio in aroma concentrato. Pulito, da tutti i giorni.", "7991"],
    ["Pesca & Limone", "Vaporice · Vaporart", "s", "Pesca dolce e limone con ghiaccio. Un tè freddo da svapare.", "23494"],
    ["Grape O'Clock", "Vaporart", "a", "Uva e limone con ghiaccio. Dolce e acidulo insieme.", "6113"],
  ],
  "Fruttato": [
    ["Frutti Rossi", "Vaporice · Vaporart", "s", "Fragola, lampone e ribes con ghiaccio. Dolce e un po' aspro.", "23504"],
    ["Fragola & Banana", "Granitika · King Liquid", "s", "Fragola e banana ghiacciate, come un frullato freddo.", "24389"],
    ["Mixed Berries", "Vaporart", "a", "Frutti di bosco maturi. Pieno, dolce il giusto.", "1035"],
    ["Doppia Mela", "Vaporice · Vaporart", "s", "Mela verde e mela rossa con ghiaccio. Croccante e fresca.", "23496"],
    ["Sweet Harvest", "TNT Vape", "a", "Fragola, lampone e un tocco di limone. Fruttato luminoso.", "15740"],
  ],
  "Tropicale": [
    ["Mango", "Vaporice · Vaporart", "s", "Mango maturo con ghiaccio. Dolce, pieno, fresco.", "23493"],
    ["Piña Colada", "Vaporice · Vaporart", "s", "Ananas e cocco con ghiaccio. Il cocktail, senza alcol.", "23495"],
    ["Tropicone", "Suprem-e", "a", "Frutta esotica e ghiaccio. Un mix tropicale da tutto il giorno.", "11139"],
    ["Guava Kiwi Passion Fruit", "Vaporice · Vaporart", "s", "Guava, kiwi e frutto della passione. Esotico e acidulo.", "23325"],
    ["Shinobi", "Vaporart", "a", "Papaya, fico d'India e lime. Dolce, verde, fuori dal coro.", "1414"],
  ],
  "Cremoso": [
    ["Konetto", "Tale e Quale · King Liquid", "s", "Cono gelato e panna con un velo di ghiaccio. Morbido e goloso.", "20154"],
    ["Cool Cup", "Vaporart", "s", "Gelato alla panna e amarena. Cremoso, con la punta della frutta.", "23543"],
    ["Fruttolone", "Suprem-e", "a", "Mela, pera e banana con latte e panna. Un frullato vellutato.", "13846"],
    ["Choco Rico", "Vaporart", "a", "Cioccolato bianco. Dolce, rotondo, cremoso.", "5432"],
  ],
  "Pasticceria": [
    ["Krostatina", "Tale e Quale · King Liquid", "s", "Pasta frolla e albicocca. La crostata di casa.", "18582"],
    ["Snack al Latte", "Tale e Quale · King Liquid", "s", "Pan di Spagna, cacao, latte e miele. La merenda di una volta.", "21651"],
    ["Biscottone", "Suprem-e", "a", "Biscotto al burro e vaniglia. Semplice e caldo, da colazione.", "7128"],
    ["Americanone", "Suprem-e", "a", "Pop corn al burro e caramello salato. Il cinema in un tiro.", "12591"],
  ],
  "Goloso": [
    ["Bomber", "Vaporart", "s", "Cioccolato, caramello e noccioline. Ricco e avvolgente.", "23532"],
    ["The Cup Salted", "Vaporart", "s", "Gelato al caffè con caramello salato. Dolce e un po' amaro.", "23545"],
    ["SnickErino", "Vaporart", "a", "Caramello, arachidi e cioccolato. Per i più golosi.", "5427"],
    ["Croccantone", "Suprem-e", "a", "Arachidi, caramello e burro. Croccante e tostato.", "13847"],
  ],
  "Frutta secca": [
    ["Trunk", "Tale e Quale · King Liquid", "s", "Wafer alla nocciola con cacao. Leggero e tostato.", "18580"],
    ["Crock", "Tale e Quale · King Liquid", "s", "Gelato alla vaniglia, amarena e nocciola. Cremoso e croccante.", "19516"],
    ["Pistacchione", "Suprem-e", "a", "Pistacchio, vaniglia e caramello. Dolce ma non stucchevole.", "8456"],
    ["Croccantone", "Suprem-e", "a", "Arachidi tostate, caramello e burro. Pieno e croccante.", "13847"],
  ],
  "Tabaccoso": [
    ["Virginia Extra Dry", "La Tabaccheria", "s", "Tabacco Virginia distillato. Secco e naturale, senza note dolci.", "10402"],
    ["Kentucky USA Extra Dry", "La Tabaccheria", "s", "Tabacco Kentucky, intenso e appena affumicato.", "14320"],
    ["Golden Virginia", "Vaporart", "a", "Tabacco biondo, morbido e rotondo. Da tutti i giorni.", "1030"],
    ["Virginia", "Twenty One Distillati · TNT Vape", "a", "Tabacco Virginia distillato. Secco e pulito.", "13781"],
    ["RY4", "Suprem-e", "a", "Tabacco con caramello e vaniglia. Il classico tabacco dolce.", "5024"],
  ],
  "Bevande": [
    ["Cola", "Vaporice · Vaporart", "s", "Cola con ghiaccio. Dolce e frizzante, come appena aperta.", "23500"],
    ["Break Up", "Tale e Quale · King Liquid", "s", "Crema al caffè con ghiaccio. Un caffè freddo da svapare.", "16631"],
    ["Coffee & Sambuca", "Vaporart", "a", "Caffè e liquore all'anice. Il caffè corretto del dopocena.", "1062"],
    ["Peach & Love", "Vaporart", "a", "Tè freddo alla pesca. Dolce e fresco, da pomeriggio.", "6111"],
  ],
  "Speziato": [
    ["Anice", "Vaporice · Vaporart", "s", "Anice con ghiaccio. Deciso, fresco, un po' liquoroso.", "23501"],
    ["Master", "Tale e Quale · King Liquid", "s", "Amaro alle erbe. Intenso, da fine pasto.", "23663"],
    ["Black Licorice", "Vaporart", "a", "Liquirizia nera. Decisa, per chi la ama.", "1042"],
    ["Mint & Licorice", "Vaporart", "a", "Menta e liquirizia. Fresco e scuro insieme.", "6076"],
  ],
};

const FORMATI = { s: ["60", "Shot 20 ml · flacone da 60 ml"], a: ["100", "Aroma 10 ml · fa 100 ml"] };

// Tre liquidi per la famiglia: due del formato preferito e uno dell'altro.
// Se un formato manca si usa l'altro (niente shot → aromi da 100 ml, e viceversa).
function treLiquidi(famiglia, preferito = "s") {
  const tutti = LIQUIDI[famiglia] || [];
  const pref = tutti.filter((l) => l[2] === preferito), altri = tutti.filter((l) => l[2] !== preferito);
  const scelti = [];
  const prendi = (l) => { if (l && scelti.length < 3 && !scelti.some((x) => x[0] === l[0])) scelti.push(l); }; // mai due volte lo stesso nome
  pref.slice(0, 2).forEach(prendi);
  const altro = altri.find((l) => !scelti.some((x) => x[0] === l[0]));
  prendi(altro);
  [...pref.slice(2), ...altri].forEach(prendi);
  return scelti;
}
