/**
 * SKEW - Precision Offline NLP Humanizer Engine (`heuristic`)
 *
 * Why this is SKEW's default engine (see DOCUMENTATION.md §3 & §4):
 * Neural AI detectors (e.g. Copyleaks) detect the token probability distribution of LLMs.
 * Deterministic syntactic restructuring + anti-symmetry passes break AI patterns without
 * regenerating text from an LLM's softmax distribution, while preserving technical accuracy.
 */

import { detectHumanity } from './detector';

export type HumanizeMode = 'natural' | 'casual' | 'academic' | 'editorial' | 'executive';
export type AggressionLevel = 'light' | 'medium' | 'aggressive';

export interface LocalEngineOptions {
  mode?: HumanizeMode;
  aggression?: AggressionLevel;
  seed?: number;
}

// ---------------------------------------------------------------------------
// 1. REPLACEMENT RULE INTERFACE & HELPER
// ---------------------------------------------------------------------------

interface ReplacementRule {
  pattern: RegExp;
  replacements: {
    natural: string[];
    casual?: string[];
    academic?: string[];
    editorial?: string[];
    executive?: string[];
  };
}

import { ITALIAN_AI_LEXICON, ENGLISH_AI_LEXICON } from './lexicon';

// ---------------------------------------------------------------------------
// 2. ITALIAN RULES (Unicode-aware, handles accents & gender agreement)
// ---------------------------------------------------------------------------


