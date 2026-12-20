/**
 * SKEW - Massive Lexicon & AI Cliche Replacement Database
 * 
 * Comprehensive multilingual (Italian & English) dataset mapping AI clichés,
 * robotic buzzwords, syntactic tics, and hollow nominalizations to natural human alternatives.
 * 
 * Used for:
 * 1. Deep statistical metric analysis & detector audits
 * 2. Few-shot contrastive injection into LLM system prompts
 * 3. Deterministic post-processing cleanup
 * 4. Offline heuristic engine transformations
 */

export interface GrammarMeta {
  pos?: 'noun' | 'verb_inf' | 'verb_ger' | 'adj' | 'phrase';
  gender?: 'm' | 'f';
  number?: 'sg' | 'pl';
}

export interface LexiconEntry {
  pattern: RegExp;
  category: 'opener' | 'transition' | 'inflated_verb' | 'buzzword' | 'closer' | 'nominalization';
  grammar?: GrammarMeta;
  alternatives: {
    natural: string[];
    casual?: string[];
    editorial?: string[];
    academic?: string[];
    executive?: string[];
  };
  explanation: string;
}

// ---------------------------------------------------------------------------
// 1. MASSIVE ITALIAN AI VOCABULARY & HUMAN ALTERNATIVES
// ---------------------------------------------------------------------------

export const ITALIAN_AI_LEXICON: LexiconEntry[] = [
  // --- A. Inflated Verbs & Periphrastic Evasions (Evitare il verbo essere) ---
  {
    pattern: /(?<!\p{L})rappresenta una sfida costante(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["è una sfida continua", "resta una sfida aperta", "è un banco di prova continuo"],
      casual: ["resta una sfida vera", "è una prova continua"],
      editorial: ["resta un banco di prova continuo", "è una sfida aperta ogni giorno"],
      academic: ["costituisce una criticità permanente"],
      executive: ["è un nodo operativo critico"]
    },
    explanation: "Sostituisce la perifrasi burocratica 'rappresenta una sfida' con formule compatibili con eventuali coordinazioni successive."
  },
  {
    pattern: /(?<!\p{L})rappresenta(?=\s+(?:un|uno|una|un'|il|lo|la|l')(?!\p{L}))/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["è", "si rivela", "diventa"],
      casual: ["è", "è proprio"],
      editorial: ["si rivela", "è a tutti gli effetti"],
      academic: ["costituisce"],
      executive: ["è"]
    },
    explanation: "Sostituisce solo il verbo 'rappresenta' preservando intatti articolo e genere originali."
  },
  {
    pattern: /(?<!\p{L})si configura come(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["è", "diventa", "si rivela"],
      casual: ["è in pratica", "è a conti fatti"],
      editorial: ["assume i tratti di", "si mostra come"],
      academic: ["assume la natura di", "si caratterizza quale"],
      executive: ["è", "si traduce in"]
    },
    explanation: "Elimina la perifrasi formale 'si configura come'."
  },
  {
    pattern: /(?<!\p{L})si pone come (?:obiettivo|traguardo)(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["punta a", "mira a", "ha lo scopo di"],
      casual: ["vuole solo", "l'idea è di"],
      editorial: ["punta dritto a", "si fissa di"],
      academic: ["si prefigge di conseguire"],
      executive: ["ha come target"]
    },
    explanation: "Semplifica 'si pone come obiettivo' con verbi d'azione diretti."
  },
  {
    pattern: /(?<!\p{L})svolge un ruolo (?:cruciale|fondamentale|chiave|centrale|primario|determinante)(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["fa la differenza", "ha un peso decisivo", "conta moltissimo", "è determinante"],
      casual: ["è la chiave di volta", "conta parecchio", "è fondamentale davvero"],
      editorial: ["è il motore pulsante", "detta il ritmo", "sposta gli equilibri"],
      academic: ["esercita un influsso determinante", "assume rilievo preponderante"],
      executive: ["è un driver decisivo", "ha un impatto diretto"]
    },
    explanation: "Uno dei più famosi cliché AI in assoluto."
  },
  {
    pattern: /(?<!\p{L})gioca un ruolo (?:chiave|fondamentale|importante)(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["conta parecchio", "è determinante", "incide direttamente"],
      casual: ["fa la sua parte", "ha un peso decisivo"],
      editorial: ["pesa come un macigno", "fa da perno"],
      academic: ["esplica una funzione primaria"],
      executive: ["è un fattore critico"]
    },
    explanation: "Calco anglofono 'gioca un ruolo' (plays a role)."
  },

  // --- B. Openers & Formulaic Assertions ---
  {
    pattern: /(?<!\p{L})è fondamentale (?:sottolineare|ricordare|comprendere|evidenziare) che(?!\p{L})/giu,
    category: 'opener',
    alternatives: {
      natural: ["va detto che", "è chiaro che", "conta ricordare che", "non va dimenticato che"],
      casual: ["sia chiaro:", "il punto vero è che", "la verità è che"],
      editorial: ["un dato è certo:", "i fatti parlano chiaro:", "la realtà parla da sé:"],
      academic: ["risulta primario rilevare che", "si evidenzia in primo luogo che"],
      executive: ["punto chiave:", "dato essenziale:"]
    },
    explanation: "Apertura artificiale pontificante usata all'inizio dei paragrafi."
  },
  {
    pattern: /(?<!\p{L})è (?:importante|cruciale|essenziale) (?:notare|ricordare|sottolineare) che(?!\p{L})/giu,
    category: 'opener',
    alternatives: {
      natural: ["va tenuto presente che", "ricordiamo che", "non dimentichiamo che"],
      casual: ["teniamo a mente che", "occhio al fatto che"],
      editorial: ["non va scordato che", "il punto fermo è che"],
      academic: ["conviene considerare che", "merita rilievo il fatto che"],
      executive: ["nota operativa:", "tenere presente che"]
    },
    explanation: "Ripetizione cerimoniale di avvertimenti."
  },
  {
    pattern: /(?<!\p{L})vale la pena (?:notare|sottolineare|ricordare) che(?!\p{L})/giu,
    category: 'opener',
    alternatives: {
      natural: ["salta all'occhio che", "è interessante osservare come", "notiamo che"],
      casual: ["curioso notare come", "da notare che"],
      editorial: ["il dato interessante è che", "colpisce subito che"],
      academic: ["merita attenta considerazione la circostanza che"],
      executive: ["da segnalare che"]
    },
    explanation: "Calco anglofono da 'it is worth noting that'."
  },
  {
    pattern: /(?<!\p{L})nel mondo moderno (?:di oggi|in cui viviamo)?(?!\p{L})/giu,
    category: 'opener',
    alternatives: {
      natural: ["oggi", "ormai", "di questi tempi"],
      casual: ["al giorno d'oggi", "oggi come oggi"],
      editorial: ["nel panorama presente", "nei fatti odierni"],
      academic: ["nella contemporaneità", "nello scenario attuale"],
      executive: ["nel contesto attuale"]
    },
    explanation: "Apertura scolastica stereotipata da saggio AI."
  },
  {
    pattern: /(?<!\p{L})all'interno del panorama (?:attuale|odierno|in continua evoluzione)(?!\p{L})/giu,
    category: 'opener',
    alternatives: {
      natural: ["nello scenario attuale", "sul mercato di oggi", "nella pratica quotidiana"],
      casual: ["nel mondo di oggi", "in questo settore"],
      editorial: ["nella corsa quotidiana", "nel vivo dell'ecosistema"],
      academic: ["nel quadro sistemico contemporaneo"],
      executive: ["nel comparto di riferimento"]
    },
    explanation: "Espressione pomposa per dire semplicemente 'oggi' o 'in questo settore'."
  },
  {
    pattern: /(?<!\p{L})non si può negare che(?!\p{L})/giu,
    category: 'opener',
    alternatives: {
      natural: ["è innegabile che", "è palese che", "tutti sanno che"],
      casual: ["non ci piove che", "è chiaro a tutti che"],
      editorial: ["la verità nuda e cruda è che", "i numeri confermano che"],
      academic: ["risulta incontrovertibile che"],
      executive: ["dato acquisito:"]
    },
    explanation: "Doppia negazione cerimoniale."
  },

  // --- C. Mechanical Transitions & Linking Words ---
  {
    pattern: /(?<!\p{L})inoltre(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["Accanto a questo, ", "In più, ", "Al contempo, ", "D'altro canto, "],
      casual: ["E poi, ", "Oltretutto, ", "Tra l'altro, "],
      editorial: ["Non solo: ", "C'è dell'altro: ", "A ciò si unisce che "],
      academic: ["Sotto un ulteriore profilo, ", "Si aggiunge a ciò la considerazione che "],
      executive: ["In parallelo, ", "In aggiunta, "]
    },
    explanation: "Connettivo ripetuto compulsivamente dall'AI per allungare il brodo."
  },
  {
    pattern: /(?<!\p{L})in conclusione(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: ["In sintesi, ", "Tirando le somme, ", "Alla fine, ", "Arrivando al punto, "],
      casual: ["In parole povere, ", "Stringi stringi, ", "Tutto sommato, "],
      editorial: ["Il quadro è chiaro: ", "La realtà è una sola: ", "In sostanza, "],
      academic: ["In ultima analisi, ", "Dall'analisi svolta emerge che "],
      executive: ["In sintesi, ", "In breve, "]
    },
    explanation: "Chiusura scolastica obbligata tipica di ChatGPT/Llama."
  },
  {
    pattern: /(?<!\p{L})pertanto(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["Di riflesso, ", "Ne consegue che ", "Per questa ragione, ", "Quindi, "],
      casual: ["Quindi, ", "Ecco perché ", "Di conseguenza, "],
      editorial: ["Inevitabilmente, ", "Di fatto, "],
      academic: ["Ne discende che ", "Si evince conseguentemente che "],
      executive: ["Quindi, ", "Per questo, "]
    },
    explanation: "Transizione burocratica antiquata."
  },
  {
    pattern: /(?<!\p{L})alla luce di (?:quanto sopra|ciò|queste considerazioni)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["visto questo", "su queste basi", "per questo motivo"],
      casual: ["viste le cose così", "per forza di cose"],
      editorial: ["a questo punto", "davanti a questi fatti"],
      academic: ["in ragione di tali premesse"],
      executive: ["su queste evidenze"]
    },
    explanation: "Formula forense/giuridica usata fuori contesto dai modelli linguistici."
  },

  // --- D. Shallow Closers & Slogans (Wikipedia §2, §4, §15) ---
  {
    pattern: /(?<!\p{L})ponendo le basi per(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: ["preparando il terreno per", "creando spazio per", "così da preparare il terreno per"],
      casual: ["aprendo spazio per", "preparando la strada per"],
      editorial: ["gettando le fondamenta per", "creando le condizioni per"],
      academic: ["costituendo il presupposto per"],
      executive: ["creando le condizioni per"]
    },
    explanation: "Gerundio di coda artificiale (-ing rider) per chiudere in trionfalismo; preserva sempre gli articoli successivi."
  },
  {
    pattern: /(?<!\p{L})apre la strada a(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: ["porta a", "favorisce", "rende possibili"],
      casual: ["apre le porte a", "dà spazio a"],
      editorial: ["sblocca", "spinge verso"],
      academic: ["favorisce lo sviluppo di"],
      executive: ["abilita"]
    },
    explanation: "Frase a effetto preconfezionata da brochure promozionale."
  },
  {
    pattern: /(?<!\p{L})minimizzando (?:il rischio|la probabilità|l'impatto) di(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: ["riduce al minimo", "abbassa nettamente la probabilità di", "evita così"],
      casual: ["taglia a zero il rischio di", "evita guai con"],
      editorial: ["azzera quasi del tutto", "sbarra la strada a"],
      academic: ["attenuando significativamente l'incidenza di"],
      executive: ["mitigando il rischio di"]
    },
    explanation: "Gerundio pendente alla fine del periodo."
  },
  {
    pattern: /(?<!\p{L})garantendo(?:\s+così)?(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: ["e assicura", "così da offrire", "e mantiene"],
      casual: ["e garantisce", "dando così"],
      editorial: ["consolidando di fatto", "e preserva"],
      academic: ["assicurando in tal modo"],
      executive: ["e assicura"]
    },
    explanation: "Gerundio conclusivo aggiunto come formula fissa; preserva sempre gli articoli successivi."
  },

  // --- E. Buzzwords, Metaphors & Hollow Grandeur ---
  {
    pattern: /(?<!\p{L})un mosaico di(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["una serie di", "un insieme di", "un concentrato di"],
      casual: ["un bel mix di", "una serie di"],
      editorial: ["un intreccio vivace di"],
      academic: ["un quadro articolato di"],
      executive: ["un ventaglio di"]
    },
    explanation: "Traduzione letterale della buzzword AI 'a rich tapestry of'."
  },
  {
    pattern: /(?<!\p{L})un testamento (?:a|di|al|alla)(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["una prova concreta di", "una dimostrazione di", "un chiaro segno di"],
      casual: ["la prova evidente che", "la dimostrazione che"],
      editorial: ["la testimonianza vivente di", "la firma inequivocabile di"],
      academic: ["una tangibile attestazione di"],
      executive: ["evidenza diretta di"]
    },
    explanation: "Traduzione grottesca del cliché anglofono 'a testament to'."
  },
  {
    pattern: /(?<!\p{L})viaggio trasformativo(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["cambiamento", "passaggio", "cambio di passo"],
      casual: ["salto in avanti", "cambio di passo"],
      editorial: ["cambio di rotta", "passaggio decisivo"],
      academic: ["processo di mutamento strutturale"],
      executive: ["piano di trasformazione strategica"]
    },
    explanation: "Cliché motivazionale vuoto 'transformative journey'."
  },
  {
    pattern: /(?<!\p{L})approccio olistico(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["metodo integrato", "approccio completo", "quadro d'insieme"],
      casual: ["sguardo a tutto tondo", "metodo pratico"],
      editorial: ["quadro complessivo", "approccio a largo raggio"],
      academic: ["paradigma sistemico integrato"],
      executive: ["approccio integrato"]
    },
    explanation: "Buzzword aziendale iperusata dai modelli."
  },
  {
    pattern: /(?<!\p{L})tassello (?:fondamentale|essenziale|cruciale|chiave)(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["passo importante", "elemento decisivo", "fattore chiave"],
      casual: ["pezzo grosso", "cosa irrinunciabile"],
      editorial: ["ingranaggio centrale", "mattoncino decisivo"],
      academic: ["componente determinante"],
      executive: ["milestone critica"]
    },
    explanation: "Metafora trita e ritrita ('crucial piece of the puzzle')."
  },
  {
    pattern: /(?<!\p{L})senza precedenti(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["senza uguali", "fuori dal comune", "di rara portata"],
      casual: ["davvero fuori dal comune", "fuori scala"],
      editorial: ["di portata storica", "senza eguali recenti"],
      academic: ["di rilevanza inedita"],
      executive: ["di impatto notevole"]
    },
    explanation: "Iperbole da comunicato stampa generato da IA ('unprecedented')."
  },
  {
    pattern: /(?<!\p{L})navigare le complessità(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["gestire gli imprevisti", "risolvere i nodi pratici", "affrontare i problemi"],
      casual: ["venire a capo dei problemi", "gestire i guai"],
      editorial: ["fare i conti con le complessità", "farsi largo tra gli ostacoli"],
      academic: ["governare la complessità intrinseca"],
      executive: ["gestire i fattori critici"]
    },
    explanation: "Calco anglofono da 'navigate the complexities'."
  },
  {
    pattern: /(?<!\p{L})in sinergia(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["insieme", "di concerto", "lavorando a stretto contatto"],
      casual: ["braccio a braccio", "a quattro mani"],
      editorial: ["facendo fronte comune", "in perfetta sintonia"],
      academic: ["in cooperazione congiunta"],
      executive: ["integrandosi operativamente"]
    },
    explanation: "Buzzword da slide corporate."
  },
  {
    pattern: /(?<!\p{L})catalizzatore di (?:cambiamento|innovazione)(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["motore del cambiamento", "fattore scatenante", "spinta all'innovazione"],
      casual: ["molla per rinnovare", "miccia del cambiamento"],
      editorial: ["innesco di una rivoluzione", "leva di svolta"],
      academic: ["fattore accelerante"],
      executive: ["acceleratore strategico"]
    },
    explanation: "Cliché pseudo-scientifico ('catalyst for change')."
  },
  {
    pattern: /(?<!\p{L})armonioso(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["equilibrato", "coerente", "ben calibrato"],
      casual: ["fluido", "ben fatto"],
      editorial: ["senza sbavature", "coeso"],
      academic: ["organico"],
      executive: ["allineato"]
    },
    explanation: "Aggettivo idilliaco inserito dai bot per suonare positivi."
  },
  {
    pattern: /(?<!\p{L})poliedrico(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["versatile", "ricco di sfaccettature", "variegato"],
      casual: ["versatile", "dai mille volti"],
      editorial: ["a tutto campo"],
      academic: ["multidimensionale"],
      executive: ["multifunzionale"]
    },
    explanation: "Calco di 'multifaceted'."
  },

  // --- F. Tech Marketing & Hollow Product Copy (SaaS Brochure Clichés) ---
  {
    pattern: /(?<!\p{L})fondersi perfettamente nel flusso di lavoro(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["integrarsi nel lavoro quotidiano", "inserirsi direttamente nelle abitudini di sviluppo", "lavorare nel proprio ambiente"],
      casual: ["entrare nel giro di lavoro senza farsi notare", "girare liscio nel lavoro di ogni giorno"],
      editorial: ["incastrarsi senza attrito nella routine quotidiana"],
      academic: ["integrarsi pienamente nei flussi operativi vigenti"],
      executive: ["integrarsi direttamente nel workflow aziendale"]
    },
    explanation: "Collocazione da brochure marketing ('seamlessly blend into workflow')."
  },
  {
    pattern: /(?<!\p{L})fondersi perfettamente(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["integrarsi senza sforzo", "adattarsi subito", "inserirsi naturalmente"],
      casual: ["andare d'accordo", "funzionare all'istante"],
      editorial: ["aderire alla perfezione"],
      academic: ["integrarsi armoniosamente"],
      executive: ["integrarsi senza attriti"]
    },
    explanation: "Calco di 'seamlessly blend'."
  },
  {
    pattern: /(?<!\p{L})architettura snella(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["struttura leggera", "pochi megabyte di footprint", "base di codice essenziale"],
      casual: ["struttura snella e leggera", "senza codice spazzatura"],
      editorial: ["impianto essenziale e leggero"],
      academic: ["architettura modulare a basso overhead"],
      executive: ["struttura snella a basso consumo di risorse"]
    },
    explanation: "Buzzword vuota per descrivere qualsiasi software senza dire quanto pesa."
  },
  {
    pattern: /(?<!\p{L})reattività istantanea(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["risposta immediata", "tempi di risposta fulminei", "risposte rapide"],
      casual: ["zero lag", "velocissimo"],
      editorial: ["scatto immediato", "risposta al millisecondo"],
      academic: ["elevata responsività con latenze minime"],
      executive: ["tempi di risposta immediati"]
    },
    explanation: "Aggettivo iperbolico da brochure: preferire 'risposta immediata'."
  },
  {
    pattern: /(?<!\p{L})interfaccia (?:è )?(?:pulita e intuitiva|intuitiva e pulita)(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["I comandi sono subito a portata di mano", "interfaccia essenziale e ordinata", "schermata priva di elementi superflui"],
      casual: ["facile da usare al primo colpo", "senza pulsanti inutili"],
      editorial: ["un'interfaccia che non fa perdere tempo", "un layout pulito ed efficace"],
      academic: ["interfaccia utente a bassa complessità cognitiva"],
      executive: ["interfaccia essenziale e di immediata adozione"]
    },
    explanation: "Il cliché marketing più abusato per le UI ('clean and intuitive interface')."
  },
  {
    pattern: /(?<!\p{L})con un semplice cli(?:ck|c)(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: ["", "subito", "con un solo comando", "direttamente"],
      casual: ["al volo", "in un attimo"],
      editorial: ["in un lampo", "con un colpo solo"],
      academic: ["in un unico passaggio operativo"],
      executive: ["con un solo passaggio"]
    },
    explanation: "Formula archetipica del copy pubblicitario generico ('with a single click')."
  },
  {
    pattern: /(?<!\p{L})(?:, )?permettendo di monitorare(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: [", così controlli", ", per seguire", "; si possono monitorare"],
      casual: [" e ti fa tenere d'occhio", ", così vedi subito"],
      editorial: [", aprendo la vista su"],
      academic: [", consentendo la rilevazione di"],
      executive: [", abilitando il tracking di"]
    },
    explanation: "Connettore funzionale feature -> beneficio generico."
  },
  {
    pattern: /(?<!\p{L})(?:, )?consentendo di gestire(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: [" e permettono di organizzare", ", così da gestire", " e gestiscono"],
      casual: [" e ti fanno gestire", ", per sistemare"],
      editorial: [", prendendo il controllo di"],
      academic: [", facilitando l'amministrazione di"],
      executive: [", semplificando la governance di"]
    },
    explanation: "Connettore funzionale 'consentendo di'."
  },
  {
    pattern: /(?<!\p{L})assicura uniformità in ogni sessione(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: ["mantiene allineato e coerente lo stato dell'applicazione", "evita discrepanze nei dati tra una sessione e l'altra", "garantisce che i dati restino allineati"],
      casual: ["lascia tutto sincronizzato tra una sessione e l'altra", "non perde un dato da una sessione all'altra"],
      editorial: ["preserva la totale coerenza dello stato tra sessioni"],
      academic: ["garantisce la persistenza e l'allineamento deterministico dello stato"],
      executive: ["mantiene allineati i dati operativi in tempo reale"]
    },
    explanation: "Plausibilità semantica fasulla: sincronizzazione assicura coerenza/allineamento di stato, non 'uniformità'."
  },
  {
    pattern: /(?<!\p{L})(?:i )?parametri cruciali senza distrazioni(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["le metriche essenziali senza ingombrare lo schermo", "i parametri chiave senza elementi di disturbo", "i dati utili a colpo d'occhio"],
      casual: ["i dati che contano davvero senza perdersi nei menu", "le cose importanti al volo"],
      editorial: ["i segnali vitali senza rumore di fondo"],
      academic: ["le variabili critiche con ridotto carico visivo"],
      executive: ["i KPI operativi senza rumore informativo"]
    },
    explanation: "Promessa promozionale vuota. Usa correttamente il femminile 'le metriche essenziali'."
  },

  // --- G. Realistic Modern Italian AI Prose Patterns ---
  {
    pattern: /(?<!\p{L})è (?:necessario|essenziale|indispensabile|fondamentale)(?=\s+\p{L}+(?:are|ere|ire)(?!\p{L}))/giu,
    category: 'opener',
    alternatives: {
      natural: ["serve", "occorre", "bisogna", "conviene"],
      casual: ["bisogna", "serve", "tocca"],
      editorial: ["occorre", "serve subito"],
      academic: ["risulta necessario", "occorre"],
      executive: ["occorre", "serve"]
    },
    explanation: "Sostituisce la costruzione impersonale rigida 'è necessario + infinito' con forme verbali dirette."
  },
  {
    pattern: /(?<!\p{L})diventa (?:cruciale|essenziale|fondamentale)(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["diventa determinante", "conta davvero", "ha un peso decisivo", "si fa urgente"],
      casual: ["conta parecchio", "fa la differenza"],
      editorial: ["diventa lo spartiacque", "si fa urgente"],
      academic: ["assume valore prioritario", "risulta determinante"],
      executive: ["ha un peso decisivo", "diventa centrale"]
    },
    explanation: "Attenua gli aggettivi iperbolici ricorrenti nei testi AI."
  },
  {
    pattern: /(?<!\p{L})un altro (?:aspetto|nodo|elemento|fattore) (?:centrale|cruciale|fondamentale|chiave) riguarda(?!\p{L})/giu,
    category: 'opener',
    alternatives: {
      natural: ["un altro punto pratico riguarda", "un secondo tema decisivo riguarda", "un altro fronte concreto riguarda"],
      casual: ["c'è poi un altro nodo che riguarda", "un altro punto serio riguarda"],
      editorial: ["un fronte altrettanto delicato tocca", "c'è poi il capitolo che riguarda"],
      academic: ["un ulteriore profilo di rilievo riguarda"],
      executive: ["un secondo fronte operativo riguarda"]
    },
    explanation: "Rompe la formula fissa di apertura di paragrafo 'Un altro aspetto/nodo centrale riguarda'."
  },
  {
    pattern: /(?<!\p{L})uno dei temi più discussi riguarda(?!\p{L})/giu,
    category: 'opener',
    alternatives: {
      natural: ["un punto molto dibattuto riguarda", "tra le questioni più sentite c'è", "un nodo spesso al centro del dibattito riguarda"],
      casual: ["una delle cose di cui si parla di più riguarda", "si discute parecchio di"],
      editorial: ["il dibattito torna spesso su", "uno dei nodi più caldi riguarda"],
      academic: ["una questione ricorrente nel dibattito concerne"],
      executive: ["uno dei punti più critici riguarda"]
    },
    explanation: "Rimuove l'apertura saggistica automatica."
  },
  {
    pattern: /(?<!\p{L})allo stesso tempo(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["in parallelo, ", "al contempo, ", "d'altro canto, ", "intanto, "],
      casual: ["nello stesso momento, ", "però, ", "d'altra parte, "],
      editorial: ["intanto, ", "sull'altro versante, "],
      academic: ["parallelamente, ", "contestualmente, "],
      executive: ["in parallelo, ", "al contempo, "]
    },
    explanation: "Varia il connettivo simmetrico 'allo stesso tempo'."
  },
  {
    pattern: /(?<!\p{L})al tempo stesso(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["in parallelo, ", "d'altro canto, ", "intanto, "],
      casual: ["allo stesso modo, ", "però, "],
      editorial: ["sull'altro fronte, ", "intanto, "],
      academic: ["contestualmente, ", "parallelamente, "],
      executive: ["in parallelo, ", "contemporaneamente, "]
    },
    explanation: "Varia il connettivo 'al tempo stesso'."
  },
  {
    pattern: /(?<!\p{L})di conseguenza(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["per questo, ", "così, ", "di riflesso, ", "quindi, "],
      casual: ["quindi, ", "e così, ", "perciò, "],
      editorial: ["così, ", "inevitabilmente, "],
      academic: ["ne consegue che ", "conseguentemente, "],
      executive: ["quindi, ", "per questo, "]
    },
    explanation: "Sostituisce la transizione meccanica 'di conseguenza'."
  },
  {
    pattern: /(?<!\p{L})in (?:questo|tale) contesto(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["in questo quadro, ", "qui, ", "in uno scenario simile, ", "su questo terreno, "],
      casual: ["in una situazione così, ", "qui, "],
      editorial: ["in questo scenario, ", "a questo punto, "],
      academic: ["in tale ambito, ", "in questa cornice, "],
      executive: ["in questo scenario, ", "su questo fronte, "]
    },
    explanation: "Riduce la ripetitività di 'in questo contesto'."
  },
  {
    pattern: /(?<!\p{L})per quanto riguarda(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["se consideriamo", "prendendo in esame", "considerando"],
      casual: ["se guardiamo a", "parlando di"],
      editorial: ["guardando a", "sul fronte di"],
      academic: ["esaminando", "considerando"],
      executive: ["valutando", "considerando"]
    },
    explanation: "Evita la formula riempitiva 'per quanto riguarda' mantenendo la reggenza diretta."
  },
  {
    pattern: /(?<!\p{L})negli ultimi anni(?!\p{L})/giu,
    category: 'opener',
    alternatives: {
      natural: ["di recente", "negli ultimi tempi", "da qualche anno"],
      casual: ["negli ultimi tempi", "ultimamente"],
      editorial: ["nell'ultimo decennio", "negli ultimi tempi"],
      academic: ["nel periodo recente", "negli ultimi anni"],
      executive: ["negli ultimi anni", "di recente"]
    },
    explanation: "Varia il marcatore temporale standard degli LLM."
  },
  {
    pattern: /(?<!\p{L})(?:nel lungo periodo|a lungo termine)(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: ["nel tempo", "alla lunga", "sul lungo periodo", "in prospettiva"],
      casual: ["alla lunga", "col tempo"],
      editorial: ["nel medio-lungo periodo", "col passare del tempo"],
      academic: ["in una prospettiva di lungo periodo", "nel lungo termine"],
      executive: ["sul lungo periodo", "nel tempo"]
    },
    explanation: "Varia le chiusure temporali stereotipate."
  },
  {
    pattern: /(?<!\p{L})in modo efficace(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["efficacemente", "con efficacia", "bene"],
      casual: ["bene", "come si deve"],
      editorial: ["con risultati concreti", "efficacemente"],
      academic: ["in maniera efficace", "con efficacia"],
      executive: ["con efficacia", "efficacemente"]
    },
    explanation: "Sostituisce la locuzione 'in modo + aggettivo' ripetuta dall'AI."
  },
  {
    pattern: /(?<!\p{L})in modo efficiente(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["con efficienza", "senza sprechi", "in maniera snella"],
      casual: ["senza perdere tempo", "senza intoppi"],
      editorial: ["senza attriti", "con metodo"],
      academic: ["con elevata efficienza"],
      executive: ["con efficienza", "in modo snello"]
    },
    explanation: "Sostituisce la locuzione 'in modo efficiente'."
  },
  {
    pattern: /(?<!\p{L})in modo profondo(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["a fondo", "in profondità", "radicalmente"],
      casual: ["alla radice", "parecchio"],
      editorial: ["nel profondo", "alla radice"],
      academic: ["in profondità", "strutturalmente"],
      executive: ["strutturalmente", "a fondo"]
    },
    explanation: "Sostituisce 'in modo profondo'."
  },
  {
    pattern: /(?<!\p{L})in modo (?:rapido|costante|concreto)(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["con continuità", "in maniera diretta", "concretamente"],
      casual: ["subito", "sul serio"],
      editorial: ["senza tregua", "con decisione"],
      academic: ["con regolarità", "concretamente"],
      executive: ["con continuità", "concretamente"]
    },
    explanation: "Riduce la frequenza delle locuzioni 'in modo + aggettivo'."
  },
  {
    pattern: /(?<!\p{L})(?:nonostante ciò|ciononostante)(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["eppure, ", "malgrado questo, ", "a dispetto di questo, "],
      casual: ["eppure, ", "però, "],
      editorial: ["eppure, ", "ciò malgrado, "],
      academic: ["malgrado ciò, ", "tuttavia, "],
      executive: ["tuttavia, ", "eppure, "]
    },
    explanation: "Varia i connettivi avversativi formali."
  },
  {
    pattern: /(?<!\p{L})al contrario(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["invece, ", "per contro, ", "all'opposto, "],
      casual: ["invece, ", "al contrario, "],
      editorial: ["sul fronte opposto, ", "invece, "],
      academic: ["per contro, ", "viceversa, "],
      executive: ["invece, ", "al contrario, "]
    },
    explanation: "Varia il connettivo contrastivo 'al contrario'."
  },
  {
    pattern: /(?<!\p{L})assume un peso (?:determinante|centrale|cruciale|decisivo)(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["pesa moltissimo", "conta parecchio", "diventa determinante"],
      casual: ["conta davvero tanto", "fa la differenza"],
      editorial: ["sposta gli equilibri", "diventa centrale"],
      academic: ["riveste un'importanza primaria"],
      executive: ["è un fattore decisivo"]
    },
    explanation: "Semplifica la perifrasi 'assume un peso determinante'."
  },
  {
    pattern: /(?<!\p{L})ha portato vantaggi evidenti(?!\p{L})/giu,
    category: 'nominalization',
    alternatives: {
      natural: ["ha portato benefici chiari", "ha dato vantaggi concreti"],
      casual: ["ha portato subito dei pro evidenti", "ha dato una mano concreta"],
      editorial: ["ha mostrato subito i suoi benefici"],
      academic: ["ha prodotto benefici riscontrabili"],
      executive: ["ha generato vantaggi misurabili"]
    },
    explanation: "Varia la formula standard 'ha portato vantaggi evidenti'."
  },
  {
    pattern: /(?<!\p{L})ha evidenziato nuove criticità(?!\p{L})/giu,
    category: 'nominalization',
    alternatives: {
      natural: ["ha fatto emergere nuove difficoltà", "ha messo in luce diverse difficoltà"],
      casual: ["ha tirato fuori nuove grane", "ha creato diverse difficoltà"],
      editorial: ["ha aperto nuove crepe", "ha portato a galla nuove difficoltà"],
      academic: ["ha reso evidenti ulteriori difficoltà"],
      executive: ["ha evidenziato nuove aree di attrito"]
    },
    explanation: "Sostituisce la nominalizzazione tecnica generica preservando il femminile plurale per participi come 'legate'."
  },
  {
    pattern: /(?<!\p{L})ha registrato progressi straordinari(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["ha fatto passi da gigante", "ha compiuto progressi rapidissimi"],
      casual: ["è andata avanti a razzo", "ha fatto enormi passi avanti"],
      editorial: ["ha compiuto un balzo notevole"],
      academic: ["ha conseguito avanzamenti significativi"],
      executive: ["ha accelerato fortemente"]
    },
    explanation: "Attenua la retorica iperbolica."
  },
  {
    pattern: /(?<!\p{L})ha cambiato profondamente il modo in cui(?!\p{L})/giu,
    category: 'opener',
    alternatives: {
      natural: ["ha trasformato a fondo il modo in cui", "ha cambiato alla radice come"],
      casual: ["ha stravolto il modo in cui", "ha cambiato del tutto come"],
      editorial: ["ha riscritto il modo in cui"],
      academic: ["ha modificato in profondità le modalità con cui"],
      executive: ["ha trasformato il modo in cui"]
    },
    explanation: "Evita la formula d'apertura più comune nei saggi AI italiani."
  },
  {
    pattern: /(?<!\p{L})in continua espansione(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["in rapida crescita", "sempre più estesa", "che cresce di mese in mese"],
      casual: ["che si allarga ogni giorno", "sempre più grande"],
      editorial: ["in costante allargamento"],
      academic: ["in progressiva espansione"],
      executive: ["in continua crescita"]
    },
    explanation: "Sostituisce l'aggettivazione automatica 'in continua espansione'."
  }
];