const ITALIAN_RULES: ReplacementRule[] = [
  // --- Formulaic Openers & Assertions ---
  {
    pattern: /(?<!\p{L})[Èè] fondamentale sottolineare che(?!\p{L})/gu,
    replacements: {
      natural: ["va detto chiaramente che", "è evidente che", "conta ricordare che", "emerge con forza che"],
      casual: ["sia chiaro:", "il punto vero è che", "la realtà è che", "diciamolo:"],
      academic: ["risulta primario osservare che", "si evidenzia in primo luogo che", "è determinante rilevare che"],
      editorial: ["un dato è certo:", "i fatti parlano chiaro:", "la realtà parla da sé:"],
      executive: ["punto chiave:", "dato essenziale:", "è prioritario che"]
    }
  },
  {
    pattern: /(?<!\p{L})[Èè] (?:importante|cruciale|essenziale) ricordare che(?!\p{L})/gu,
    replacements: {
      natural: ["ricordiamo che", "non dimentichiamo che", "va tenuto presente che"],
      casual: ["teniamo a mente che", "ricordati che", "vale la pena ricordarsi che"],
      academic: ["conviene rammentare che", "è opportuno considerare che"],
      editorial: ["non va scordato che", "resta impresso che"],
      executive: ["teniamo a mente che", "nota operativa:"]
    }
  },
  {
    pattern: /(?<!\p{L})vale la pena notare che(?!\p{L})/gu,
    replacements: {
      natural: ["è interessante osservare come", "salta all'occhio che", "notiamo che"],
      casual: ["curioso come", "da notare che", "tra le altre cose,"],
      academic: ["merita attenta considerazione il fatto che", "è rilevante notare che"],
      editorial: ["colpisce come", "il dato interessante è che"],
      executive: ["da segnalare che", "aspetto rilevante:"]
    }
  },
  {
    pattern: /(?<!\p{L})non si può ignorare il fatto che(?!\p{L})/gu,
    replacements: {
      natural: ["è innegabile che", "resta evidente che", "non possiamo trascurare che"],
      casual: ["è palese che", "non ci piove che"],
      academic: ["non è trascurabile la circostanza che"],
      editorial: ["impossibile negarlo:", "la verità nuda e cruda è che"],
      executive: ["dato certo:", "chiaramente,"]
    }
  },
  {
    pattern: /(?<!\p{L})(?:[Èè] importante notare che|va evidenziato che)(?!\p{L})/gu,
    replacements: {
      natural: ["va detto che", "salta all'occhio che", "conviene osservare che"],
      casual: ["occhio però:", "c'è da dire che", "il punto è che"],
      academic: ["occorre rilevare che", "si osserva come"],
      editorial: ["il dato chiave è che", "colpisce il fatto che"],
      executive: ["nota chiave:", "da considerare che"]
    }
  },
  {
    pattern: /(?<!\p{L})nel panorama attuale(?!\p{L})/gu,
    replacements: {
      natural: ["oggi", "nello scenario odierno", "allo stato attuale"],
      casual: ["oggi come oggi", "adesso", "di questi tempi"],
      academic: ["nel contesto contemporaneo", "nella fase attuale"],
      editorial: ["oggi", "in questa fase"],
      executive: ["sul mercato attuale", "oggi"]
    }
  },
  {
    pattern: /(?<!\p{L})in definitiva,\s*/gu,
    replacements: {
      natural: ["alla fine, ", "in sostanza, ", "tirando le somme, "],
      casual: ["stringi stringi, ", "alla fin fine, "],
      academic: ["in ultima analisi, ", "complessivamente, "],
      editorial: ["al netto di tutto, ", "in pratica, "],
      executive: ["in sintesi, ", "in pratica, "]
    }
  },

  {
    pattern: /(?<!\p{L})In conclusione,\s*vale la pena (?:notare|ricordare|sottolineare) che\s+/giu,
    replacements: {
      natural: ["In sintesi, ", "Tirando le somme, ", "Alla fine dei conti, "],
      casual: ["In parole povere, ", "Tutto sommato, "],
      academic: ["In ultima analisi, ", "In sede di sintesi, "],
      editorial: ["In sostanza, ", "Il quadro finale è chiaro: "],
      executive: ["In sintesi, ", "In breve, "]
    }
  },
  // --- Formulaic Transitions ---
  {
    pattern: /(?<!\p{L})In conclusione(?:,\s*|\s+)(?!\p{L})/giu,
    replacements: {
      natural: ["In sintesi, ", "Tirando le somme, ", "Alla fine dei conti, ", "Arrivando al sodo, "],
      casual: ["In parole povere, ", "Stringi stringi, ", "Tutto sommato, "],
      academic: ["In ultima analisi, ", "In sede di sintesi, ", "Dall'analisi svolta emerge che "],
      editorial: ["Il quadro finale è netto: ", "La sintesi è una sola: ", "In sostanza, "],
      executive: ["In sintesi, ", "In breve, ", "In pratica, "]
    }
  },
  {
    pattern: /(?<!\p{L})Inoltre(?:,\s*|\s+)(?!\p{L})/giu,
    replacements: {
      natural: ["Accanto a questo, ", "Al contempo, ", "In più, ", "D'altro canto, "],
      casual: ["E poi, ", "Oltretutto, ", "Tra le altre cose, ", "In più, "],
      academic: ["Sotto un ulteriore profilo, ", "Si aggiunge a ciò la considerazione che ", "In secondo luogo, "],
      editorial: ["Non solo: ", "C'è dell'altro: ", "A ciò si unisce che "],
      executive: ["In parallelo, ", "In aggiunta, "]
    }
  },
  {
    pattern: /(?<!\p{L})Pertanto(?:,\s*|\s+)(?!\p{L})/giu,
    replacements: {
      natural: ["Di riflesso, ", "Ne consegue che ", "Per questa ragione, ", "Quindi, "],
      casual: ["Quindi, ", "Ecco perché ", "Di fatto, "],
      academic: ["Ne discende che ", "Si evince di conseguenza che "],
      editorial: ["Inevitabilmente, ", "Di fatto, "],
      executive: ["Quindi, ", "Per questo, "]
    }
  },

  // --- Abstract Nominalizations & Metaphors ---
  {
    pattern: /(?<!\p{L})svolge un ruolo (?:cruciale|fondamentale|chiave|centrale|primario)(?!\p{L})/gu,
    replacements: {
      natural: ["fa la vera differenza", "ha un peso determinante", "conta moltissimo", "è determinante"],
      casual: ["è davvero centrale", "conta parecchio", "è la chiave di volta"],
      academic: ["esplica una funzione determinante", "assume rilievo prioritario"],
      editorial: ["è il motore pulsante", "detta il ritmo", "pesa moltissimo"],
      executive: ["ha un impatto decisivo", "è un driver strategico"]
    }
  },
  {
    pattern: /(?<!\p{L})un mosaico di innovazione senza precedenti(?!\p{L})/gu,
    replacements: {
      natural: ["un fermento continuo di soluzioni nuove", "una serie tangibile di progressi concreti"],
      casual: ["un mix esplosivo di novità", "un'ondata continua di idee"],
      academic: ["un articolato sistema di soluzioni tecnologiche all'avanguardia"],
      editorial: ["un salto tecnologico reale", "una pioggia di cambiamenti radicali"],
      executive: ["un solido ecosistema di innovazione"]
    }
  },
  {
    pattern: /(?<!\p{L})un mosaico di(?!\p{L})/gu,
    replacements: {
      natural: ["un insieme ricco di", "una combinazione variegata di", "un ventaglio di"],
      casual: ["un bel mix di", "una varietà di"],
      academic: ["un quadro articolato di", "una pluralità di"],
      editorial: ["un intreccio vivace di"],
      executive: ["un portfolio articolato di"]
    }
  },
  {
    pattern: /(?<!\p{L})che testimonia il progresso umano(?!\p{L})/gu,
    replacements: {
      natural: ["a riprova del progresso compiuto", "che dimostra quanto stiamo avanzando"],
      casual: ["che mostra bene dove siamo arrivati", "segno chiaro che si va avanti"],
      academic: ["tangibile evidenza dello sviluppo tecnologico"],
      editorial: ["fotografia di un'evoluzione continua", "specchio della crescita umana"],
      executive: ["evidenza concreta dell'avanzamento tecnologico"]
    }
  },
  {
    pattern: /(?<!\p{L})un testamento (?:a|di|al)(?!\p{L})/gu,
    replacements: {
      natural: ["una prova lampante di", "una dimostrazione concreta di", "un chiaro segno di"],
      casual: ["la prova evidente di", "la dimostrazione che"],
      academic: ["una palese attestazione di", "una tangibile testimonianza di"],
      editorial: ["la firma inequivocabile di", "la conferma di"],
      executive: ["la dimostrazione diretta di"]
    }
  },
  {
    pattern: /(?<!\p{L})navigare le complessità di(?!\p{L})/gu,
    replacements: {
      natural: ["gestire i nodi di", "affrontare le sfide di", "muoversi tra i dettagli di"],
      casual: ["districarsi tra", "venire a capo di", "affrontare senza perdersi"],
      academic: ["governare la complessità intrinseca di", "analizzare i molteplici risvolti di"],
      editorial: ["scavare dentro", "fare i conti con"],
      executive: ["gestire i rischi di", "governare le complessità di"]
    }
  },
  {
    pattern: /(?<!\p{L})questo viaggio trasformativo(?!\p{L})/gu,
    replacements: {
      natural: ["questo profondo cambiamento", "questa evoluzione in corso", "questa fase di transizione"],
      casual: ["questo salto in avanti", "questo cambio di passo"],
      academic: ["questo processo di mutamento strutturale"],
      editorial: ["questa svolta epocale", "questa corsa al cambiamento"],
      executive: ["questo piano di trasformazione", "questo cambio strategico"]
    }
  },
  {
    pattern: /(?<!\p{L})viaggio trasformativo(?!\p{L})/gu,
    replacements: {
      natural: ["percorso di cambiamento", "fase di profonda evoluzione", "trasformazione in atto"],
      casual: ["salto in avanti", "cambio di passo"],
      academic: ["processo di mutamento strutturale"],
      editorial: ["svolta epocale"],
      executive: ["piano di trasformazione"]
    }
  },
  {
    pattern: /(?<!\p{L})con un approccio olistico e armonioso(?!\p{L})/giu,
    replacements: {
      natural: ["con una visione d'insieme equilibrata", "con un metodo integrato e concreto", "con un approccio pratico e bilanciato"],
      casual: ["con uno sguardo a 360 gradi", "con un approccio sensato ed equilibrato"],
      academic: ["attraverso un paradigma sistemico e ponderato"],
      editorial: ["con una prospettiva lucida ed equilibrata"],
      executive: ["con una strategia integrata ed efficiente"]
    }
  },
  {
    pattern: /(?<!\p{L})approccio olistico e armonioso(?!\p{L})/giu,
    replacements: {
      natural: ["visione d'insieme equilibrata", "metodo integrato e concreto"],
      casual: ["sguardo a 360 gradi", "approccio sensato ed equilibrato"],
      academic: ["paradigma sistemico e ponderato"],
      editorial: ["prospettiva lucida ed equilibrata"],
      executive: ["strategia integrata ed efficiente"]
    }
  },
  {
    pattern: /(?<!\p{L})approccio olistico(?!\p{L})/giu,
    replacements: {
      natural: ["metodo integrato", "approccio globale", "quadro d'insieme"],
      casual: ["sguardo complessivo", "metodo a tutto tondo"],
      academic: ["impianto sistemico"],
      editorial: ["quadro d'insieme"],
      executive: ["approccio integrato"]
    }
  },
  {
    pattern: /(?<!\p{L})armonioso(?!\p{L})/giu,
    replacements: {
      natural: ["equilibrato", "coerente", "ben bilanciato"],
      casual: ["fluido", "ben fatto"],
      academic: ["organico", "ben calibrato"],
      editorial: ["lucido"],
      executive: ["allineato"]
    }
  },
  {
    pattern: /(?<!\p{L})(?:nel|all'interno del) panorama in continua evoluzione della(?!\p{L})/giu,
    replacements: {
      natural: ["nello scenario attuale della", "nella rapida evoluzione della", "sul fronte della"],
      casual: ["nel mondo dinamico della", "nel settore in continuo movimento della"],
      academic: ["nel contesto della progressiva evoluzione della"],
      editorial: ["nella corsa sfrenata della", "nel vivo della"],
      executive: ["nel contesto competitivo della", "nel mercato attuale della"]
    }
  },
  {
    pattern: /(?<!\p{L})panorama in continua evoluzione(?!\p{L})/gu,
    replacements: {
      natural: ["scenario in rapido cambiamento", "settore dinamico", "mondo attuale"],
      casual: ["settore che corre veloce", "mondo di oggi"],
      academic: ["quadro in costante mutamento"],
      editorial: ["scacchiere in continuo movimento"],
      executive: ["mercato in rapida evoluzione"]
    }
  },
  {
    pattern: /(?<!\p{L})tassello fondamentale(?!\p{L})/gu,
    replacements: {
      natural: ["elemento cardine", "punto essenziale", "componente centrale"],
      casual: ["passo decisivo", "pezzo irrinunciabile"],
      academic: ["snodo primario"],
      editorial: ["pilastro portante"],
      executive: ["driver chiave"]
    }
  },
  {
    pattern: /(?<!\p{L})nel regno di(?!\p{L})/gu,
    replacements: {
      natural: ["nell'ambito di", "nel settore di", "sul terreno di"],
      casual: ["nel mondo di", "quando si parla di"],
      academic: ["nella sfera di"],
      editorial: ["sul fronte di"],
      executive: ["nel comparto di"]
    }
  },
  {
    pattern: /(?<!\p{L})catalizzatore di(?!\p{L})/gu,
    replacements: {
      natural: ["motore di", "propulsore di", "spinta verso"],
      casual: ["leva per", "scintilla di"],
      academic: ["fattore trainante di"],
      editorial: ["miccia per"],
      executive: ["acceleratore di"]
    }
  },

  // --- Technical & Architectural AI Patterns ---
  {
    pattern: /(?<!\p{L})affronta costantemente il problema della(?!\p{L})/giu,
    replacements: {
      natural: ["deve fare i conti ogni giorno con la", "si scontra continuamente con la", "gestisce quotidianamente la"],
      casual: ["deve vedersela continuamente con la", "lotta ogni giorno con la"],
      academic: ["si confronta sistematicamente con la"],
      editorial: ["è in costante lotta contro la", "fa i conti ogni giorno con la"],
      executive: ["affronta la gestione della"]
    }
  },
  {
    pattern: /(?<!\p{L})quando un'applicazione cresce di scala(?!\p{L})/giu,
    replacements: {
      natural: ["quando un'applicazione cresce", "man mano che il software si espande", "quando il sistema scala"],
      casual: ["quando il progetto si ingrandisce", "quando l'app comincia a crescere sul serio"],
      academic: ["all'aumentare della scala applicativa"],
      editorial: ["quando i volumi crescono", "con la crescita dell'applicazione"],
      executive: ["in fase di scalabilità applicativa"]
    }
  },
  {
    pattern: /(?<!\p{L})la manutenibilità del codice diventa cruciale per il successo a lungo termine del team di sviluppo(?!\p{L})/giu,
    replacements: {
      natural: ["mantenere il codice pulito e comprensibile è vitale per la tenuta nel tempo del team di sviluppo", "la manutenibilità del codice diventa irrinunciabile per la crescita del team"],
      casual: ["mantenere il codice in ordine è ciò che salva la vita agli sviluppatori sul lungo periodo"],
      academic: ["la manutenibilità della base di codice assume un rilievo strategico per la continuità operativa del team"],
      editorial: ["la manutenibilità del codice diventa una questione di sopravvivenza per il team di sviluppo"],
      executive: ["la manutenibilità del codice è un asset critico per la sostenibilità del team"]
    }
  },
  {
    pattern: /(?<!\p{L})diventa cruciale per il successo a lungo termine del(?!\p{L})/giu,
    replacements: {
      natural: ["è vitale per la tenuta nel tempo del", "diventa determinante per il futuro del", "è decisivo per la crescita del"],
      casual: ["salva il futuro del", "fa tutta la differenza per il"],
      academic: ["costituisce un fattore determinante per la sostenibilità di lungo periodo del"],
      editorial: ["è lo spartiacque per il futuro del"],
      executive: ["è un driver fondamentale per il successo del"]
    }
  },
  {
    pattern: /(?<!\p{L})[Èè] fondamentale adottare un approccio modulare(?!\p{L})/giu,
    replacements: {
      natural: ["puntare su un'architettura modulare fa la differenza", "adottare una struttura a moduli indipendenti è la chiave", "la modularità è decisiva"],
      casual: ["lavorare a moduli separati è la vera mossa vincente", "la chiave è dividere tutto in moduli"],
      academic: ["l'adozione di un paradigma architetturale modulare risulta imprescindibile"],
      editorial: ["la modularità è l'unica vera salvezza", "puntare su moduli ben definiti cambia tutto"],
      executive: ["l'approccio modulare è una priorità strategica"]
    }
  },
  {
    pattern: /(?<!\p{L})poiché la separazione delle responsabilità permette di ridurre il debito tecnico in modo significativo(?!\p{L})/giu,
    replacements: {
      natural: ["dividere bene le responsabilità permette infatti di tagliare il debito tecnico drasticamente", "separare i compiti consente di abbattere il debito tecnico in maniera tangibile"],
      casual: ["separando bene le responsabilità si evita di accumulare debito tecnico"],
      academic: ["giacché la separazione delle responsabilità attenua sensibilmente l'accumulo di debito tecnico"],
      editorial: ["perché separare le responsabilità è il modo più efficace per abbattere il debito tecnico"],
      executive: ["in quanto il disaccoppiamento dei componenti riduce drasticamente il debito tecnico"]
    }
  },
  {
    pattern: /(?<!\p{L})in modo significativo(?!\p{L})/giu,
    replacements: {
      natural: ["drasticamente", "nettamente", "in maniera sensibile", "notevolmente"],
      casual: ["alla grande", "sul serio"],
      academic: ["in misura consistente", "in termini tangibili"],
      editorial: ["in modo vistoso"],
      executive: ["in misura sostanziale"]
    }
  },
  {
    pattern: /(?<!\p{L})l'implementazione di test automatizzati garantisce un flusso di lavoro efficiente, minimizzando la probabilità di regressioni in produzione(?!\p{L})/giu,
    replacements: {
      natural: ["introdurre test automatizzati rende il flusso di lavoro molto più fluido, riducendo al minimo il rischio di regressioni in produzione", "l'uso di test automatizzati mantiene il flusso di sviluppo snello ed evita brutte sorprese durante il rilascio"],
      casual: ["con test automatizzati seri il lavoro scorre che è un piacere e non rischi di rompere le cose in produzione"],
      academic: ["l'integrazione di pipeline di testing automatizzato assicura efficienza nei rilasci e mitiga le regressioni in ambiente di produzione"],
      editorial: ["affiancare test automatizzati solleva il team da ore di debug e blocca le regressioni prima che arrivino in produzione"],
      executive: ["l'adozione di test automatizzati ottimizza la pipeline di delivery, abbattendo il rischio operativo in produzione"]
    }
  },
  {
    pattern: /(?<!\p{L})l'implementazione di test automatizzati garantisce un flusso di lavoro efficiente(?!\p{L})/giu,
    replacements: {
      natural: ["introdurre test automatizzati rende il flusso di lavoro molto più snello", "l'uso di test automatici garantisce processi agili e sicuri"],
      casual: ["con test automatici ben fatti il lavoro scorre veloce"],
      academic: ["l'impiego di test automatizzati consolida l'efficienza dei cicli di sviluppo"],
      editorial: ["i test automatizzati tengono il flusso di lavoro rapido e pulito"],
      executive: ["l'automazione dei test ottimizza l'efficienza della delivery"]
    }
  },
  {
    pattern: /(?<!\p{L})minimizzando la probabilità di regressioni in produzione(?!\p{L})/giu,
    replacements: {
      natural: ["riducendo al minimo il rischio di errori in produzione", "ed evita brutte sorprese durante i rilasci in produzione"],
      casual: ["evitando di spaccare tutto in produzione"],
      academic: ["mitigando sensibilmente l'insorgenza di anomalie in produzione"],
      editorial: ["blindando il codice prima del deploy"],
      executive: ["riducendo al minimo i disservizi in ambiente operativo"]
    }
  },
  {
    pattern: /(?<!\p{L})un'architettura ben strutturata non solo ottimizza le prestazioni del sistema, ma facilita anche la collaborazione tra sviluppatori(?!\p{L})/giu,
    replacements: {
      natural: ["un'architettura ben congegnata non si limita a spingere le prestazioni del sistema: agevola concretamente la collaborazione tra sviluppatori", "una struttura solida non serve solo a migliorare le prestazioni, ma rende molto più fluido il lavoro di squadra"],
      casual: ["un'architettura fatta bene non velocizza solo il software: rende la vita facilissima a tutti gli sviluppatori del team"],
      academic: ["un impianto architetturale coerente non ottimizza meramente le performance computazionali, bensì favorisce la sinergia collaborativa tra ingegneri del software"],
      editorial: ["un'architettura solida fa molto più che migliorare le prestazioni: crea armonia nel lavoro di squadra"],
      executive: ["un'architettura solida genera efficienza sistemica e velocizza la collaborazione tra team"]
    }
  },
  {
    pattern: /(?<!\p{L})ponendo le basi per un'evoluzione sostenibile del progetto(?!\p{L})/giu,
    replacements: {
      natural: ["permettendo al progetto di evolvere nel tempo senza intoppi", "creando le condizioni ideali perché il software cresca in modo sano e scalabile"],
      casual: ["lasciando crescere il progetto senza che diventi una trappola complicata"],
      academic: ["garantendo le condizioni necessarie per la scalabilità evolutiva del software nel lungo termine"],
      editorial: ["spianando la strada a una crescita sana che dura nel tempo"],
      executive: ["assicurando la scalabilità sostenibile della roadmap tecnologica"]
    }
  }
];

// ---------------------------------------------------------------------------
// 3. ENGLISH RULES
// ---------------------------------------------------------------------------

const ENGLISH_RULES: ReplacementRule[] = [
  // --- Formulaic Openers & Assertions ---
  {
    pattern: /(?<!\p{L})In today's ever-evolving digital landscape,\s*/giu,
    replacements: {
      natural: ["In today's fast-moving world, ", "Across the tech space right now, ", "In modern practice, "],
      casual: ["Right now, things move fast: ", "In tech today, ", "These days, "],
      academic: ["Within the contemporary technological paradigm, ", "In the current technological context, "],
      editorial: ["The digital world moves at breakneck speed. ", "Tech shifts by the day: "],
      executive: ["In today's market, ", "Across current digital operations, "]
    }
  },
  {
    pattern: /(?<!\p{L})ever-evolving(?: digital)? landscape(?!\p{L})/giu,
    replacements: {
      natural: ["rapidly shifting market", "fast-changing scene", "current technology sector"],
      casual: ["fast-moving space", "tech world today"],
      academic: ["dynamically evolving ecosystem"],
      editorial: ["shifting ground", "moving battlefield"],
      executive: ["rapidly changing market"]
    }
  },
  {
    pattern: /(?<!\p{L})(?:it is|it's) (?:important|crucial|essential) to remember that\s*/giu,
    replacements: {
      natural: ["we should keep in mind that ", "notably, ", "it is clear that "],
      casual: ["keep in mind: ", "the reality is, ", "don't forget that "],
      academic: ["it is pertinent to observe that ", "one must emphasize that "],
      editorial: ["here's the key: ", "one fact stands out: "],
      executive: ["note that ", "key takeaway: "]
    }
  },
  {
    pattern: /(?<!\p{L})(?:it is|it's) worth noting that\s*/giu,
    replacements: {
      natural: ["notably, ", "interestingly, ", "it is telling that "],
      casual: ["worth noting: ", "check this out: ", "truth is, "],
      academic: ["merits examination that ", "it is significant that "],
      editorial: ["strikingly, ", "the telltale sign is that "],
      executive: ["notably, ", "specifically, "]
    }
  },

  {
    pattern: /(?<!\p{L})In conclusione,\s*vale la pena (?:notare|ricordare|sottolineare) che\s+/giu,
    replacements: {
      natural: ["In sintesi, ", "Tirando le somme, ", "Alla fine dei conti, "],
      casual: ["In parole povere, ", "Tutto sommato, "],
      academic: ["In ultima analisi, ", "In sede di sintesi, "],
      editorial: ["In sostanza, ", "Il quadro finale è chiaro: "],
      executive: ["In sintesi, ", "In breve, "]
    }
  },
  // --- Formulaic Transitions ---
  {
    pattern: /(?<!\p{L})Furthermore,\s*/giu,
    replacements: {
      natural: ["At the same time, ", "Alongside this, ", "What is more, ", "Beyond that, "],
      casual: ["Plus, ", "On top of that, ", "And there's another thing: "],
      academic: ["In addition to this, ", "Correlatively, ", "Substantively, "],
      editorial: ["What's more: ", "The story doesn't end there: "],
      executive: ["Additionally, ", "Equally important, "]
    }
  },
  {
    pattern: /(?<!\p{L})Moreover,\s*/giu,
    replacements: {
      natural: ["Equally important, ", "By the same token, ", "Adding to this, "],
      casual: ["Also, ", "Even better, ", "And let's be honest, "],
      academic: ["Furthermore, on closer inspection, ", "In tandem with this, "],
      editorial: ["Add to that: ", "Crucially: "],
      executive: ["Moreover, ", "In parallel, "]
    }
  },
  {
    pattern: /(?<!\p{L})In conclusion,\s*(?:it is|it's) worth noting that\s+/giu,
    replacements: {
      natural: ["In short, ", "To wrap up, ", "All told, ", "When the dust settles, "],
      casual: ["Long story short, ", "At the end of the day, ", "All in all, "],
      academic: ["In sum, ", "Taken together, "],
      editorial: ["At the end of the day, ", "The takeaway is clear: "],
      executive: ["In summary, ", "In short, "]
    }
  },
  {
    pattern: /(?<!\p{L})In conclusion(?:,\s*|\s+)(?!\p{L})/giu,
    replacements: {
      natural: ["To pull these threads together, ", "All in all, ", "When the dust settles, ", "In short, "],
      casual: ["Long story short, ", "At the end of the day, ", "All in all, "],
      academic: ["To synthesize these insights, ", "In sum, "],
      editorial: ["At the end of the day, ", "The takeaway is clear: "],
      executive: ["In summary, ", "In short, "]
    }
  },
  {
    pattern: /(?<!\p{L})Ultimately(?:,\s*|\s+)(?!\p{L})/giu,
    replacements: {
      natural: ["In the end, ", "When all is said and done, ", "At its core, "],
      casual: ["At the end of the day, ", "Plain and simple, "],
      academic: ["In the final analysis, "],
      editorial: ["At the end of the day, ", "In truth, "],
      executive: ["In the end, ", "Ultimately, "]
    }
  },

  // --- Abstract Nominalizations & Metaphors ---
  {
    pattern: /(?<!\p{L})delve(?:s)? into the (?:complexities|intricacies|depths) of(?!\p{L})/giu,
    replacements: {
      natural: ["examine the nuances of", "explore the moving parts of", "dig into"],
      casual: ["unpack", "break down", "look under the hood of"],
      academic: ["rigorously analyze the mechanics of", "investigate the underlying factors of"],
      editorial: ["expose the real gears of", "dissect"],
      executive: ["evaluate the core drivers of", "assess"]
    }
  },
  {
    pattern: /(?<!\p{L})delving into(?!\p{L})/giu,
    replacements: {
      natural: ["exploring", "looking into", "digging into", "examining"],
      casual: ["unpacking", "breaking down", "looking into"],
      academic: ["investigating", "scrutinizing"],
      editorial: ["dissecting", "probing"],
      executive: ["evaluating", "reviewing"]
    }
  },
  {
    pattern: /(?<!\p{L})delve into(?!\p{L})/giu,
    replacements: {
      natural: ["explore", "examine", "look closely at", "investigate"],
      casual: ["dig into", "look into", "break down"],
      academic: ["investigate", "interrogate", "scrutinize"],
      editorial: ["dissect", "zero in on"],
      executive: ["analyze", "assess"]
    }
  },
  {
    pattern: /(?<!\p{L})plays a (?:pivotal|crucial|vital) role in (?:shaping|driving|fostering)(?!\p{L})/giu,
    replacements: {
      natural: ["is central to shaping", "drives much of", "steers"],
      casual: ["makes a huge difference in", "is right at the heart of"],
      academic: ["acts as a primary catalyst in determining"],
      editorial: ["pulls the heavy levers in", "fuels the engine of"],
      executive: ["directly impacts", "is a core driver of"]
    }
  },
  {
    pattern: /(?<!\p{L})plays a (?:pivotal|crucial|vital) role(?!\p{L})/giu,
    replacements: {
      natural: ["is essential", "matters deeply", "makes a big difference"],
      casual: ["is a huge deal", "carries real weight"],
      academic: ["exerts a decisive influence"],
      editorial: ["steers the ship", "pulls the strings"],
      executive: ["is mission-critical"]
    }
  },
  {
    pattern: /(?<!\p{L})a rich tapestry of(?!\p{L})/giu,
    replacements: {
      natural: ["a wide range of", "a nuanced blend of", "a diverse set of"],
      casual: ["a vibrant mix of", "a whole spread of"],
      academic: ["a heterogeneous array of", "a multifaceted matrix of"],
      editorial: ["a sprawling kaleidoscope of"],
      executive: ["a broad portfolio of", "a diversified set of"]
    }
  },
  {
    pattern: /(?<!\p{L})rich tapestry(?!\p{L})/giu,
    replacements: {
      natural: ["diverse mix", "broad variety", "wide array"],
      casual: ["healthy mix", "colorful spread"],
      academic: ["complex matrix"],
      editorial: ["vivid panorama"],
      executive: ["broad portfolio"]
    }
  },
  {
    pattern: /(?<!\p{L})this (?:serves|stands) as a testament to(?!\p{L})/giu,
    replacements: {
      natural: ["this proves clearly", "this shows beyond doubt", "this stands as living proof of"],
      casual: ["this proves", "this shows real proof of"],
      academic: ["this furnishes empirical demonstration of", "this provides concrete evidence of"],
      editorial: ["this rings out as proof of", "this underscores"],
      executive: ["this demonstrates", "this proves"]
    }
  },
  {
    pattern: /(?<!\p{L})(?:serves|stands) as a testament to(?!\p{L})/giu,
    replacements: {
      natural: ["proves", "is clear proof of", "shows directly"],
      casual: ["proves", "shows real proof of"],
      academic: ["furnishes concrete evidence of", "demonstrates"],
      editorial: ["stands as hard proof of", "underscores"],
      executive: ["demonstrates", "proves"]
    }
  },
  {
    pattern: /(?<!\p{L})a testament to(?!\p{L})/giu,
    replacements: {
      natural: ["clear proof of", "living evidence of", "a direct reflection of"],
      casual: ["proof positive that", "showing just how much"],
      academic: ["an empirical demonstration of", "concrete evidence of"],
      editorial: ["a ringing endorsement of", "exhibit A of"],
      executive: ["concrete proof of"]
    }
  },
  {
    pattern: /(?<!\p{L})navigate the complexities of(?!\p{L})/giu,
    replacements: {
      natural: ["manage the challenges of", "deal with the hurdles in", "work through"],
      casual: ["tackle the hard parts of", "find our way through"],
      academic: ["address the operational friction within"],
      editorial: ["wrestle with", "brave the stormy waters of"],
      executive: ["mitigate risks across", "navigate"]
    }
  },
  {
    pattern: /(?<!\p{L})transformative journey(?!\p{L})/giu,
    replacements: {
      natural: ["deep shift", "ongoing transition", "major evolution"],
      casual: ["game-changing period", "massive turnaround"],
      academic: ["paradigm shift", "structural transformation"],
      editorial: ["seismic shift", "revolution in progress"],
      executive: ["strategic transformation", "operational transition"]
    }
  },
  {
    pattern: /(?<!\p{L})with a holistic and harmonious approach(?!\p{L})/giu,
    replacements: {
      natural: ["with a balanced, realistic mindset", "with a grounded plan"],
      casual: ["with common sense and balance"],
      academic: ["employing an integrated, coherent methodology"],
      editorial: ["with a clear-eyed strategy"],
      executive: ["with an aligned, pragmatic framework"]
    }
  },
  {
    pattern: /(?<!\p{L})holistic approach(?!\p{L})/gu,
    replacements: {
      natural: ["comprehensive plan", "balanced view", "complete picture"],
      casual: ["big-picture look", "well-rounded method"],
      academic: ["systemic paradigm"],
      editorial: ["panoramic view"],
      executive: ["integrated strategy"]
    }
  },
  {
    pattern: /(?<!\p{L})beacon of hope(?!\p{L})/gu,
    replacements: {
      natural: ["promising sign", "clear point of reference"],
      casual: ["bright spot", "welcome relief"],
      academic: ["focal benchmark"],
      editorial: ["bright beacon"],
      executive: ["key benchmark"]
    }
  }
];

// ---------------------------------------------------------------------------
// 4. LANGUAGE DETECTION, PRNG, NORMALIZATION & DOCUMENT BLOCK PARSING
// ---------------------------------------------------------------------------

function normalizeTypography(text: string): string {
  return (text || '')
    .replace(/\r\n/g, '\n')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
}

function detectLanguage(text: string): 'it' | 'en' {
  const itIndicators = /(?<!\p{L})(?:di|che|il|lo|la|per|un|una|in|con|non|ed|ad|del|della|dei|delle|nel|nella|sono|questo|questa|nostro|nostra|anche|come|molto|tutto|stato|più|dobbiamo|svolge|fondamentale|ruolo|perché|quindi|infatti|tuttavia)(?!\p{L})/giu;
  const enIndicators = /(?<!\p{L})(?:the|and|to|of|in|that|is|are|for|with|as|at|this|from|by|they|have|will|which|their|play|role|crucial|testament|tapestry|however|because|therefore|while)(?!\p{L})/giu;

  const itMatches = (text.match(itIndicators) || []).length;
  const enMatches = (text.match(enIndicators) || []).length;

  return itMatches >= enMatches ? 'it' : 'en';
}

export class SimplePRNG {
  private state: number;
  constructor(seed: number = 42) {
    this.state = Math.abs(Math.floor(seed)) % 2147483647;
    if (this.state <= 0) this.state += 2147483646;
  }
  next(): number {
    this.state = (this.state * 16807) % 2147483647;
    return (this.state - 1) / 2147483646;
  }
  pick<T>(arr: T[]): T {
    if (!arr || arr.length === 0) return '' as any;
    const idx = Math.floor(this.next() * arr.length);
    return arr[idx];
  }
}

export interface DocumentContext {
  globalWordCounts: Map<string, number>;
  lastSynonymChoice: Map<string, string>;
  usedRuleChoices: Map<string, Set<string>>;
  recentStarters: string[];
  shortCount: number;
  mediumCount: number;
  longCount: number;
  lastAsideParaIdx: number;
}

function createDocumentContext(): DocumentContext {
  return {
    globalWordCounts: new Map<string, number>(),
    lastSynonymChoice: new Map<string, string>(),
    usedRuleChoices: new Map<string, Set<string>>(),
    recentStarters: [],
    shortCount: 0,
    mediumCount: 0,
    longCount: 0,
    lastAsideParaIdx: -10,
  };
}

function pickFresh(
  ctx: DocumentContext | undefined,
  key: string,
  candidates: string[],
  prng: SimplePRNG
): string {
  if (!candidates || candidates.length === 0) return '';
  if (!ctx || candidates.length === 1) return prng.pick(candidates);

  let used = ctx.usedRuleChoices.get(key);
  if (!used) {
    used = new Set<string>();
    ctx.usedRuleChoices.set(key, used);
  }

  let available = candidates.filter(c => !used!.has(c));
  if (available.length === 0) {
    const last = ctx.lastSynonymChoice.get(`rule:${key}`);
    used.clear();
    available = candidates.filter(c => c !== last);
    if (available.length === 0) available = candidates;
  }

  const chosen = prng.pick(available);
  used.add(chosen);
  ctx.lastSynonymChoice.set(`rule:${key}`, chosen);
  return chosen;
}

type DocumentBlock =
  | { type: 'verbatim'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: Array<{ prefix: string; body: string }> };

function parseDocumentBlocks(text: string): DocumentBlock[] {
  const lines = text.split('\n');
  const blocks: DocumentBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip blank lines
    if (!line.trim()) {
      i++;
      continue;
    }

    // Fenced code blocks (```...```)
    if (/^\s*```/.test(line)) {
      const codeLines = [line];
      i++;
      while (i < lines.length) {
        codeLines.push(lines[i]);
        if (/^\s*```/.test(lines[i])) {
          i++;
          break;
        }
        i++;
      }
      blocks.push({ type: 'verbatim', text: codeLines.join('\n') });
      continue;
    }

    // Markdown headings
    if (/^\s*#{1,6}\s+/.test(line)) {
      blocks.push({ type: 'verbatim', text: line });
      i++;
      continue;
    }

    // Bullet or numbered lists
    const listMatch = line.match(/^(\s*(?:[-*•]|\d+[.)])\s+)(.+)$/);
    if (listMatch) {
      const items: Array<{ prefix: string; body: string }> = [];
      while (i < lines.length) {
        const lm = lines[i].match(/^(\s*(?:[-*•]|\d+[.)])\s+)(.+)$/);
        if (!lm) break;
        items.push({ prefix: lm[1], body: lm[2].trim() });
        i++;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    // Regular prose paragraph (accumulates until blank line, heading, code fence, or list)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      if (!cur.trim() || /^\s*```/.test(cur) || /^\s*#{1,6}\s+/.test(cur) || /^\s*(?:[-*•]|\d+[.)])\s+/.test(cur)) {
        break;
      }
      paraLines.push(cur.trim());
      i++;
    }
    const joined = paraLines.join(' ').trim();
    if (joined) {
      blocks.push({ type: 'paragraph', text: joined });
    }
  }

  // If document has multiple blocks, preserve standalone short title lines (<= 6 words, no terminal [.!?])
  if (blocks.length > 1) {
    return blocks.map(b => {
      if (b.type === 'paragraph') {
        const words = b.text.split(/\s+/).filter(Boolean);
        if (words.length <= 6 && !/[.!?]$/.test(b.text) && /^[A-ZÀÈÉÌÒÙ0-9]/.test(b.text)) {
          return { type: 'verbatim', text: b.text };
        }
      }
      return b;
    });
  }

  return blocks;
}

// ---------------------------------------------------------------------------
// 5. SENTENCE SPLITTING, CADENCE & BURSTINESS ENGINE
// ---------------------------------------------------------------------------

function splitIntoSentences(text: string): string[] {
  const clean = normalizeTypography(text).trim();
  if (!clean) return [];

  // Protect common abbreviations and decimal numbers
  const protectedText = clean
    .replace(/\b(e\.g\.|i\.e\.|etc\.|dott\.|dott\.ssa|prof\.|ing\.|avv\.|sig\.|sig\.ra|vs\.|vol\.|p\.es\.|n\.d\.r\.)/gi, (match) => {
      return match.replace(/\./g, '__DOT__');
    })
    .replace(/(\d+)\.(\d+)/g, '$1__DOT__$2');

  const rawParts = protectedText.split(/([.!?]+(?:\s+|\n+|$))/);
  const sentences: string[] = [];

  for (let i = 0; i < rawParts.length; i += 2) {
    const body = rawParts[i];
    const punct = rawParts[i + 1] || '';
    if (body.trim()) {
      const restored = (body + punct).replace(/__DOT__/g, '.').trim();
      sentences.push(restored);
    }
  }

  return sentences;
}

const EN_SUBJECT_STARTERS = new Set([
  'the', 'a', 'an', 'this', 'that', 'these', 'those', 'it', 'they', 'we', 'he', 'she', 'i', 'you',
  'there', 'here', 'many', 'most', 'some', 'any', 'each', 'every', 'all', 'no', 'none', 'several',
  'few', 'both', 'other', 'another', 'such', 'modern', 'new', 'old', 'good', 'bad', 'strong', 'weak',
  'clear', 'practical', 'companies', 'organizations', 'teams', 'leaders', 'users', 'systems', 'models',
  'people', 'workers', 'employees', 'customers', 'clients', 'governments', 'cities', 'tools', 'data'
]);