// ---------------------------------------------------------------------------
// 2. MASSIVE ENGLISH AI LEXICON & HUMAN ALTERNATIVES
// ---------------------------------------------------------------------------

export const ENGLISH_AI_LEXICON: LexiconEntry[] = [
  {
    pattern: /\bdelve(?:s|d|ing)?\b/gi,
    category: 'buzzword',
    alternatives: {
      natural: ["look into", "explore", "dig into", "examine"],
      casual: ["check out", "dive in", "look closer at"],
      editorial: ["probe", "investigate", "dissect"],
      academic: ["investigate", "analyze in detail"],
      executive: ["review", "assess"]
    },
    explanation: "The #1 classic sign of ChatGPT output."
  },
  {
    pattern: /\brich tapestry\b/gi,
    category: 'buzzword',
    alternatives: {
      natural: ["diverse mix", "broad range", "mosaic", "blend"],
      casual: ["colorful mix", "wild blend"],
      editorial: ["layered fabric", "vibrant cross-section"],
      academic: ["complex matrix", "multifaceted composition"],
      executive: ["broad spectrum"]
    },
    explanation: "Extremely overused generative AI metaphor."
  },
  {
    pattern: /(?<!\p{L})(?:this )?(?:serves|stands) as a testament to(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["proves", "is clear proof of", "is a strong sign of"],
      casual: ["is living proof of", "really proves"],
      editorial: ["stands as hard proof of", "is clear evidence of"],
      academic: ["furnishes empirical evidence of", "demonstrates"],
      executive: ["demonstrates", "is clear evidence of"]
    },
    explanation: "Replaces the full 'serves/stands as a testament to' unit with finite-verb equivalents."
  },
  {
    pattern: /(?<!\p{L})a testament to(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["proof of", "evidence of", "a clear sign of"],
      casual: ["living proof that", "shows how"],
      editorial: ["hard proof of", "concrete proof that"],
      academic: ["empirical corroboration of"],
      executive: ["clear evidence of"]
    },
    explanation: "Staged praise trope."
  },
  {
    pattern: /(?<!\p{L})plays a (?:pivotal|crucial|vital|key) role in(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["is central to", "matters deeply in", "has a major hand in", "is key to"],
      casual: ["is right at the heart of", "makes a big difference in"],
      editorial: ["is at the core of", "weighs heavily in"],
      academic: ["exerts a decisive influence on"],
      executive: ["is a primary driver in"]
    },
    explanation: "Replaces 'plays a ... role in' cleanly before prepositional/gerund complements."
  },
  {
    pattern: /(?<!\p{L})plays a (?:pivotal|crucial|vital|key) role(?!\s+in\b)(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["matters deeply", "is essential", "makes a real difference", "carries real weight"],
      casual: ["is huge", "is a big deal"],
      editorial: ["is the bedrock", "carries real weight"],
      academic: ["exerts a decisive influence"],
      executive: ["is a primary driver"]
    },
    explanation: "Mechanical importance booster."
  },
  {
    pattern: /\bstands as a (?:testament|beacon|symbol)\b/gi,
    category: 'buzzword',
    alternatives: {
      natural: ["is a clear example", "remains a strong proof", "embodies"],
      casual: ["is living proof", "really shows"],
      editorial: ["is a monument to", "anchors"],
      academic: ["exemplifies"],
      executive: ["demonstrates"]
    },
    explanation: "Hollow grandeur marker."
  },
  {
    pattern: /\bnavigate the complexities\b/gi,
    category: 'buzzword',
    alternatives: {
      natural: ["handle the challenges", "manage the complications", "work through the hurdles"],
      casual: ["figure out the mess", "work through the tough parts"],
      editorial: ["confront the friction", "tackle the obstacles"],
      academic: ["address the systemic challenges"],
      executive: ["manage the operational risks"]
    },
    explanation: "Cliche corporate navigation metaphor."
  },
  {
    pattern: /\bnavigating the complexities\b/gi,
    category: 'buzzword',
    alternatives: {
      natural: ["handling the challenges", "managing the complications", "working through the hurdles"],
      casual: ["figuring out the mess", "working through the tough parts"],
      editorial: ["confronting the friction", "tackling the obstacles"],
      academic: ["addressing the systemic challenges"],
      executive: ["managing the operational risks"]
    },
    explanation: "Cliche corporate navigation metaphor."
  },
  {
    pattern: /\bever-evolving (?:landscape|world|domain)\b/gi,
    category: 'opener',
    alternatives: {
      natural: ["fast-changing scene", "rapidly shifting sector", "modern market"],
      casual: ["fast-moving world", "today's crazy scene"],
      editorial: ["fast-shifting frontier", "moving target of"],
      academic: ["dynamic environment"],
      executive: ["competitive sector"]
    },
    explanation: "Tired throat-clearing intro."
  },
  {
    pattern: /(?<!\p{L})in conclusion(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: ["In short, ", "To wrap up, ", "All told, ", "Taken together, "],
      casual: ["All in all, ", "Long story short, ", "At the end of the day, "],
      editorial: ["The takeaway is clear: ", "At the end of the day, "],
      academic: ["In sum, ", "Taken together, "],
      executive: ["In summary, ", "Bottom line: "]
    },
    explanation: "Middle school essay transition marker; consumes trailing comma cleanly."
  },
  {
    pattern: /(?<!\p{L})furthermore(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["Beyond that, ", "Also, ", "At the same time, ", "On top of that, "],
      casual: ["Plus, ", "On top of that, "],
      editorial: ["What's more, ", "Better yet, "],
      academic: ["Additionally, ", "Alongside this, "],
      executive: ["In addition, ", "Beyond that, "]
    },
    explanation: "Overly formal AI linker; consumes trailing comma cleanly."
  },
  {
    pattern: /\bit is (?:important|crucial|essential) to remember that\b/gi,
    category: 'opener',
    alternatives: {
      natural: ["keep in mind that", "worth noting that", "remember that"],
      casual: ["don't forget that", "keep in mind that"],
      editorial: ["the reality is that", "one thing is certain:"],
      academic: ["one must take into account that"],
      executive: ["note that:"]
    },
    explanation: "Pontificating assertion opener."
  },
  {
    pattern: /\bit is worth noting that\b/gi,
    category: 'opener',
    alternatives: {
      natural: ["notably, ", "interestingly, ", "notice that"],
      casual: ["fun fact: ", "worth noting: "],
      editorial: ["what stands out is that", "the striking detail is:"],
      academic: ["it is relevant to observe that"],
      executive: ["notable metric:"]
    },
    explanation: "Mechanical observation formula."
  },
  {
    pattern: /\btransformative journey\b/gi,
    category: 'buzzword',
    alternatives: {
      natural: ["major shift", "sweeping change", "evolution"],
      casual: ["wild ride", "huge shift"],
      editorial: ["sea change", "radical pivot"],
      academic: ["structural transition"],
      executive: ["strategic transformation"]
    },
    explanation: "Melodramatic journey cliché."
  },
  {
    pattern: /\blaying the groundwork for\b/gi,
    category: 'closer',
    alternatives: {
      natural: ["setting up", "enabling", "paving the way for"],
      casual: ["setting the stage for", "opening doors to"],
      editorial: ["laying rails for", "priming"],
      academic: ["establishing the foundational parameters for"],
      executive: ["enabling"]
    },
    explanation: "Shallow participial tail rider."
  },
  {
    pattern: /\bseamlessly\b/gi,
    category: 'buzzword',
    alternatives: {
      natural: ["smoothly", "directly", "without friction"],
      casual: ["like a charm", "cleanly"],
      editorial: ["without missing a beat"],
      academic: ["with minimal friction"],
      executive: ["frictionless"]
    },
    explanation: "AI marketing buzzword overused for software descriptions."
  },
  {
    pattern: /(?<!\p{L})holistic approach(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["big-picture view", "comprehensive strategy", "end-to-end plan"],
      casual: ["all-around view", "full-circle plan"],
      editorial: ["panoramic view", "complete blueprint"],
      academic: ["systemic perspective"],
      executive: ["integrated strategy"]
    },
    explanation: "Corporate generic adjective."
  },

  // --- Modern English AI Prose Patterns & Inflection-Safe Verbs ---
  {
    pattern: /(?<!\p{L})(?:moreover|additionally|in addition)(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["On top of that, ", "Beyond that, ", "Alongside this, ", "Also, "],
      casual: ["Plus, ", "On top of that, ", "And also, "],
      editorial: ["What's more, ", "Add to that, "],
      academic: ["Alongside this, ", "In parallel, "],
      executive: ["Beyond that, ", "In parallel, "]
    },
    explanation: "Breaks repetitive additive AI paragraph transitions."
  },
  {
    pattern: /(?<!\p{L})(?:consequently|as a result|therefore)(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["So, ", "Because of that, ", "For that reason, ", "That is why "],
      casual: ["So ", "Because of that, ", "That's why "],
      editorial: ["Inevitably, ", "As a consequence, "],
      academic: ["Accordingly, ", "For that reason, "],
      executive: ["So, ", "Because of this, "]
    },
    explanation: "Replaces formal causal transitions with natural phrasing."
  },
  {
    pattern: /(?<!\p{L})(?:nonetheless|nevertheless)(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["Still, ", "Even so, ", "All the same, "],
      casual: ["Still, ", "Even then, "],
      editorial: ["Even so, ", "Yet "],
      academic: ["Even so, ", "All the same, "],
      executive: ["Still, ", "Even so, "]
    },
    explanation: "Softens stiff adversative linkers."
  },
  {
    pattern: /(?<!\p{L})at the same time(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["Meanwhile, ", "Alongside that, ", "At the same moment, "],
      casual: ["Meanwhile, ", "Then again, "],
      editorial: ["Meanwhile, ", "Simultaneously, "],
      academic: ["In parallel, ", "Meanwhile, "],
      executive: ["In parallel, ", "Meanwhile, "]
    },
    explanation: "Varies the symmetric 'at the same time' transition."
  },
  {
    pattern: /(?<!\p{L})on the other hand(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["By contrast, ", "Then again, ", "On the flip side, "],
      casual: ["On the flip side, ", "Then again, "],
      editorial: ["By contrast, ", "Conversely, "],
      academic: ["By contrast, ", "Conversely, "],
      executive: ["By contrast, ", "Conversely, "]
    },
    explanation: "Varies formulaic two-handed transitions."
  },
  {
    pattern: /(?<!\p{L})in this context(?:,\s*|\s+)(?!\p{L})/giu,
    category: 'transition',
    alternatives: {
      natural: ["Here, ", "In that setting, ", "Under those conditions, "],
      casual: ["Here, ", "In that setup, "],
      editorial: ["In that environment, ", "Here, "],
      academic: ["Within this setting, ", "Here, "],
      executive: ["In this setting, ", "Here, "]
    },
    explanation: "Replaces generic contextual framing."
  },
  {
    pattern: /(?<!\p{L})(?:over the long term|in the long run)(?!\p{L})/giu,
    category: 'closer',
    alternatives: {
      natural: ["over time", "down the road", "for the long haul", "in the years ahead"],
      casual: ["down the road", "in the end", "over time"],
      editorial: ["over the years ahead", "in the long haul"],
      academic: ["over extended horizons", "over time"],
      executive: ["over time", "over the medium term"]
    },
    explanation: "Varies formulaic long-term framing."
  },
  {
    pattern: /(?<!\p{L})in a competitive environment(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["in a crowded market", "under tough competition", "in a tight market"],
      casual: ["when everyone is competing", "in a crowded field"],
      editorial: ["in a fierce market"],
      academic: ["under competitive market pressure"],
      executive: ["in a competitive market"]
    },
    explanation: "Replaces generic corporate filler."
  },
  {
    pattern: /(?<!\p{L})a wide range of(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["many kinds of", "plenty of", "a broad mix of"],
      casual: ["all sorts of", "plenty of"],
      editorial: ["a broad spectrum of", "a whole range of"],
      academic: ["a diverse set of"],
      executive: ["a broad mix of"]
    },
    explanation: "Replaces overused quantifier phrase."
  },
  {
    pattern: /(?<!\p{L})measurable value(?!\p{L})/giu,
    category: 'nominalization',
    alternatives: {
      natural: ["real value", "clear results", "tangible payoff"],
      casual: ["real results", "actual payoff"],
      editorial: ["tangible returns", "real payoff"],
      academic: ["demonstrable value", "observable gains"],
      executive: ["tangible ROI", "clear results"]
    },
    explanation: "Replaces corporate AI nominalization."
  },
  {
    pattern: /(?<!\p{L})sustainable progress(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["lasting progress", "steady progress", "durable progress"],
      casual: ["steady progress", "real progress that sticks"],
      editorial: ["durable progress", "steady headway"],
      academic: ["durable progress"],
      executive: ["sustainable progress"]
    },
    explanation: "Replaces stock AI collocation while keeping singular agreement."
  },
  {
    pattern: /(?<!\p{L})lasting resilience(?!\p{L})/giu,
    category: 'buzzword',
    alternatives: {
      natural: ["real staying power", "long-term stability"],
      casual: ["staying power", "the ability to bounce back"],
      editorial: ["long-term staying power"],
      academic: ["long-term institutional stability"],
      executive: ["long-term resilience"]
    },
    explanation: "Replaces stock closing AI collocation."
  },
  // Inflection-safe AI-favorite verbs
  {
    pattern: /(?<!\p{L})utilize(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["use", "rely on", "apply"],
      casual: ["use", "lean on"],
      editorial: ["use", "draw on"],
      academic: ["employ", "use"],
      executive: ["use", "apply"]
    },
    explanation: "Replaces inflated 'utilize' (base form)."
  },
  {
    pattern: /(?<!\p{L})utilizes(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["uses", "relies on", "applies"],
      casual: ["uses", "leans on"],
      editorial: ["uses", "draws on"],
      academic: ["employs", "uses"],
      executive: ["uses", "applies"]
    },
    explanation: "Replaces inflated 'utilizes' (3sg)."
  },
  {
    pattern: /(?<!\p{L})utilized(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["used", "relied on", "applied"],
      casual: ["used", "leaned on"],
      editorial: ["used", "drew on"],
      academic: ["employed", "used"],
      executive: ["used", "applied"]
    },
    explanation: "Replaces inflated 'utilized' (past)."
  },
  {
    pattern: /(?<!\p{L})utilizing(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["using", "relying on", "applying"],
      casual: ["using", "leaning on"],
      editorial: ["using", "drawing on"],
      academic: ["employing", "using"],
      executive: ["using", "applying"]
    },
    explanation: "Replaces inflated 'utilizing' (-ing)."
  },
  {
    pattern: /(?<!\p{L})facilitate(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["support", "ease", "help run"],
      casual: ["make easier", "smooth out"],
      editorial: ["enable", "ease"],
      academic: ["support", "enable"],
      executive: ["enable", "support"]
    },
    explanation: "Replaces AI buzzword 'facilitate' (base form)."
  },
  {
    pattern: /(?<!\p{L})facilitates(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["supports", "eases", "helps run"],
      casual: ["makes easier", "smooths out"],
      editorial: ["enables", "eases"],
      academic: ["supports", "enables"],
      executive: ["enables", "supports"]
    },
    explanation: "Replaces AI buzzword 'facilitates' (3sg)."
  },
  {
    pattern: /(?<!\p{L})facilitated(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["supported", "eased", "helped"],
      casual: ["made easier", "smoothed out"],
      editorial: ["enabled", "eased"],
      academic: ["supported", "enabled"],
      executive: ["enabled", "supported"]
    },
    explanation: "Replaces AI buzzword 'facilitated' (past)."
  },
  {
    pattern: /(?<!\p{L})facilitating(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["supporting", "easing", "helping"],
      casual: ["making easier", "smoothing out"],
      editorial: ["enabling", "easing"],
      academic: ["supporting", "enabling"],
      executive: ["enabling", "supporting"]
    },
    explanation: "Replaces AI buzzword 'facilitating' (-ing)."
  },
  {
    pattern: /(?<!-)(?<!\p{L})leverage(?!\p{L})(?!-)/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["use", "tap into", "build on"],
      casual: ["use", "tap into"],
      editorial: ["draw on", "tap into"],
      academic: ["draw upon", "use"],
      executive: ["use", "capitalize on"]
    },
    explanation: "Replaces corporate AI verb 'leverage' (base form)."
  },
  {
    pattern: /(?<!-)(?<!\p{L})leverages(?!\p{L})(?!-)/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["uses", "taps into", "builds on"],
      casual: ["uses", "taps into"],
      editorial: ["draws on", "taps into"],
      academic: ["draws upon", "uses"],
      executive: ["uses", "capitalizes on"]
    },
    explanation: "Replaces 'leverages' (3sg)."
  },
  {
    pattern: /(?<!-)(?<!\p{L})leveraged(?!\p{L})(?!-)/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["used", "tapped into", "built on"],
      casual: ["used", "tapped into"],
      editorial: ["drew on", "tapped into"],
      academic: ["drew upon", "used"],
      executive: ["used", "capitalized on"]
    },
    explanation: "Replaces 'leveraged' (past)."
  },
  {
    pattern: /(?<!\p{L})leveraging(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["using", "tapping into", "building on"],
      casual: ["using", "tapping into"],
      editorial: ["drawing on", "tapping into"],
      academic: ["drawing upon", "using"],
      executive: ["using", "capitalizing on"]
    },
    explanation: "Replaces 'leveraging' (-ing)."
  },
  {
    pattern: /(?<!\p{L})foster(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["build", "encourage", "nurture"],
      casual: ["build", "spark"],
      editorial: ["cultivate", "encourage"],
      academic: ["cultivate", "promote"],
      executive: ["build", "drive"]
    },
    explanation: "Replaces AI favorite verb 'foster' (base form)."
  },
  {
    pattern: /(?<!\p{L})fosters(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["builds", "encourages", "nurtures"],
      casual: ["builds", "sparks"],
      editorial: ["cultivates", "encourages"],
      academic: ["cultivates", "promotes"],
      executive: ["builds", "drives"]
    },
    explanation: "Replaces 'fosters' (3sg)."
  },
  {
    pattern: /(?<!\p{L})fostered(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["built", "encouraged", "nurtured"],
      casual: ["built", "sparked"],
      editorial: ["cultivated", "encouraged"],
      academic: ["cultivated", "promoted"],
      executive: ["built", "drove"]
    },
    explanation: "Replaces 'fostered' (past)."
  },
  {
    pattern: /(?<!\p{L})fostering(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["building", "encouraging", "nurturing"],
      casual: ["building", "sparking"],
      editorial: ["cultivating", "encouraging"],
      academic: ["cultivating", "promoting"],
      executive: ["building", "driving"]
    },
    explanation: "Replaces 'fostering' (-ing)."
  },
  {
    pattern: /(?<!\p{L})mitigate(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["reduce", "limit", "cushion"],
      casual: ["cut down", "soften"],
      editorial: ["curb", "blunt"],
      academic: ["attenuate", "reduce"],
      executive: ["reduce", "limit"]
    },
    explanation: "Replaces AI verb 'mitigate' (base form)."
  },
  {
    pattern: /(?<!\p{L})mitigates(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["reduces", "limits", "cushions"],
      casual: ["cuts down", "softens"],
      editorial: ["curbs", "blunts"],
      academic: ["attenuates", "reduces"],
      executive: ["reduces", "limits"]
    },
    explanation: "Replaces 'mitigates' (3sg)."
  },
  {
    pattern: /(?<!\p{L})mitigating(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["reducing", "limiting", "cushioning"],
      casual: ["cutting down", "softening"],
      editorial: ["curbing", "blunting"],
      academic: ["attenuating", "reducing"],
      executive: ["reducing", "limiting"]
    },
    explanation: "Replaces 'mitigating' (-ing)."
  },
  {
    pattern: /(?<!\p{L})streamline(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["simplify", "speed up", "trim down"],
      casual: ["speed up", "clean up"],
      editorial: ["simplify", "strip down"],
      academic: ["simplify", "rationalize"],
      executive: ["simplify", "accelerate"]
    },
    explanation: "Replaces AI verb 'streamline' (base form)."
  },
  {
    pattern: /(?<!\p{L})streamlines(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["simplifies", "speeds up", "trims down"],
      casual: ["speeds up", "cleans up"],
      editorial: ["simplifies", "strips down"],
      academic: ["simplifies", "rationalizes"],
      executive: ["simplifies", "accelerates"]
    },
    explanation: "Replaces 'streamlines' (3sg)."
  },
  {
    pattern: /(?<!\p{L})streamlining(?!\p{L})/giu,
    category: 'inflated_verb',
    alternatives: {
      natural: ["simplifying", "speeding up", "trimming down"],
      casual: ["speeding up", "cleaning up"],
      editorial: ["simplifying", "stripping down"],
      academic: ["simplifying", "rationalizing"],
      executive: ["simplifying", "accelerating"]
    },
    explanation: "Replaces 'streamlining' (-ing)."
  }
];