const EN_BARE_VERBS = new Set([
  'ensure', 'ensures', 'reduce', 'reduces', 'increase', 'increases', 'improve', 'improves',
  'create', 'creates', 'deliver', 'delivers', 'respond', 'responds', 'protect', 'protects',
  'make', 'makes', 'help', 'helps', 'drive', 'drives', 'build', 'builds', 'maintain', 'maintains',
  'generate', 'generates', 'provide', 'provides', 'support', 'supports', 'slow', 'slows',
  'enable', 'enables', 'allow', 'allows', 'require', 'requires', 'gain', 'gains', 'keep', 'keeps',
  'save', 'saves', 'cut', 'cuts', 'avoid', 'avoids', 'boost', 'boosts', 'lower', 'lowers'
]);

function canSafelySplitClause(p1: string, p2: string, conj: string, lang: 'it' | 'en'): boolean {
  const w1 = p1.split(/\s+/).filter(Boolean);
  const w2 = p2.split(/\s+/).filter(Boolean);
  if (w1.length < 5 || w2.length < 5) return false;

  // Reject unbalanced parentheses or quotes in p1
  const openParens = (p1.match(/\(/g) || []).length;
  const closeParens = (p1.match(/\)/g) || []).length;
  if (openParens !== closeParens) return false;
  if (((p1.match(/"/g) || []).length % 2) !== 0) return false;

  // Reject dangling prepositions, relative pronouns, or bare modifiers at start of p2
  const badP2Start = lang === 'it'
    ? /^(?:di|del|dello|della|dei|degli|delle|a|al|allo|alla|ai|agli|alle|da|dal|dallo|dalla|in|nel|nello|nella|su|sul|sulla|per|con|tra|fra|che|cui|quale|quali|quello|quella|quelli|quelle|anche|solo|soltanto|ancora|persino|senza|verso)\b/iu
    : /^(?:of|to|for|with|in|on|at|by|from|which|who|whom|whose|that|where|also|about|only|even|just|still|without|toward|towards)\b/i;
  if (badP2Start.test(p2)) return false;

  // Semicolon splits are safe once basic checks pass
  if (!conj) return true;

  // Protect correlative constructions ("non solo ... ma", "not only ... but")
  const p1Lower = p1.toLowerCase();
  if (lang === 'it') {
    if (/(?<!\p{L})(?:non\s+solo|non\s+soltanto|non\s+riguarda|sia\s+\p{L}+)(?!\p{L})/u.test(p1Lower) && /^(?:ma|però|e)$/.test(conj)) {
      return false;
    }
  } else {
    if (/\b(?:not\s+only|neither|either|both)\b/.test(p1Lower) && /^(?:but|and|yet|nor|or)$/.test(conj)) {
      return false;
    }
  }

  // Oxford / list comma guard: if conj is "e"/"and", reject if p1 has a comma with a short trailing list item (<= 5 words)
  if ((conj === 'e' || conj === 'and') && p1.includes(',')) {
    const afterLastComma = p1.slice(p1.lastIndexOf(',') + 1).trim();
    const tailWords = afterLastComma.split(/\s+/).filter(Boolean).length;
    if (tailWords <= 5) return false;
  }

  // Reject p1 that is a short prepositional intro phrase without a finite clause
  const introPrep = lang === 'it'
    ? /^(?:senza|per|con|dopo|prima|durante|attraverso|tramite)\b/iu
    : /^(?:without|with|for|after|before|during|through|by)\b/i;
  if (introPrep.test(p1) && w1.length < 10) {
    return false;
  }

  // In English ", and ..." splits, require p2 to start with a clear subject and not a bare coordinated verb
  if (lang === 'en' && conj === 'and') {
    const firstWord = (w2[0] || '').toLowerCase().replace(/[^a-z]/g, '');
    if (EN_BARE_VERBS.has(firstWord)) return false;
    if (!EN_SUBJECT_STARTERS.has(firstWord) && !/^[A-Z]/.test(w2[0] || '')) {
      return false;
    }
  }

  return true;
}

function getSplitConnectorPrefix(
  conj: string,
  lang: 'it' | 'en',
  mode: HumanizeMode,
  prng: SimplePRNG,
  ctx?: DocumentContext
): string {
  if (!conj) return '';

  if (lang === 'it') {
    if (conj === 'ma' || conj === 'però' || conj === 'tuttavia') {
      return pickFresh(ctx, 'split_contrast_it', ['Ma ', 'Però ', 'Eppure, '], prng);
    }
    if (conj === 'mentre') {
      return pickFresh(ctx, 'split_mentre_it', ['Intanto, ', 'Al contrario, ', 'Invece, '], prng);
    }
    if (conj === 'perché' || conj === 'poiché' || conj === 'dato che' || conj === 'infatti') {
      return pickFresh(ctx, 'split_cause_it', ['Infatti, ', 'Del resto, '], prng);
    }
    if (conj === 'e') {
      return (mode === 'casual' || mode === 'editorial') && prng.next() > 0.55 ? 'E ' : '';
    }
    return '';
  } else {
    if (conj === 'but' || conj === 'yet') {
      return pickFresh(ctx, 'split_contrast_en', ['But ', 'Yet ', 'Still, '], prng);
    }
    if (conj === 'while' || conj === 'whereas') {
      return pickFresh(ctx, 'split_while_en', ['Meanwhile, ', 'By contrast, '], prng);
    }
    if (conj === 'because' || conj === 'since') {
      return pickFresh(ctx, 'split_cause_en', ['After all, ', 'In fact, '], prng);
    }
    if (conj === 'and') {
      return (mode === 'casual' || mode === 'editorial') && prng.next() > 0.55 ? 'And ' : '';
    }
    return '';
  }
}

/**
 * Cadence sculpting:
 * - Preserves intentional long sentences when needed for rhythmic contrast
 * - Safely splits compound sentences only when both halves form valid independent clauses
 * - Merges consecutive uniform short sentences to create true length variance
 */
function sculptCadenceAndBurstiness(
  sentences: string[],
  lang: 'it' | 'en',
  mode: HumanizeMode,
  aggression: AggressionLevel,
  prng: SimplePRNG,
  ctx?: DocumentContext,
  paraIdx: number = 0
): string[] {
  const splitPass: string[] = [];
  const splitThreshold = aggression === 'aggressive' ? 15 : 17;
  const splitRegex = lang === 'it'
    ? /,\s+(e|ma|però|tuttavia|mentre|infatti|perché|poiché|dato che)\s+|;\s+/giu
    : /,\s+(and|but|yet|while|whereas|because|since)\s+|;\s+/gi;

  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    const words = s.split(/\s+/).filter(Boolean);

    // Deliberately keep some long (>= 24 words) sentences intact to maintain real burstiness contrast
    const shouldPreserveLong =
      words.length >= 24 &&
      ctx &&
      ctx.longCount < Math.max(1, Math.floor(ctx.shortCount * 0.6)) &&
      prng.next() > 0.35;

    let splitSuccess = false;
    if (!shouldPreserveLong && words.length >= splitThreshold && (aggression === 'aggressive' || prng.next() > 0.2)) {
      const matches = Array.from(s.matchAll(splitRegex));
      let bestMatch: { index: number; len: number; conj: string; p1: string; p2: string; score: number } | null = null;

      for (const m of matches) {
        if (m.index === undefined) continue;
        const conj = (m[1] || '').toLowerCase();
        const p1 = s.substring(0, m.index).trim();
        const p2 = s.substring(m.index + m[0].length).trim();
        if (!canSafelySplitClause(p1, p2, conj, lang)) continue;

        const w1 = p1.split(/\s+/).length;
        const w2 = p2.split(/\s+/).length;
        // Prefer splits that yield a crisp shorter clause (6-13 words) without tiny stubs
        const balancePenalty = Math.abs(w1 - w2) * 0.2;
        const punchyBonus = (w1 >= 6 && w1 <= 13) || (w2 >= 6 && w2 <= 13) ? 4 : 0;
        const score = punchyBonus - balancePenalty;
        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { index: m.index, len: m[0].length, conj, p1, p2, score };
        }
      }

      if (bestMatch) {
        const prefix = getSplitConnectorPrefix(bestMatch.conj, lang, mode, prng, ctx);
        let p2Clean = bestMatch.p2;
        if (prefix) {
          p2Clean = /^[A-Z]{2,}\b/.test(p2Clean)
            ? p2Clean
            : p2Clean.charAt(0).toLowerCase() + p2Clean.slice(1);
        } else {
          p2Clean = p2Clean.charAt(0).toUpperCase() + p2Clean.slice(1);
        }
        splitPass.push(`${bestMatch.p1.replace(/[.,;:]+$/, '')}.`);
        splitPass.push(`${prefix}${p2Clean}`);
        splitSuccess = true;
      }
    }

    if (!splitSuccess) {
      splitPass.push(s);
    }
  }

  // Merge pass: merge at most 1 adjacent short/medium pair per paragraph to create a contrasting longer period
  let merged: string[] = splitPass;
  if (splitPass.length >= 2 && aggression !== 'light') {
    merged = [];
    let mergesInPara = 0;
    let i = 0;
    const transitionStartRe = lang === 'it'
      ? /^(?:Inoltre|Tuttavia|Però|Quindi|Così|Ma|Eppure|Infatti|In |Allo |Al |Per questo|D'altro)/i
      : /^(?:However|Still|Yet|So|Also|Meanwhile|Therefore|In short|By contrast|Even so|On top)/i;

    while (i < splitPass.length) {
      const curr = splitPass[i];
      const next = splitPass[i + 1];
      if (next && mergesInPara < 1) {
        const w1 = curr.split(/\s+/).filter(Boolean).length;
        const w2 = next.split(/\s+/).filter(Boolean).length;
        const needLong = ctx ? ctx.longCount <= ctx.shortCount : true;
        if (
          w1 >= 5 && w1 <= 14 &&
          w2 >= 5 && w2 <= 14 &&
          w1 + w2 <= 28 &&
          !curr.endsWith('?') && !curr.endsWith('!') &&
          !next.endsWith('?') && !next.endsWith('!') &&
          (needLong || prng.next() > 0.4)
        ) {
          const clean1 = curr.replace(/[.]+$/, '').trim();
          const isAcronym = /^[A-Z]{2,}\b/.test(next);
          const lower2 = isAcronym ? next : next.charAt(0).toLowerCase() + next.slice(1);
          const useSemicolon = transitionStartRe.test(next) || prng.next() > 0.45;
          const joiner = useSemicolon ? '; ' : (lang === 'it' ? ', e ' : ', and ');
          merged.push(`${clean1}${joiner}${lower2}`);
          mergesInPara++;
          i += 2;
          continue;
        }
      }
      merged.push(curr);
      i++;
    }
  }

  // Update document length distribution stats
  if (ctx) {
    for (const s of merged) {
      const wc = s.split(/\s+/).filter(Boolean).length;
      if (wc <= 13) ctx.shortCount++;
      else if (wc <= 22) ctx.mediumCount++;
      else ctx.longCount++;
    }
  }

  if (aggression === 'light') {
    return merged;
  }

  // Subtle rhythm polish: infrequent parenthetical aside (max 1 per 3 paragraphs) & semicolon-to-colon variation
  const asymPass = merged.map((sent) => {
    let s = sent;
    const sWordCount = s.split(/\s+/).filter(Boolean).length;

    const canAddAside = ctx
      ? (paraIdx - ctx.lastAsideParaIdx >= 3)
      : prng.next() > 0.78;

    if (canAddAside && sWordCount >= 18 && prng.next() > 0.55) {
      const aside = lang === 'en'
        ? pickFresh(ctx, 'aside_en', [' (in practice)', ' (at least on paper)', ' (more often than not)'], prng)
        : pickFresh(ctx, 'aside_it', [' (in pratica)', ' (almeno sulla carta)', ' (a ben vedere)'], prng);
      const clauseComma = lang === 'en'
        ? /,\s+(?=(?:which|while|though|even|yet|because|when|since)\b)/i
        : /,\s+(?=(?:che|mentre|anche|quando|sebbene|perché)\b)/i;
      if (clauseComma.test(s) && !s.includes('(')) {
        s = s.replace(clauseComma, `${aside}, `);
        if (ctx) ctx.lastAsideParaIdx = paraIdx;
      }
    }

    if (s.includes('; ') && prng.next() > 0.55) {
      s = s.replace(/;\s+([a-zàèéìòù])/iu, (_, ch) =>
        prng.next() > 0.5 ? `: ${ch}` : `. ${ch.toUpperCase()}`
      );
    }

    return s;
  });

  return asymPass;
}

// ---------------------------------------------------------------------------
// 5.5 SYNTACTIC AI DECONSTRUCTOR & LEXICAL DIVERSIFICATION
// ---------------------------------------------------------------------------

const IT_RESULTATIVE_GERUNDS: Record<string, string> = {
  causando: 'causa',
  rendendo: 'rende',
  aumentando: 'aumenta',
  riducendo: 'riduce',
  creando: 'crea',
  generando: 'genera',
  portando: 'porta',
  favorendo: 'favorisce',
  garantendo: 'garantisce',
  assicurando: 'assicura',
  impedendo: 'impedisce',
  offrendo: 'offre',
  migliorando: 'migliora',
  facilitando: 'facilita',
  rallentando: 'rallenta',
  accelerando: 'accelera',
  producendo: 'produce',
  rafforzando: 'rafforza',
  esponendo: 'espone',
};

const EN_RESULTATIVE_PARTICIPLES: Record<string, string> = {
  causing: 'causes',
  making: 'makes',
  creating: 'creates',
  reducing: 'reduces',
  increasing: 'increases',
  leading: 'leads',
  resulting: 'results',
  ensuring: 'ensures',
  offering: 'offers',
  providing: 'provides',
  driving: 'drives',
  improving: 'improves',
  lowering: 'lowers',
  raising: 'raises',
  preventing: 'prevents',
  highlighting: 'highlights',
  underscoring: 'underscores',
  demonstrating: 'demonstrates',
  showing: 'shows',
  slowing: 'slows',
  accelerating: 'accelerates',
  exposing: 'exposes',
};

const IT_COORDINATED_GERUND_3SG: Record<string, string> = {
  garantendo: 'garantisce',
  assicurando: 'assicura',
  favorendo: 'favorisce',
  riducendo: 'riduce',
  migliorando: 'migliora',
  aumentando: 'aumenta',
  evitando: 'evita',
  creando: 'crea',
};

const IT_COORDINATED_GERUND_3PL: Record<string, string> = {
  garantendo: 'garantiscono',
  assicurando: 'assicurano',
  favorendo: 'favoriscono',
  riducendo: 'riducono',
  migliorando: 'migliorano',
  aumentando: 'aumentano',
  evitando: 'evitano',
  creando: 'creano',
};

const EN_GERUND_TO_BARE_INF: Record<string, string> = {
  ensuring: 'ensure',
  reducing: 'reduce',
  improving: 'improve',
  creating: 'create',
  driving: 'drive',
  providing: 'provide',
  increasing: 'increase',
  lowering: 'lower',
  building: 'build',
  maintaining: 'maintain',
  avoiding: 'avoid',
};

export function rewriteSyntacticPatterns(
  text: string,
  lang: 'it' | 'en',
  mode: HumanizeMode,
  prng: SimplePRNG,
  ctx?: DocumentContext,
  aggression: AggressionLevel = 'medium'
): string {
  let out = normalizeTypography(text);

  if (lang === 'it') {
    // Unwrap impersonal "non si tratta solo di X, ma anche di Y" at sentence/clause starts
    out = out.replace(
      /(^|[.!?]\s+|;\s+)(?:Tuttavia,\s*)?non\s+si\s+tratta\s+solo\s+di\s+([^,.;]+?),\s*ma\s+(?:anche\s+)?di\s+([^.;]+)\./giu,
      (_, lead, x, y) => {
        const cleanX = x.trim();
        const cleanY = y.trim();
        const choice = pickFresh(ctx, 'not_only_it', [
          `Oltre a ${cleanX}, serve anche ${cleanY}.`,
          `Non basta ${cleanX}: conta anche ${cleanY}.`
        ], prng);
        return `${lead}${choice}`;
      }
    );

    // Unwrap subject-bearing "non riguarda solo/soltanto X, ma anche <verb> Y" without stranding subject
    out = out.replace(
      /(?<!\p{L})non\s+riguarda\s+(?:solo|soltanto)\s+([^,.;]+?),\s*ma\s+(?:anche\s+)?(coinvolge|include|tocca|riguarda)\b/giu,
      (_, x, verb) => `va ben oltre ${x.trim()} e ${verb.toLowerCase()}`
    );

    // Unwrap ", permettendo a(i/lle/...) <target> di <rest>" with correct singular/plural agreement
    const PREP_TO_ART: Record<string, { art: string; plural: boolean }> = {
      al: { art: 'il ', plural: false },
      allo: { art: 'lo ', plural: false },
      alla: { art: 'la ', plural: false },
      "all'": { art: "l'", plural: false },
      ai: { art: 'i ', plural: true },
      agli: { art: 'gli ', plural: true },
      alle: { art: 'le ', plural: true },
    };
    out = out.replace(
      /,\s*(permettendo|consentendo|favorendo|garantendo|assicurando)\s+(alle|agli|alla|allo|all'|ai|al|a)?\s*([^,.;]{2,45}?)\s+di\s+([^.;!?]+)/giu,
      (full, gerund, prep, target, rest) => {
        const prepLower = (prep || '').toLowerCase();
        const meta = PREP_TO_ART[prepLower];
        const cleanTarget = target.trim();
        let cleanRest = rest.trim();

        if (!meta) {
          // Bare "a" or missing prep: keep safe dative phrasing
          cleanRest = cleanRest.replace(
            /\s+e\s+(garantendo|assicurando|favorendo|riducendo|migliorando|aumentando|evitando|creando)\b/giu,
            (__: string, g: string) => ` e ${IT_COORDINATED_GERUND_3SG[g.toLowerCase()] || g}`
          );
          return ` e permette a ${cleanTarget} di ${cleanRest}`;
        }

        const verb3 = meta.plural ? 'possono' : 'può';
        const gerMap = meta.plural ? IT_COORDINATED_GERUND_3PL : IT_COORDINATED_GERUND_3SG;
        cleanRest = cleanRest.replace(
          /\s+e\s+(garantendo|assicurando|favorendo|riducendo|migliorando|aumentando|evitando|creando)\b/giu,
          (__: string, g: string) => ` e ${gerMap[g.toLowerCase()] || g}`
        );
        const allowVerb = gerund.toLowerCase() === 'favorendo' ? 'aiuta' : 'permette';
        return pickFresh(ctx, `unwrap_ger_it_${meta.plural ? 'pl' : 'sg'}`, [
          `: così ${meta.art}${cleanTarget} ${verb3} ${cleanRest}`,
          ` e ${allowVerb} ${prepLower} ${cleanTarget} di ${cleanRest}`
        ], prng);
      }
    );

    // Unwrap ", permettendo di <verb>" without leaving dangling "e <gerund>"
    out = out.replace(
      /,\s*(?:permettendo|consentendo)\s+di\s+([^,.;]+?)(?=\s*(?:\.|,|;|$))/giu,
      (_, rest) => {
        const cleanedRest = rest.trim().replace(
          /\s+e\s+(garantendo|assicurando|favorendo|riducendo|migliorando)\b/giu,
          (__: string, g: string) => ` e ${IT_COORDINATED_GERUND_3SG[g.toLowerCase()] || g}`
        );
        return pickFresh(ctx, 'unwrap_di_it', [` per ${cleanedRest}`, ` e aiuta a ${cleanedRest}`], prng);
      }
    );

    // Replace "Dal punto di vista <adj>,"
    out = out.replace(
      /(?<!\p{L})[Dd]al punto di vista (tecnologico|economico|operativo|pratico|sociale|strategico|ambientale|industriale),/gu,
      (full, adj) => {
        const isCap = full.charAt(0) === 'D';
        const chosen = pickFresh(ctx, 'pdv_it', [
          `sul piano ${adj.toLowerCase()},`,
          `sul fronte ${adj.toLowerCase()},`,
          `guardando al lato ${adj.toLowerCase()},`
        ], prng);
        return isCap ? chosen.charAt(0).toUpperCase() + chosen.slice(1) : chosen;
      }
    );

    // Deconstruct trailing resultative gerunds (", causando ...", ", rendendo ...", ", aumentando ...") in medium/aggressive
    if (aggression !== 'light') {
      out = out.replace(
        /,\s+(evitando)\s+(che|di)\s+([^.;!?]{6,})/giu,
        (_, _ev, prep, rest) => pickFresh(ctx, 'evitando_it', [
          ` per evitare ${prep.toLowerCase()} ${rest.trim()}`,
          `, così da evitare ${prep.toLowerCase()} ${rest.trim()}`
        ], prng)
      );

      out = out.replace(
        /([^.;!?]{45,}?),\s+(causando|rendendo|aumentando|riducendo|creando|generando|portando|favorendo|garantendo|assicurando|impedendo|offrendo|migliorando|facilitando|rallentando|accelerando|producendo|rafforzando|esponendo)\s+([^.;!?]{10,})/giu,
        (full, lead, ger, rest) => {
          if (/\b(?:sta|stanno|va|vanno|viene|vengono)\s*$/i.test(lead)) return full;
          const v3 = IT_RESULTATIVE_GERUNDS[ger.toLowerCase()];
          if (!v3) return full;
          const leadWords = lead.trim().split(/\s+/).length;
          if (leadWords >= 14) {
            return pickFresh(ctx, 'gerund_tail_it', [
              `${lead}. Questo ${v3} ${rest.trim()}`,
              `${lead}: ciò ${v3} ${rest.trim()}`,
              `${lead}, e questo ${v3} ${rest.trim()}`
            ], prng);
          }
          return `${lead}, cosa che ${v3} ${rest.trim()}`;
        }
      );
    }

    // Replace robotic closing formulas
    out = out.replace(
      /(?:In conclusione|Alla fine),\s*(?:è\s+(?:essenziale|fondamentale|cruciale|indispensabile)\s+adottare\s+un\s+approccio\s+equilibrato\s+e\s+lungimirante\s+per|bisogna\s+adottare\s+un\s+approccio\s+[^,.;]+?\s+per)\s+([^.;]+)\./giu,
      (_, goal) => pickFresh(ctx, 'close_it', [
        `Serve quindi una linea pratica per ${goal.trim()}.`,
        `Per ${goal.trim()} serve una strategia concreta, non formule generiche.`
      ], prng)
    );

    // Replace sentence-initial mechanical transitions WITHOUT dropping contrastive meaning
    if (mode !== 'academic') {
      out = out.replace(
        /(^|[.!?]\s+)Tuttavia,\s+(\p{L})/gu,
        (_, lead, ch) => {
          const rep = pickFresh(ctx, 'tuttavia_it', ['Però ', 'Eppure, ', "D'altro canto, ", 'In realtà, '], prng);
          return `${lead}${rep}${rep.endsWith(', ') ? ch.toLowerCase() : ch.toLowerCase()}`;
        }
      );
      out = out.replace(
        /(^|[.!?]\s+)Inoltre,\s+(\p{L})/gu,
        (_, lead, ch) => {
          const rep = pickFresh(ctx, 'inoltre_it', ['In più, ', 'Accanto a questo, ', 'In parallelo, ', ''], prng);
          return rep ? `${lead}${rep}${ch.toLowerCase()}` : `${lead}${ch.toUpperCase()}`;
        }
      );
      out = out.replace(
        /(^|[.!?]\s+)Pertanto,\s+(\p{L})/gu,
        (_, lead, ch) => {
          const rep = pickFresh(ctx, 'pertanto_it', ['Per questo, ', 'Quindi, ', 'Così, ', 'Di riflesso, '], prng);
          return `${lead}${rep}${ch.toLowerCase()}`;
        }
      );
    }

    // Compress wordy Italian filler (Unicode-aware)
    out = out
      .replace(/(?<!\p{L})al fine di(?!\p{L})/giu, 'per')
      .replace(/(?<!\p{L})a causa del fatto che(?!\p{L})/giu, 'dato che')
      .replace(/(?<!\p{L})è in grado di(?!\p{L})/giu, 'può')
      .replace(/(?<!\p{L})sono in grado di(?!\p{L})/giu, 'possono');

    // Invert occasional "X perché Y." -> "Dato che Y, X."
    if (prng.next() > 0.5) {
      let inverted = false;
      out = out.replace(
        /(^|[.!?]\s+)([A-ZÀÈÉÌÒÙ][^.;!?]{10,65}?)\s+perché\s+([^.;!?]{8,65})\./gu,
        (full, lead, effect, cause) => {
          if (inverted) return full;
          if (/\b(?:solo|proprio|semplicemente|non|soprattutto|anche)$/i.test(effect.trim())) {
            return full;
          }
          inverted = true;
          const eff = effect.trim().charAt(0).toLowerCase() + effect.trim().slice(1);
          const cau = cause.trim();
          return `${lead}Dato che ${cau}, ${eff}.`;
        }
      );
    }
  } else {
    // English: unwrap "it is not only about X, but also about Y"
    out = out.replace(
      /(?:(?:However|Still),\s*)?(?:it\s+is|it's)\s+not\s+only\s+(?:about\s+)?([^,.;]+?),\s*but\s+(?:also\s+)?(?:about\s+)?([^.;]+)\./giu,
      (_, x, y) => pickFresh(ctx, 'not_only_en', [
        `We need both ${x.trim()} and ${y.trim()}.`,
        `${x.trim().charAt(0).toUpperCase() + x.trim().slice(1)} alone isn't enough; ${y.trim()} matters too.`
      ], prng)
    );

    // Unwrap ", allowing/enabling <target> to <verb...>" cleanly (converting coordinated -ing verbs to bare inf)
    out = out.replace(
      /,\s*(?:allowing|enabling)\s+([^,.;]{2,45}?)\s+to\s+([^.;!?]+)/giu,
      (_, target, rest) => {
        const cleanRest = rest.trim().replace(
          /\s+and\s+(ensuring|reducing|improving|creating|driving|providing|increasing|lowering|building|maintaining|avoiding)\b/gi,
          (__: string, g: string) => ` and ${EN_GERUND_TO_BARE_INF[g.toLowerCase()] || g}`
        );
        return pickFresh(ctx, 'unwrap_allow_en', [
          `, so ${target.trim()} can ${cleanRest}`,
          `; that lets ${target.trim()} ${cleanRest}`
        ], prng);
      }
    );

    // Unwrap ", ensuring/guaranteeing that <clause>"
    out = out.replace(
      /,\s*(?:ensuring|guaranteeing)\s+that\s+([^.;!?]+)/giu,
      (_, clause) => pickFresh(ctx, 'unwrap_ensure_en', [
        `, so ${clause.trim()}`,
        `; that makes sure ${clause.trim()}`
      ], prng)
    );

    // Deconstruct trailing resultative "-ing" participle riders in medium/aggressive
    if (aggression !== 'light') {
      out = out.replace(
        /([^.;!?]{45,}?),\s+(causing|making|creating|reducing|increasing|leading|resulting|ensuring|offering|providing|driving|improving|lowering|raising|preventing|highlighting|underscoring|demonstrating|showing|slowing|accelerating|exposing)\s+([^.;!?]{10,})/gi,
        (full, lead, part, rest) => {
          if (/\b(?:is|are|was|were|be|been|by|while|without)\s*$/i.test(lead)) return full;
          const v3 = EN_RESULTATIVE_PARTICIPLES[part.toLowerCase()];
          if (!v3) return full;
          const leadWords = lead.trim().split(/\s+/).length;
          if (leadWords >= 14) {
            return pickFresh(ctx, 'ing_tail_en', [
              `${lead}. This ${v3} ${rest.trim()}`,
              `${lead}, which ${v3} ${rest.trim()}`
            ], prng);
          }
          return `${lead}, which ${v3} ${rest.trim()}`;
        }
      );
    }

    // Vary sentence-initial "However," without losing contrast
    if (mode !== 'academic') {
      out = out.replace(
        /(^|[.!?]\s+)However,\s+(\p{L})/gu,
        (_, lead, ch) => {
          const rep = pickFresh(ctx, 'however_en', ['Still, ', 'Yet ', 'Even so, ', 'That said, '], prng);
          return `${lead}${rep}${ch.toLowerCase()}`;
        }
      );
    }

    // Compress wordy AI filler
    out = out
      .replace(/(?<!\p{L})in order to(?!\p{L})/giu, 'to')
      .replace(/(?<!\p{L})due to the fact that(?!\p{L})/giu, 'since')
      .replace(/(?<!\p{L})is able to(?!\p{L})/giu, 'can')
      .replace(/(?<!\p{L})are able to(?!\p{L})/giu, 'can');

    // Invert occasional "X because Y." -> "Since Y, X."
    if (prng.next() > 0.5) {
      let inverted = false;
      out = out.replace(
        /(^|[.!?]\s+)([A-Z][^.;!?]{10,65}?)\s+because\s+([^.;!?]{8,65})\./g,
        (full, lead, effect, cause) => {
          if (inverted) return full;
          if (/\b(?:simply|only|just|merely|not|especially|mainly|partly)$/i.test(effect.trim())) {
            return full;
          }
          inverted = true;
          const eff = effect.trim().charAt(0).toLowerCase() + effect.trim().slice(1);
          const cau = cause.trim();
          return `${lead}Since ${cau}, ${eff}.`;
        }
      );
    }
    out = out.replace(/(?<!\p{L})simply because(?!\p{L})/giu, () => prng.pick(['only because', 'just because']));
  }

  return out.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}

// Strictly gender-, number-, and POS-aligned synonym tables
const IT_SYNONYMS: Record<string, string[]> = {
  // Masculine singular nouns
  approccio: ['metodo', 'criterio', 'taglio'],
  sistema: ['impianto', 'assetto', 'meccanismo'],
  modello: ['schema', 'assetto', 'impianto'],
  sviluppo: ['avanzamento', 'progresso', 'percorso'],
  strumento: ['mezzo', 'dispositivo', 'ausilio'],
  risultato: ['esito', 'effetto', 'traguardo'],
  cambiamento: ['mutamento', 'passaggio', 'cambio'],
  settore: ['comparto', 'ambito', 'campo'],
  ruolo: ['peso', 'compito', 'posto'],
  mercato: ['comparto', 'scenario'],
  equilibrio: ['bilanciamento', 'rapporto'],
  // Feminine singular nouns
  tecnologia: ['infrastruttura', 'strumentazione', 'tecnica'],
  strategia: ['linea', 'impostazione', 'rotta'],
  soluzione: ['risposta', 'alternativa', 'opzione'],
  efficienza: ['resa', 'produttività', 'rapidità'],
  esperienza: ['pratica', 'abitudine', 'conoscenza'],
  innovazione: ['novità', 'evoluzione', 'trasformazione'],
  complessità: ['difficoltà', 'articolazione', 'delicatezza'],
  organizzazione: ['struttura', 'realtà', 'impresa'],
  azienda: ['impresa', 'realtà', 'società'],
  crescita: ['espansione', 'avanzata', 'salita'],
  qualità: ['solidità', 'bontà', 'accuratezza'],
  sicurezza: ['protezione', 'tutela', 'affidabilità'],
  collaborazione: ['cooperazione', 'intesa', 'condivisione'],
  // Masculine plural nouns
  processi: ['flussi', 'passaggi', 'meccanismi'],
  risultati: ['esiti', 'effetti', 'traguardi'],
  strumenti: ['mezzi', 'dispositivi', 'ausili'],
  problemi: ['ostacoli', 'nodi', 'intoppi'],
  vantaggi: ['benefici', 'guadagni', 'punti forti'],
  costi: ['oneri', 'esborsi'],
  sistemi: ['impianti', 'apparati', 'meccanismi'],
  modelli: ['schemi', 'impianti', 'assetti'],
  progetti: ['piani', 'programmi', 'lavori'],
  lavoratori: ['dipendenti', 'addetti', 'operatori'],
  clienti: ['utenti', 'acquirenti', 'destinatari'],
  dipendenti: ['lavoratori', 'addetti', 'collaboratori'],
  // Feminine plural nouns
  soluzioni: ['risposte', 'opzioni', 'alternative'],
  aziende: ['imprese', 'realtà', 'società'],
  organizzazioni: ['realtà', 'strutture', 'aziende'],
  attività: ['operazioni', 'mansioni', 'funzioni'],
  risorse: ['energie', 'dotazioni', 'capacità'],
  competenze: ['capacità', 'abilità', 'conoscenze'],
  decisioni: ['scelte', 'mosse', 'determinazioni'],
  informazioni: ['notizie', 'indicazioni', 'nozioni'],
  criticità: ['difficoltà', 'debolezze', 'falle'],
  opportunità: ['occasioni', 'possibilità', 'aperture'],
  esigenze: ['necessità', 'richieste', 'priorità'],
  normative: ['regole', 'norme', 'disposizioni'],
  imprese: ['aziende', 'società'],
  // Epicene -e singular adjectives
  importante: ['rilevante', 'centrale', 'determinante'],
  fondamentale: ['essenziale', 'determinante', 'centrale'],
  essenziale: ['indispensabile', 'vitale', 'irrinunciabile'],
  efficace: ['funzionale', 'utile', 'convincente'],
  semplice: ['lineare', 'elementare', 'accessibile'],
  rilevante: ['notevole', 'sensibile', 'importante'],
  sostenibile: ['durevole', 'stabile', 'praticabile'],
  costante: ['regolare', 'stabile', 'permanente'],
  // Epicene -i plural adjectives
  importanti: ['rilevanti', 'centrali', 'determinanti'],
  efficaci: ['funzionali', 'utili', 'convincenti'],
  rilevanti: ['notevoli', 'sensibili', 'importanti'],
  semplici: ['lineari', 'elementari', 'accessibili'],
  affidabili: ['stabili', 'credibili', 'coerenti'],
  // Invariant adverbs
  rapidamente: ['velocemente', 'in fretta', 'con rapidità'],
  profondamente: ['a fondo', 'in profondità', 'radicalmente'],
  costantemente: ['di continuo', 'senza sosta', 'ogni giorno'],
  spesso: ['di frequente', 'molte volte', 'non di rado'],
  inevitabilmente: ['per forza di cose', 'quasi sempre', 'di necessità'],
  esclusivamente: ['soltanto', 'unicamente', 'solo'],
  particolarmente: ['molto', 'davvero', 'parecchio'],
  notevolmente: ['molto', 'parecchio', 'nettamente'],
  necessariamente: ['per forza', 'automaticamente'],
  ulteriormente: ['ancora di più', 'di più'],
  realmente: ['davvero', 'sul serio', 'in concreto'],
  quotidianamente: ['ogni giorno', 'tutti i giorni'],
  gradualmente: ['poco alla volta', 'un passo alla volta', 'pian piano'],
  // Infinitive verbs
  utilizzare: ['usare', 'impiegare', 'adoperare'],
  migliorare: ['potenziare', 'affinare', 'alzare'],
  ridurre: ['tagliare', 'contenere', 'abbassare'],
  garantire: ['assicurare', 'offrire', 'mantenere'],
  ottimizzare: ['snellire', 'affinare', 'migliorare'],
  implementare: ['adottare', 'introdurre', 'applicare'],
  sviluppare: ['costruire', 'creare', 'far crescere'],
  affrontare: ['gestire', 'superare', 'prendere di petto'],
  mantenere: ['tenere', 'conservare', 'preservare'],
  ottenere: ['ricavare', 'raggiungere', 'conseguire'],
  valutare: ['misurare', 'esaminare', 'pesare'],
  costruire: ['creare', 'mettere in piedi', 'realizzare'],
  promuovere: ['spingere', 'favorire', 'incoraggiare'],
  proteggere: ['difendere', 'tutelare', 'salvaguardare'],
  integrare: ['inserire', 'unire', 'abbinare'],
  evitare: ['scongiurare', 'prevenire', 'tenere lontano'],
  creare: ['generare', 'produrre', 'far nascere'],
};

// Clean generic Italian synonyms above; avoid ambiguous collocation swaps (dati/gestione/lavoro/produzione/comunicazione)

const EN_SYNONYMS: Record<string, string[]> = {
  // Singular & plural nouns
  process: ['workflow', 'routine', 'operation'],
  processes: ['workflows', 'routines', 'operations'],
  approach: ['method', 'angle', 'strategy'],
  approaches: ['methods', 'angles', 'strategies'],
  efficiency: ['speed', 'output', 'productivity'],
  system: ['setup', 'framework', 'structure'],
  systems: ['setups', 'platforms', 'structures'],
  organization: ['company', 'institution', 'group'],
  organizations: ['companies', 'institutions', 'firms'],
  company: ['firm', 'business', 'organization'],
  companies: ['firms', 'businesses', 'organizations'],
  challenge: ['hurdle', 'obstacle', 'problem'],
  challenges: ['hurdles', 'obstacles', 'problems'],
  opportunity: ['opening', 'chance', 'prospect'],
  opportunities: ['openings', 'chances', 'prospects'],
  benefit: ['gain', 'upside', 'advantage'],
  benefits: ['gains', 'upsides', 'advantages'],
  capability: ['skill', 'strength', 'capacity'],
  capabilities: ['skills', 'strengths', 'capacities'],
  initiative: ['effort', 'project', 'program'],
  initiatives: ['efforts', 'projects', 'programs'],
  operation: ['activity', 'workflow', 'task'],
  operations: ['activities', 'workflows', 'daily work'],
  standard: ['rule', 'benchmark', 'baseline'],
  standards: ['rules', 'benchmarks', 'baselines'],
  strategy: ['plan', 'playbook', 'tactic'],
  strategies: ['plans', 'playbooks', 'tactics'],
  solution: ['fix', 'answer', 'option'],
  solutions: ['fixes', 'options', 'tools'],
  implementation: ['rollout', 'setup', 'execution'],
  experience: ['practice', 'feel', 'background'],
  framework: ['structure', 'model', 'base'],
  performance: ['speed', 'output', 'behavior'],
  environment: ['setting', 'climate', 'market'],
  workflow: ['routine', 'process', 'pipeline'],
  workflows: ['routines', 'processes', 'pipelines'],
  // Adjectives
  important: ['key', 'notable', 'major'],
  significant: ['meaningful', 'notable', 'clear'],
  critical: ['vital', 'key', 'major'],
  essential: ['core', 'needed', 'vital'],
  comprehensive: ['thorough', 'broad', 'complete'],
  robust: ['solid', 'sturdy', 'dependable'],
  effective: ['practical', 'solid', 'working'],
  consistent: ['steady', 'regular', 'uniform'],
  reliable: ['dependable', 'steady', 'solid'],
  sustainable: ['lasting', 'durable', 'viable'],
  adequate: ['proper', 'solid', 'sufficient'],
  sophisticated: ['advanced', 'complex', 'polished'],
  // Adverbs
  significantly: ['sharply', 'noticeably', 'greatly'],
  effectively: ['well', 'cleanly', 'in practice'],
  rapidly: ['quickly', 'fast', 'at speed'],
  consistently: ['steadily', 'regularly', 'time after time'],
  inevitably: ['almost always', 'bound to', 'surely'],
  increasingly: ['more and more', 'steadily'],
  solely: ['only', 'just', 'strictly'],
  primarily: ['mainly', 'mostly', 'chiefly'],
  typically: ['usually', 'normally', 'as a rule'],
  ultimately: ['in the end', 'finally', 'after all'],
  necessarily: ['automatically', 'always'],
  // Inflected verbs
  adopt: ['take on', 'bring in', 'pick up'],
  adopts: ['takes on', 'brings in', 'picks up'],
  adopting: ['bringing in', 'picking up', 'taking on'],
  maintain: ['keep', 'preserve', 'hold'],
  maintains: ['keeps', 'preserves', 'holds'],
  maintaining: ['keeping', 'preserving', 'holding'],
  reduce: ['cut', 'trim', 'lower'],
  reduces: ['cuts', 'trims', 'lowers'],
  reducing: ['cutting', 'trimming', 'lowering'],
  improve: ['boost', 'sharpen', 'upgrade'],
  improves: ['boosts', 'sharpens', 'upgrades'],
  improving: ['boosting', 'sharpening', 'upgrading'],
  deliver: ['produce', 'bring', 'yield'],
  delivers: ['produces', 'brings', 'yields'],
  generate: ['produce', 'create', 'yield'],
  generates: ['produces', 'creates', 'yields'],
  establish: ['set up', 'put in place', 'define'],
  establishing: ['setting up', 'putting in place', 'defining'],
  require: ['need', 'call for', 'demand'],
  requires: ['needs', 'calls for', 'demands'],
  protect: ['guard', 'shield', 'defend'],
  protecting: ['guarding', 'shielding', 'defending'],
  ensure: ['keep', 'make sure', 'maintain'],
  optimize: ['streamline', 'refine', 'tune'],
  implement: ['roll out', 'apply', 'put in place'],
};

const AI_HEAVY_FIRST_PASS_WORDS = new Set([
  // Italian non-domain-sensitive AI favorites
  'utilizzare', 'implementare', 'ottimizzare', 'notevolmente', 'particolarmente', 'inevitabilmente',
  'esclusivamente', 'fondamentale', 'essenziale', 'costantemente', 'profondamente',
  // English non-domain-sensitive AI favorites
  'significantly', 'increasingly', 'consistently', 'ultimately', 'solely', 'typically',
  'robust', 'comprehensive', 'sophisticated', 'optimize', 'implement', 'maintain', 'maintaining',
]);

/**
 * Protects domain/technical nouns in technical contexts, quoted text, and mid-sentence proper nouns
 * from synonym swapping (see DOCUMENTATION.md §4 Step 4).
 */
const DOMAIN_SENSITIVE_TERMS = new Set([
  // Italian technical/domain nouns
  'sistema', 'sistemi', 'modello', 'modelli', 'processi', 'tecnologia', 'sviluppo', 'implementazione',
  'strategia', 'soluzione', 'soluzioni', 'strumento', 'strumenti', 'dati', 'controllo', 'sicurezza',
  // English technical/domain nouns
  'system', 'systems', 'framework', 'process', 'processes', 'technology', 'implementation',
  'performance', 'strategy', 'strategies', 'solution', 'solutions', 'approach', 'approaches', 'standards'
]);

function isTechnicalOrSpecificContext(text: string): boolean {
  if (/`[^`]+`|\b[A-Z]{2,}\b|\b\d+(?:\.\d+)?%?\b/.test(text)) return true;
  return /\b(?:api|sdk|cpu|gpu|ram|llm|nlp|sql|http|json|server|database|algorithm|algoritmo|codice|software|hardware|kernel|architettura|architecture|neural|token|latency|latenza|compiler|runtime|protocol|protocollo|crittografia|encryption|query|endpoint)\b/i.test(text);
}

function isInsideQuotes(text: string, index: number): boolean {
  let inDouble = false;
  for (let i = 0; i < index; i++) {
    if (text[i] === '"') inDouble = !inDouble;
  }
  return inDouble;
}

function hasAdjacentDuplicate(text: string, offset: number, matchLen: number, replacement: string): boolean {
  const repFirst = replacement.toLowerCase().split(/\s+/)[0] || '';
  const repLast = replacement.toLowerCase().split(/\s+/).pop() || '';
  const before = text.slice(Math.max(0, offset - 28), offset).toLowerCase();
  const after = text.slice(offset + matchLen, Math.min(text.length, offset + matchLen + 28)).toLowerCase();
  const prevWord = (before.match(/(\p{L}+)\s*$/u) || [])[1] || '';
  const nextWord = (after.match(/^\s*(\p{L}+)/u) || [])[1] || '';
  return Boolean((repFirst && prevWord === repFirst) || (repLast && nextWord === repLast));
}

export function diversifyRepeatedWords(
  text: string,
  lang: 'it' | 'en',
  prng: SimplePRNG,
  ctx?: DocumentContext,
  aggression: AggressionLevel = 'medium'
): string {
  const dict = lang === 'it' ? IT_SYNONYMS : EN_SYNONYMS;
  const counts = ctx ? ctx.globalWordCounts : new Map<string, number>();
  const technical = isTechnicalOrSpecificContext(text);
  const swapThreshold = aggression === 'light' ? 3 : 2;

  return text.replace(/(?<!\p{L})(\p{L}{4,})(?!\p{L})/gu, (word, _g, offset: number) => {
    const key = word.toLowerCase();
    const n = (counts.get(key) || 0) + 1;
    counts.set(key, n);

    const alts = dict[key];
    if (!alts || alts.length === 0) return word;

    const forceFirstPass = aggression !== 'light' && AI_HEAVY_FIRST_PASS_WORDS.has(key);
    if (n >= swapThreshold || forceFirstPass) {
      if (technical && DOMAIN_SENSITIVE_TERMS.has(key)) return word;
      if (isInsideQuotes(text, offset)) return word;
      const prevChar = offset > 0 ? text[offset - 1] : '';
      if (/^[A-Z\xC0-\xDF]/u.test(word) && prevChar === ' ' && offset > 2 && !/[.!?]\s$/.test(text.slice(offset - 2, offset))) {
        return word;
      }

      const lastPicked = ctx?.lastSynonymChoice.get(key);
      const filtered = alts.filter(a => a !== lastPicked && !hasAdjacentDuplicate(text, offset, word.length, a));
      const pool = filtered.length > 0 ? filtered : alts.filter(a => !hasAdjacentDuplicate(text, offset, word.length, a));
      if (pool.length === 0) return word;

      const replacement = prng.pick(pool);
      if (ctx) ctx.lastSynonymChoice.set(key, replacement);

      if (/^[A-Z\xC0-\xDF]/u.test(word)) {
        return replacement.charAt(0).toUpperCase() + replacement.slice(1);
      }
      return replacement;
    }
    return word;
  });
}

// ---------------------------------------------------------------------------
// 6. STYLE, CONTRACTIONS & GRAMMAR / ARTICLE AGREEMENT
// ---------------------------------------------------------------------------

const EN_GERUND_TO_INF: Record<string, string> = {
  handling: 'handle',
  managing: 'manage',
  working: 'work',
  dealing: 'deal',
  sorting: 'sort',
  figuring: 'figure',
  tackling: 'tackle',
  addressing: 'address',
  confronting: 'confront',
  exploring: 'explore',
  examining: 'examine',
};

function fixGrammarAndArticles(text: string, lang: 'it' | 'en'): string {
  let out = normalizeTypography(text);

  if (lang === 'en') {
    // Fix "to + gerund" after infinitive triggers (e.g. "essential to dealing" -> "essential to deal")
    out = out.replace(
      /\b(essential|important|critical|needed|designed|built|used|trying|hard|easy|way)\s+to\s+(handling|managing|working|dealing|sorting|figuring|tackling|addressing|confronting|exploring|examining)\b/gi,
      (_, lead, ger) => `${lead} to ${EN_GERUND_TO_INF[ger.toLowerCase()] || ger}`
    );

    // Fix indefinite article "a" vs "an"
    out = out.replace(/\b(a)\s+([aeiouAEIOU]\w*)/g, (full, art, word) => {
      if (/^(?:use|user|useful|usual|uni|eu|one|once)/i.test(word)) return full;
      const fixedArt = art === 'A' ? 'An' : 'an';
      return `${fixedArt} ${word}`;
    });
    out = out.replace(/\b(an)\s+([bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]\w*)/g, (full, art, word) => {
      if (/^(?:hour|honest|honor|heir)/i.test(word)) return full;
      const fixedArt = art === 'An' ? 'A' : 'a';
      return `${fixedArt} ${word}`;
    });
  } else {
    // Fix euphonic "e" before vowel "e/è/é" -> "ed"
    out = out.replace(/(?<!\p{L})(e)\s+([eèé]\p{L}+)/gu, (_, conj, next) => `${conj === 'E' ? 'Ed' : 'ed'} ${next}`);

    // Fix accidental uncontracted Italian prepositions + standalone articles (never match word prefixes!)
    const PREPS: Record<string, Record<string, string>> = {
      a: { il: 'al', lo: 'allo', la: 'alla', i: 'ai', gli: 'agli', le: 'alle', "l'": "all'" },
      di: { il: 'del', lo: 'dello', la: 'della', i: 'dei', gli: 'degli', le: 'delle', "l'": "dell'" },
      in: { il: 'nel', lo: 'nello', la: 'nella', i: 'nei', gli: 'negli', le: 'nelle', "l'": "nell'" },
      su: { il: 'sul', lo: 'sullo', la: 'sulla', i: 'sui', gli: 'sugli', le: 'sulle', "l'": "sull'" },
      da: { il: 'dal', lo: 'dallo', la: 'dalla', i: 'dai', gli: 'dagli', le: 'dalle', "l'": "dall'" },
    };
    out = out.replace(
      /(?<!\p{L})(a|di|in|su|da)\s+(?:(il|lo|la|i|gli|le)(?!\p{L})|(l')(?=\p{L}))/giu,
      (full, p, a1, a2) => {
        const art = (a1 || a2 || '').toLowerCase();
        const rep = PREPS[p.toLowerCase()]?.[art];
        if (!rep) return full;
        const isCap = /^[A-Z]/.test(p);
        return isCap ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
      }
    );

    // Elide "la" before vowel-initial feminine nouns
    out = out.replace(
      /(?<!\p{L})([Ll]a)\s+(amministrazione|organizzazione|economia|alternativa|opzione|attività|esperienza|evoluzione|innovazione|opportunità|impresa|industria)(?!\p{L})/gu,
      (_, art, noun) => `${art.charAt(0) === 'L' ? "L'" : "l'"}${noun}`
    );

    // Italian feminine nouns that must take "una" (or "un'" before vowel) instead of "un"
    out = out.replace(
      /(?<!\p{L})([Uu]n)\s+(visione|strategia|soluzione|risposta|struttura|prospettiva|linea|scelta|sfida|gamma|serie|metodologia|gestione|configurazione|architettura|infrastruttura|organizzazione|alternativa|opzione|attività|esperienza|evoluzione|innovazione|opportunità|economia|impresa|società|realtà|risorsa|competenza|decisione|informazione|normativa|criticità)(?!\p{L})/gu,
      (_, art, noun) => {
        const isCap = art.charAt(0) === 'U';
        if (/^[aeiouàèéìòù]/i.test(noun)) {
          return `${isCap ? "Un'" : "un'"}${noun}`;
        }
        return `${isCap ? 'Una' : 'una'} ${noun}`;
      }
    );

    // Italian masculine nouns that must take "un" / "uno" instead of "una"
    out = out.replace(
      /(?<!\p{L})([Uu]na)\s+(metodo|approccio|quadro|piano|sistema|modello|percorso|risultato|cambiamento|passaggio|assetto|impianto|esito|ecosistema|ambiente|strumento|sviluppo|schema|scenario|sguardo|criterio|taglio|meccanismo|progresso|avanzamento|mutamento|comparto|campo|ambito|ostacolo|beneficio|onere|dispositivo|ausilio)(?!\p{L})/gu,
      (_, art, noun) => {
        const isCap = art.charAt(0) === 'U';
        if (/^(?:s[bcdfglmnpqrstvz]|z|ps|gn|x)/i.test(noun)) {
          return `${isCap ? 'Uno' : 'uno'} ${noun}`;
        }
        return `${isCap ? 'Un' : 'un'} ${noun}`;
      }
    );

    // Italian "il" before vowel -> "l'" and before s+consonant -> "lo"
    out = out.replace(
      /(?<!\p{L})([Ii]l)\s+(approccio|impianto|assetto|esito|impatto|avanzamento|ecosistema|ambiente|elemento|ostacolo|ausilio|impiego|operato|ambito)(?!\p{L})/gu,
      (_, art, noun) => `${art.charAt(0) === 'I' ? "L'" : "l'"}${noun}`
    );
    out = out.replace(
      /(?<!\p{L})([Ii]l)\s+(sviluppo|strumento|schema|scenario|sguardo|scambio)(?!\p{L})/gu,
      (_, art, noun) => `${art.charAt(0) === 'I' ? 'Lo' : 'lo'} ${noun}`
    );
    out = out.replace(
      /(?<!\p{L})([Uu]n)\s+(sviluppo|strumento|schema|scenario|sguardo|scambio)(?!\p{L})/gu,
      (_, art, noun) => `${art.charAt(0) === 'U' ? 'Uno' : 'uno'} ${noun}`
    );
  }

  return out;
}

function applyStyleFormulas(text: string, lang: 'it' | 'en', mode: HumanizeMode): string {
  let res = normalizeTypography(text);

  if (lang === 'en') {
    if (mode === 'casual' || mode === 'editorial' || mode === 'natural') {
      const contractions: Array<[RegExp, string]> = [
        [/\bdo not\b/gi, "don't"],
        [/\bcannot\b/gi, "can't"],
        [/\bit is\b/gi, "it's"],
        [/\bthat is\b/gi, "that's"],
        [/\bthere is\b/gi, "there's"],
        [/\bwe are\b/gi, "we're"],
        [/\bthey are\b/gi, "they're"],
        [/\bhave not\b/gi, "haven't"],
        [/\bwill not\b/gi, "won't"],
        [/\bis not\b/gi, "isn't"],
        [/\bare not\b/gi, "aren't"],
        [/\bwould not\b/gi, "wouldn't"],
        [/\bdoes not\b/gi, "doesn't"],
      ];
      for (const [pat, rep] of contractions) {
        res = res.replace(pat, (m) =>
          /^[A-Z]/.test(m) ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep
        );
      }
    }
    if (mode === 'executive') {
      res = res
        .replace(/\bleverage\b/gi, "use")
        .replace(/\butilize\b/gi, "apply")
        .replace(/\bsynergy\b/gi, "alignment");
    }
  } else {
    if (mode === 'casual' || mode === 'editorial') {
      res = res
        .replace(/(?<!\p{L})non vi è(?!\p{L})/giu, "non c'è")
        .replace(/(?<!\p{L})vi sono(?!\p{L})/giu, "ci sono")
        .replace(/(?<!\p{L})poiché(?!\p{L})/giu, "dato che")
        .replace(/(?<!\p{L})pertanto(?!\p{L})/giu, "quindi")
        .replace(/(?<!\p{L})affinché(?!\p{L})/giu, "in modo che");
    }
  }

  res = fixGrammarAndArticles(res, lang);

  // Clean punctuation collisions, spacing, and ensure sentence-start capitalization
  res = res
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/:\s*,+/g, ': ')
    .replace(/;\s*,+/g, '; ')
    .replace(/\.\s*,+/g, '. ')
    .replace(/!\s*,+/g, '! ')
    .replace(/\?\s*,+/g, '? ')
    .replace(/:\s*\./g, '.')
    .replace(/\.{2,}/g, '.')
    .replace(/,\s*,+/g, ',')
    .replace(/[ \t]+/g, ' ')
    .replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, p, ch) => `${p}${ch.toUpperCase()}`);

  return res.trim();
}

// ---------------------------------------------------------------------------
// 7. MASTER DOCUMENT-LEVEL PRECISION ENGINE
// ---------------------------------------------------------------------------

function estimatePatternSpecificity(pattern: RegExp): number {
  const cleaned = pattern.source
    .replace(/\(\?<!\\p\{L\}\)|\(\?!\\p\{L\}\)|\\b/g, '')
    .replace(/\[[^\]]+\]/g, 'X')
    .replace(/\\s[+*?]?|\\p\{L\}[+*?]?/g, ' ')
    .replace(/[()?:+*^$|\\]/g, '');
  return cleaned.trim().length;
}

interface OrderedRule {
  key: string;
  pattern: RegExp;
  replacements: ReplacementRule['replacements'];
}

function buildOrderedRules(lang: 'it' | 'en'): OrderedRule[] {
  const baseRules = (lang === 'it' ? ITALIAN_RULES : ENGLISH_RULES).map((r, i) => ({
    key: `base_${lang}_${i}`,
    pattern: r.pattern,
    replacements: r.replacements,
    spec: estimatePatternSpecificity(r.pattern) + 0.5,
  }));
  const lexiconRules = (lang === 'it' ? ITALIAN_AI_LEXICON : ENGLISH_AI_LEXICON).map((entry, i) => ({
    key: `lex_${lang}_${i}`,
    pattern: entry.pattern,
    replacements: entry.alternatives,
    spec: estimatePatternSpecificity(entry.pattern),
  }));
  return [...baseRules, ...lexiconRules].sort((a, b) => b.spec - a.spec);
}

const ORDERED_IT_RULES = buildOrderedRules('it');
const ORDERED_EN_RULES = buildOrderedRules('en');

function applyFallbackHumanVariation(
  text: string,
  lang: 'it' | 'en',
  prng: SimplePRNG,
  ctx?: DocumentContext
): string {
  let out = text;
  const wordCount = out.split(/\s+/).filter(Boolean).length;
  const maxSwaps = Math.min(5, Math.max(2, Math.floor(wordCount / 28)));

  const swaps: Array<[RegExp, string[]]> = lang === 'it'
    ? [
        [/(?<!\p{L})molto(?!\p{L})/giu, ['davvero', 'parecchio']],
        [/(?<!\p{L})perché(?!\p{L})/giu, ['dato che', 'visto che']],
        [/(?<!\p{L})quindi(?!\p{L})/giu, ['perciò', 'così']],
        [/(?<!\p{L})tuttavia(?!\p{L})/giu, ['però', 'eppure']],
        [/(?<!\p{L})spesso(?!\p{L})/giu, ['di frequente', 'molte volte']],
        [/(?<!\p{L})solo(?!\p{L})/giu, ['giusto', 'soltanto']],
        [/(?<!\p{L})oggi(?!\p{L})/giu, ['adesso', 'di questi tempi']],
        [/(?<!\p{L})importante(?!\p{L})/giu, ['centrale', 'rilevante']],
        [/(?<!\p{L})semplice(?!\p{L})/giu, ['lineare', 'chiaro']],
        [/(?<!\p{L})piccoli(?!\p{L})/giu, ['brevi', 'corti']],
        [/(?<!\p{L})piccolo(?!\p{L})/giu, ['breve', 'corto']],
        [/(?<!\p{L})molte(?!\p{L})/giu, ['diverse', 'parecchie']],
        [/(?<!\p{L})molti(?!\p{L})/giu, ['diversi', 'parecchi']],
      ]
    : [
        [/(?<!\p{L})very(?!\p{L})/giu, ['quite', 'pretty']],
        [/(?<!\p{L})because(?!\p{L})/giu, ['since', 'as']],
        [/(?<!\p{L})therefore(?!\p{L})/giu, ['so', 'for that reason']],
        [/(?<!\p{L})however(?!\p{L})/giu, ['though', 'still']],
        [/(?<!\p{L})often(?!\p{L})/giu, ['usually', 'frequently']],
        [/(?<!\p{L})only(?!\p{L})/giu, ['just']],
        [/(?<!\p{L})currently(?!\p{L})/giu, ['right now', 'at the moment']],
        [/(?<!\p{L})important(?!\p{L})/giu, ['key', 'major']],
        [/(?<!\p{L})simple(?!\p{L})/giu, ['plain', 'direct']],
        [/(?<!\p{L})quickly(?!\p{L})/giu, ['fast']],
        [/(?<!\p{L})many(?!\p{L})/giu, ['plenty of', 'a lot of']],
        [/(?<!\p{L})helps(?!\p{L})/giu, ['lets']],
      ];

  let changes = 0;
  for (let idx = 0; idx < swaps.length; idx++) {
    const [pat, alts] = swaps[idx];
    if (pat.test(out)) {
      out = out.replace(pat, (m) => {
        changes++;
        const rep = pickFresh(ctx, `fb_${lang}_${idx}`, alts, prng);
        return /^[A-Z\xC0-\xDF]/u.test(m) ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
      });
      if (changes >= maxSwaps) break;
    }
  }

  // If still unchanged, allow 1st occurrence synonym swap from IT_SYNONYMS / EN_SYNONYMS (respecting technical terms)
  if (out.trim() === text.trim()) {
    const dict = lang === 'it' ? IT_SYNONYMS : EN_SYNONYMS;
    const technical = isTechnicalOrSpecificContext(out);
    let swapped = false;
    out = out.replace(/(?<!\p{L})(\p{L}{4,})(?!\p{L})/gu, (word, _g, offset: number) => {
      if (swapped) return word;
      const key = word.toLowerCase();
      if (dict[key]) {
        if (technical && DOMAIN_SENSITIVE_TERMS.has(key)) return word;
        if (isInsideQuotes(out, offset)) return word;
        const pool = dict[key].filter(a => !hasAdjacentDuplicate(out, offset, word.length, a));
        if (pool.length === 0) return word;
        swapped = true;
        const rep = prng.pick(pool);
        return /^[A-Z\xC0-\xDF]/u.test(word) ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
      }
      return word;
    });
  }

  return out;
}

function tokenDiffRatio(a: string, b: string): number {
  const wa = a.toLowerCase().split(/\s+/).filter(Boolean);
  const wb = b.toLowerCase().split(/\s+/).filter(Boolean);
  if (wa.length === 0) return 0;
  let diffs = Math.abs(wa.length - wb.length);
  const minLen = Math.min(wa.length, wb.length);
  for (let i = 0; i < minLen; i++) {
    if (wa[i] !== wb[i]) diffs++;
  }
  return diffs / wa.length;
}

function runSingleLocalPass(
  paragraph: string,
  lang: 'it' | 'en',
  mode: HumanizeMode,
  aggression: AggressionLevel,
  prng: SimplePRNG,
  ctx?: DocumentContext,
  paraIdx: number = 0
): string {
  const rules = lang === 'it' ? ORDERED_IT_RULES : ORDERED_EN_RULES;

  // Step 1: Syntactic AI Pattern Deconstructor
  let transformed = rewriteSyntacticPatterns(paragraph, lang, mode, prng, ctx, aggression);

  // Step 2: Execute Pattern & Cliché Transformations (ordered longest-first, picking fresh alternatives)
  for (const rule of rules) {
    if (!rule.pattern.test(transformed)) continue;
    rule.pattern.lastIndex = 0;
    transformed = transformed.replace(rule.pattern, (matched, ...args) => {
      const offset: number = typeof args[args.length - 2] === 'number' ? args[args.length - 2] : 0;
      const candidates: string[] = (rule.replacements as any)[mode] || rule.replacements.natural;
      let chosen: string = pickFresh(ctx, rule.key, candidates, prng);

      const atSentenceStart = offset === 0 || /(?:^|[.!?]\s+)$/.test(transformed.slice(0, offset));
      if (/^[A-Z\xC0-\xDF]/u.test(matched.trim()) && atSentenceStart) {
        chosen = chosen.charAt(0).toUpperCase() + chosen.slice(1);
      } else if (!atSentenceStart && /^[A-Z]/.test(chosen) && !/^[A-Z]{2,}\b/.test(chosen)) {
        chosen = chosen.charAt(0).toLowerCase() + chosen.slice(1);
      }
      return chosen;
    });
  }

  // Clean immediate rule-boundary punctuation collisions before sentence splitting
  transformed = transformed
    .replace(/:\s*,+/g, ': ')
    .replace(/;\s*,+/g, '; ')
    .replace(/,\s*,+/g, ', ')
    .replace(/\.\s*,+/g, '. ');

  // Step 3: Sentence Segmentation & Cadence Sculpting (works on 10+ word texts to break symmetry)
  const sentences = splitIntoSentences(transformed);
  if (sentences.length === 0) return transformed;

  const wordCount = transformed.split(/\s+/).filter(Boolean).length;
  const burstySentences = (wordCount >= 10 && aggression !== 'light')
    ? sculptCadenceAndBurstiness(sentences, lang, mode, aggression, prng, ctx, paraIdx)
    : sentences;

  // Step 4: Reassemble, Diversify Repeated Vocabulary (document-wide) & Polish
  let assembled = burstySentences.join(' ');
  if (wordCount >= 14) {
    assembled = diversifyRepeatedWords(assembled, lang, prng, ctx, aggression);
  }
  const minDiff = aggression === 'light' ? 0.001 : 0.03;
  if (wordCount >= 4 && (assembled.trim() === paragraph.trim() || (wordCount >= 24 && tokenDiffRatio(paragraph, assembled) < minDiff))) {
    assembled = applyFallbackHumanVariation(assembled, lang, prng, ctx);
  }
  assembled = applyStyleFormulas(assembled, lang, mode);

  return assembled;
}

function runDocumentPass(
  blocks: DocumentBlock[],
  lang: 'it' | 'en',
  mode: HumanizeMode,
  aggression: AggressionLevel,
  seed: number
): string {
  const ctx = createDocumentContext();
  const prng = new SimplePRNG(seed);
  let paraIdx = 0;

  const renderedBlocks = blocks.map(block => {
    if (block.type === 'verbatim') {
      return block.text;
    }
    if (block.type === 'list') {
      const lines = block.items.map(item => {
        const processed = runSingleLocalPass(item.body, lang, mode, aggression, prng, ctx, paraIdx++);
        return `${item.prefix}${processed}`;
      });
      return lines.join('\n');
    }
    return runSingleLocalPass(block.text, lang, mode, aggression, prng, ctx, paraIdx++);
  });

  return renderedBlocks.join('\n\n');
}

function scoreDocumentCandidate(original: string, candidate: string, aggression: AggressionLevel): number {
  const det = detectHumanity(candidate);
  let score = det.humanScore;

  // Grammar & punctuation sanity guard (penalize any broken boundaries heavily)
  if (/[:,.;]\s*,/.test(candidate)) score -= 25;
  if (/\s['’]\p{L}/u.test(candidate)) score -= 25;
  if (/\)-\p{L}/u.test(candidate)) score -= 25;
  if (/\b(?:di|a|in|su)\s+(?:il|la|i|le)\b/i.test(candidate)) score -= 15;

  // Length-drift guard
  const origWords = original.split(/\s+/).filter(Boolean).length;
  const candWords = candidate.split(/\s+/).filter(Boolean).length;
  if (origWords >= 12) {
    const ratio = candWords / origWords;
    if (ratio < 0.85 || ratio > 1.18) score -= 25;
  }

  // Tiebreaker favoring rhythmic variance & actual rewrites on monotonous inputs
  if (aggression !== 'light') {
    score += Math.min(75, det.burstinessScore) * 0.12;
    if (origWords >= 40) {
      const diff = tokenDiffRatio(original, candidate);
      score += Math.min(0.35, diff) * 10;
    }
  }

  return score;
}

export function localPrecisionHumanize(
  text: string,
  options: LocalEngineOptions = {}
): string {
  const input = normalizeTypography(text).trim();
  if (!input) return '';

  const {
    mode = 'natural',
    aggression = 'medium',
    seed = 42
  } = options;

  const lang = detectLanguage(input);
  const blocks = parseDocumentBlocks(input);
  if (blocks.length === 0) return input;

  const wordCount = input.split(/\s+/).filter(Boolean).length;
  const numCandidates = aggression === 'light' || wordCount < 18
    ? 1
    : aggression === 'aggressive'
      ? 4
      : 3;

  let bestText = runDocumentPass(blocks, lang, mode, aggression, seed);
  if (numCandidates === 1) return bestText;

  let bestScore = scoreDocumentCandidate(input, bestText, aggression);
  for (let c = 1; c < numCandidates; c++) {
    const candidate = runDocumentPass(blocks, lang, mode, aggression, seed + c * 997);
    const candidateScore = scoreDocumentCandidate(input, candidate, aggression);
    if (candidateScore > bestScore) {
      bestScore = candidateScore;
      bestText = candidate;
    }
  }

  return bestText;
}