// ---------------------------------------------------------------------------
// 3. COMBINED FLAT CLICHE ARRAY FOR ULTRA-FAST AUDITS
// ---------------------------------------------------------------------------

export const ALL_AUDIT_CLICHES: { phrase: string; lang: 'it' | 'en'; weight: number }[] = [
  // Italian items (ordered by high to low specificity)
  { phrase: "è fondamentale sottolineare che", lang: 'it', weight: 3 },
  { phrase: "è fondamentale sottolineare", lang: 'it', weight: 2 },
  { phrase: "è fondamentale ricordare che", lang: 'it', weight: 2 },
  { phrase: "è fondamentale", lang: 'it', weight: 1 },
  { phrase: "vale la pena notare che", lang: 'it', weight: 2 },
  { phrase: "vale la pena notare", lang: 'it', weight: 1 },
  { phrase: "svolge un ruolo cruciale", lang: 'it', weight: 3 },
  { phrase: "svolge un ruolo fondamentale", lang: 'it', weight: 3 },
  { phrase: "svolge un ruolo chiave", lang: 'it', weight: 2 },
  { phrase: "gioca un ruolo chiave", lang: 'it', weight: 2 },
  { phrase: "gioca un ruolo fondamentale", lang: 'it', weight: 2 },
  { phrase: "rappresenta una sfida costante", lang: 'it', weight: 3 },
  { phrase: "rappresenta una sfida", lang: 'it', weight: 2 },
  { phrase: "rappresenta un tassello", lang: 'it', weight: 3 },
  { phrase: "rappresenta un elemento", lang: 'it', weight: 2 },
  { phrase: "si configura come", lang: 'it', weight: 2 },
  { phrase: "si pone come obiettivo", lang: 'it', weight: 2 },
  { phrase: "un mosaico di", lang: 'it', weight: 3 },
  { phrase: "un testamento a", lang: 'it', weight: 3 },
  { phrase: "un testamento al", lang: 'it', weight: 3 },
  { phrase: "viaggio trasformativo", lang: 'it', weight: 3 },
  { phrase: "approccio olistico", lang: 'it', weight: 2 },
  { phrase: "tassello fondamentale", lang: 'it', weight: 2 },
  { phrase: "tassello essenziale", lang: 'it', weight: 2 },
  { phrase: "senza precedenti", lang: 'it', weight: 2 },
  { phrase: "navigare le complessità", lang: 'it', weight: 3 },
  { phrase: "panorama in continua evoluzione", lang: 'it', weight: 3 },
  { phrase: "alla luce di ciò", lang: 'it', weight: 2 },
  { phrase: "ponendo le basi per", lang: 'it', weight: 3 },
  { phrase: "apre la strada a", lang: 'it', weight: 2 },
  { phrase: "minimizzando il rischio", lang: 'it', weight: 2 },
  { phrase: "fondersi perfettamente", lang: 'it', weight: 3 },
  { phrase: "architettura snella", lang: 'it', weight: 3 },
  { phrase: "reattività istantanea", lang: 'it', weight: 3 },
  { phrase: "pulita e intuitiva", lang: 'it', weight: 3 },
  { phrase: "con un semplice clic", lang: 'it', weight: 3 },
  { phrase: "con un semplice click", lang: 'it', weight: 3 },
  { phrase: "permettendo di monitorare", lang: 'it', weight: 3 },
  { phrase: "consentendo di gestire", lang: 'it', weight: 3 },
  { phrase: "assicura uniformità", lang: 'it', weight: 3 },
  { phrase: "parametri cruciali senza distrazioni", lang: 'it', weight: 3 },
  { phrase: "nel regno di", lang: 'it', weight: 2 },
  { phrase: "far luce su", lang: 'it', weight: 2 },
  { phrase: "catalizzatore di cambiamento", lang: 'it', weight: 3 },
  { phrase: "in conclusione", lang: 'it', weight: 2 },
  { phrase: "inoltre", lang: 'it', weight: 1 },
  { phrase: "pertanto", lang: 'it', weight: 1 },

  // English items
  { phrase: "delve", lang: 'en', weight: 3 },
  { phrase: "delving into", lang: 'en', weight: 3 },
  { phrase: "rich tapestry", lang: 'en', weight: 3 },
  { phrase: "tapestry of", lang: 'en', weight: 2 },
  { phrase: "a testament to", lang: 'en', weight: 3 },
  { phrase: "stands as a testament", lang: 'en', weight: 3 },
  { phrase: "stands as a beacon", lang: 'en', weight: 3 },
  { phrase: "plays a pivotal role", lang: 'en', weight: 3 },
  { phrase: "plays a crucial role", lang: 'en', weight: 3 },
  { phrase: "plays a vital role", lang: 'en', weight: 3 },
  { phrase: "navigate the complexities", lang: 'en', weight: 3 },
  { phrase: "navigating the complexities", lang: 'en', weight: 3 },
  { phrase: "ever-evolving landscape", lang: 'en', weight: 3 },
  { phrase: "dynamic landscape", lang: 'en', weight: 2 },
  { phrase: "it is worth noting that", lang: 'en', weight: 2 },
  { phrase: "it is important to remember that", lang: 'en', weight: 2 },
  { phrase: "in conclusion", lang: 'en', weight: 2 },
  { phrase: "furthermore", lang: 'en', weight: 1 },
  { phrase: "moreover", lang: 'en', weight: 1 },
  { phrase: "transformative journey", lang: 'en', weight: 3 },
  { phrase: "laying the groundwork for", lang: 'en', weight: 3 },
  { phrase: "seamlessly integrated", lang: 'en', weight: 2 },
  { phrase: "seamlessly", lang: 'en', weight: 1 },
  { phrase: "holistic approach", lang: 'en', weight: 2 },
  { phrase: "game-changer", lang: 'en', weight: 2 },
  { phrase: "foster a culture of", lang: 'en', weight: 2 },
  { phrase: "in the realm of", lang: 'en', weight: 3 }
];

/**
 * Returns a human-friendly dictionary of contrastive before/after pairs
 * suitable for inclusion directly into an LLM prompt as few-shot rules.
 */
export function getPromptContrastiveExamples(isItalian: boolean): string {
  if (isItalian) {
    return `
DIZIONARIO CONTRASTIVO DI TRASFORMAZIONE (CLICHÉ DA BOT -> ALTERNATIVA UMANA):
- "rappresenta una sfida costante" -> "è una sfida continua" / "richiede attenzione costante"
- "rappresenta un elemento / si configura come" -> "è" / "si rivela"
- "svolge un ruolo cruciale / fondamentale" -> "fa la differenza" / "è determinante" / "pesa molto"
- "gioca un ruolo chiave" -> "conta parecchio" / "incide direttamente"
- "è fondamentale sottolineare che" -> "va detto che" / "è chiaro che" / "conta ricordare che"
- "vale la pena notare che" -> "salta all'occhio che" / "notiamo che"
- "nel mondo moderno di oggi / all'interno del panorama" -> "oggi" / "di questi tempi"
- "inoltre, l'implementazione di..." -> "introdurre..." / "poi, usare..." (MAI usare 'inoltre')
- "in conclusione, un'architettura..." -> "alla fine, una buona architettura..." (MAI usare 'in conclusione')
- "un mosaico di / un testamento a" -> "una serie di" / "una prova concreta di"
- "viaggio trasformativo" -> "cambiamento" / "cambio di passo"
- "approccio olistico" -> "visione d'insieme" / "metodo completo"
- "navigare le complessità" -> "gestire i problemi" / "risolvere i nodi pratici"
- "ponendo le basi per / minimizzando il rischio" -> "riduce il rischio" / "e crea le condizioni per" (NO gerundi di coda)
- "fondersi perfettamente nel flusso di lavoro" -> "integrarsi nel lavoro quotidiano" / "lavorare nel proprio ambiente"
- "architettura snella / reattività istantanea" -> "struttura leggera" / "risposta immediata" (evita "senza latenza", suona assoluto)
- "parametri cruciali senza distrazioni" -> "le metriche essenziali senza ingombrare lo schermo" (femminile: LE metriche)
- "interfaccia pulita e intuitiva" -> "I comandi sono subito a portata di mano" / "interfaccia essenziale"
- "con un semplice clic / rapide all'istante" -> "rapide" / "subito" / "con un solo comando" (elimina ridondanze come "rapide all'istante")
- "permettendo di monitorare / consentendo di gestire" -> ", così controlli" / "e permettono di organizzare"
- "assicura uniformità in ogni sessione" -> "mantiene allineato e coerente lo stato dell'applicazione"
`;
  }

  return `
CONTRASTIVE TRANSFORMATION DICTIONARY (AI BOT CLICHÉ -> NATURAL HUMAN ALTERNATIVE):
- "delve into" -> "examine" / "look into" / "dig into"
- "rich tapestry of" -> "diverse mix of" / "broad spectrum of"
- "stands as a testament to" -> "is clear proof of" / "proves that"
- "plays a pivotal / crucial / vital role" -> "is central to" / "drives" / "matters deeply"
- "navigate the complexities of" -> "manage the challenges of" / "work through"
- "ever-evolving landscape" -> "fast-changing scene" / "current environment"
- "it is important to remember that" -> "keep in mind that" / "remember that"
- "it is worth noting that" -> "notably," / "notice that"
- "furthermore / moreover" -> "also," / "beyond that," / (integrate smoothly without transitional filler)
- "in conclusion" -> "in short," / "ultimately," / "the bottom line is"
- "transformative journey" -> "major evolution" / "deep shift"
- "laying the groundwork for" -> "setting up" / "paving the way for"
`;
}

/**
 * Checks if a word or short phrase has a registered alternative in the lexicon database.
 * Returns the natural alternative if found, or null if the word has no AI cliché replacement.
 */
export function findLexiconAlternative(text: string, isItalian: boolean, mode: string = 'natural'): string | null {
  const clean = text.trim();
  if (!clean) return null;

  const entries = isItalian ? ITALIAN_AI_LEXICON : ENGLISH_AI_LEXICON;
  for (const entry of entries) {
    if (entry.pattern.test(clean)) {
      const candidates = (entry.alternatives as any)[mode] || entry.alternatives.natural;
      if (candidates && candidates.length > 0) {
        for (const cand of candidates) {
          const trimmed = cand.trim().replace(/[,;:]+$/, '');
          if (trimmed.length > 0) {
            return trimmed;
          }
        }
      }
    }
  }
  return null;
}

