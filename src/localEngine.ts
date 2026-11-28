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

  // --- Formulaic Transitions ---
  {
    pattern: /(?<!\p{L})In conclusione,\s*/gu,
    replacements: {
      natural: ["In sintesi, ", "Tirando le somme, ", "Alla fine dei conti, ", "Arrivando al sodo, "],
      casual: ["In parole povere, ", "Stringi stringi, ", "Tutto sommato, "],
      academic: ["In ultima analisi, ", "In sede di sintesi, ", "Dall'analisi svolta emerge che "],
      editorial: ["Il quadro finale è netto: ", "La sintesi è una sola: ", "In sostanza, "],
      executive: ["In sintesi, ", "Risultato netto: ", "Conclusioni operative: "]
    }
  },
  {
    pattern: /(?<!\p{L})Inoltre,\s*/gu,
    replacements: {
      natural: ["Accanto a questo, ", "Al contempo, ", "In più, ", "D'altro canto, "],
      casual: ["E poi, ", "Oltretutto, ", "Tra le altre cose, ", "In più, "],
      academic: ["Sotto un ulteriore profilo, ", "Si aggiunge a ciò la considerazione che ", "In secondo luogo, "],
      editorial: ["Non solo: ", "C'è dell'altro: ", "A ciò si unisce che "],
      executive: ["Elemento ulteriore: ", "In parallelo, ", "Inoltre, "]
    }
  },
  {
    pattern: /(?<!\p{L})Pertanto,\s*/gu,
    replacements: {
      natural: ["Di riflesso, ", "Ne consegue che ", "Per questa ragione, "],
      casual: ["Quindi, ", "Ecco perché ", "Di fatto, "],
      academic: ["Ne discende pertanto che ", "Si evince di conseguenza che "],
      editorial: ["Il risultato? ", "Inevitabilmente, "],
      executive: ["Quindi, ", "Conseguenza diretta: "]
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
      natural: ["Puntare su un'architettura modulare fa la differenza", "Adottare una struttura a moduli indipendenti è la chiave", "La modularità è decisiva"],
      casual: ["Lavorare a moduli separati è la vera mossa vincente", "La chiave è dividere tutto in moduli"],
      academic: ["L'adozione di un paradigma architetturale modulare risulta imprescindibile"],
      editorial: ["La modularità è l'unica vera salvezza", "Puntare su moduli ben definiti cambia tutto"],
      executive: ["L'approccio modulare è una priorità strategica"]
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
    pattern: /(?<!\p{L})In conclusion,\s*/giu,
    replacements: {
      natural: ["To pull these threads together, ", "All in all, ", "When the dust settles, "],
      casual: ["Bottom line: ", "Long story short, ", "At the end of the day, "],
      academic: ["To synthesize these insights, ", "Ultimately, the evidence suggests "],
      editorial: ["Here's the bottom line: ", "The takeaway is clear: "],
      executive: ["Bottom line: ", "Key takeaway: ", "In summary: "]
    }
  },
  {
    pattern: /(?<!\p{L})Ultimately,\s*/giu,
    replacements: {
      natural: ["In the end, ", "When all is said and done, ", "At its core, "],
      casual: ["At the end of the day, ", "Plain and simple, "],
      academic: ["In the final analysis, "],
      editorial: ["Stripped bare, ", "The bottom line? "],
      executive: ["Net result: ", "Ultimately, "]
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
    pattern: /(?<!\p{L})(?:this )?serves as a testament to(?!\p{L})/giu,
    replacements: {
      natural: ["this proves clearly", "this shows beyond doubt", "this stands as living proof of"],
      casual: ["this proves that", "this shows just how real"],
      academic: ["this furnishes empirical demonstration of", "this provides concrete evidence of"],
      editorial: ["this rings out as proof of", "this underscores"],
      executive: ["this demonstrates", "this proves"]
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
// 4. LANGUAGE DETECTION & PSEUDO-RANDOM NUMBER GENERATOR
// ---------------------------------------------------------------------------

function detectLanguage(text: string): 'it' | 'en' {
  const itIndicators = /(?<!\p{L})(?:di|che|il|la|per|un|in|con|non|ed|ad|del|della|dei|sono|questo|questa|nostro|nostra|anche|come|molto|tutto|stato|più|dobbiamo|svolge|fondamentale|ruolo)(?!\p{L})/giu;
  const enIndicators = /(?<!\p{L})(?:the|and|to|of|in|that|is|for|with|as|at|this|from|by|they|have|from|will|which|their|play|role|crucial|testament|tapestry)(?!\p{L})/giu;

  const itMatches = (text.match(itIndicators) || []).length;
  const enMatches = (text.match(enIndicators) || []).length;

  return itMatches >= enMatches ? 'it' : 'en';
}

export class SimplePRNG {
  private state: number;
  constructor(seed: number = 42) {
    this.state = seed % 2147483647;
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

// ---------------------------------------------------------------------------
// 5. SENTENCE SPLITTING, CADENCE & BURSTINESS ENGINE
// ---------------------------------------------------------------------------

function splitIntoSentences(text: string): string[] {
  const clean = text.replace(/\r\n/g, '\n').trim();
  if (!clean) return [];

  // Protect common abbreviations and numbers
  const protectedText = clean
    .replace(/\b(e\.g\.|i\.e\.|etc\.|dott\.|dott\.ssa|prof\.|ing\.|avv\.|sig\.|sig\.ra|vs\.|vol\.|p\.es\.)/gi, (match) => {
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

/**
 * Cadence sculpting:
 * - Breaks uniform long compound sentences (> 16 words)
 * - Safely splits compound sentences only when both halves form valid clauses
 * - Merges consecutive uniform short sentences to create true length variance
 */
function sculptCadenceAndBurstiness(
  sentences: string[],
  lang: 'it' | 'en',
  mode: HumanizeMode,
  aggression: AggressionLevel,
  prng: SimplePRNG
): string[] {
  const splitPass: string[] = [];
  const barePrepPattern = lang === 'it'
    ? /^(?:di|del|dello|della|dei|degli|delle|a|al|allo|alla|ai|agli|alle|da|dal|dallo|dalla|in|nel|nello|nella|su|sul|sulla|per|con|tra|fra|anche\s+di)\b/i
    : /^(?:of|to|for|with|in|on|at|by|from|also\s+to)\b/i;

  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    const words = s.split(/\s+/).filter(Boolean);

    // If sentence is compound and >= 12 words, split on valid independent clauses
    if (words.length >= 12 && (aggression === 'aggressive' || (aggression === 'medium' && prng.next() > 0.25))) {
      let splitSuccess = false;

      if (lang === 'it') {
        const match = s.match(/,\s+(e|ma|però|tuttavia|mentre|infatti|perché|poiché|dato che)\s+|;\s+/i);
        if (match && match.index !== undefined) {
          const conj = (match[1] || '').toLowerCase();
          const p1 = s.substring(0, match.index).trim();
          let p2 = s.substring(match.index + match[0].length).trim();

          if (p1.split(/\s+/).length >= 5 && p2.split(/\s+/).length >= 5 && !barePrepPattern.test(p2)) {
            p2 = p2.charAt(0).toUpperCase() + p2.slice(1);
            const prefix = (mode === 'casual' || mode === 'editorial')
              ? (conj === 'e' ? 'E ' : (conj === 'ma' ? 'Ma ' : (conj === 'perché' ? 'Il motivo? ' : '')))
              : '';

            splitPass.push(`${p1}.`);
            splitPass.push(`${prefix}${p2}`);
            splitSuccess = true;
          }
        }
      } else {
        const match = s.match(/,\s+(and|but|yet|while|whereas|because|since)\s+|;\s+/i);
        if (match && match.index !== undefined) {
          const conj = (match[1] || '').toLowerCase();
          const p1 = s.substring(0, match.index).trim();
          let p2 = s.substring(match.index + match[0].length).trim();

          if (p1.split(/\s+/).length >= 5 && p2.split(/\s+/).length >= 5 && !barePrepPattern.test(p2)) {
            p2 = p2.charAt(0).toUpperCase() + p2.slice(1);
            const prefix = (mode === 'casual' || mode === 'editorial')
              ? (conj === 'and' ? 'And ' : (conj === 'but' ? 'Yet ' : ''))
              : '';

            splitPass.push(`${p1}.`);
            splitPass.push(`${prefix}${p2}`);
            splitSuccess = true;
          }
        } else if (words.length >= 22) {
          // Split long "X while <verb>ing Y" sentences without comma
          const whileMatch = s.match(/\s+while\s+([a-z]+ing\b.+)/i);
          if (whileMatch && whileMatch.index !== undefined) {
            const p1 = s.substring(0, whileMatch.index).trim();
            const p2 = whileMatch[1].trim();
            if (p1.split(/\s+/).length >= 7 && p2.split(/\s+/).length >= 6) {
              splitPass.push(`${p1}.`);
              splitPass.push(`At the same time, it ends up ${p2}`);
              splitSuccess = true;
            }
          }
        }
      }

      if (!splitSuccess) {
        splitPass.push(s);
      }
    } else {
      splitPass.push(s);
    }
  }

  // Merge pass: combine pairs of uniform medium/short sentences (6-13 words) to boost burstiness variance
  let merged: string[] = splitPass;
  if (splitPass.length >= 3 && aggression !== 'light') {
    merged = [];
    let i = 0;
    while (i < splitPass.length) {
      const curr = splitPass[i];
      const next = splitPass[i + 1];
      if (next) {
        const w1 = curr.split(/\s+/).filter(Boolean).length;
        const w2 = next.split(/\s+/).filter(Boolean).length;
        if (w1 >= 6 && w1 <= 13 && w2 >= 6 && w2 <= 13 && !curr.endsWith('?') && !curr.endsWith('!') && prng.next() > 0.45) {
          const clean1 = curr.replace(/[.]+$/, '').trim();
          const isAcronym = /^[A-Z]{2,}\b/.test(next);
          const lower2 = isAcronym ? next : next.charAt(0).toLowerCase() + next.slice(1);
          const joiner = lang === 'it'
            ? prng.pick(['; ', ', e '])
            : prng.pick(['; ', ', and ']);
          merged.push(`${clean1}${joiner}${lower2}`);
          i += 2;
          continue;
        }
      }
      merged.push(curr);
      i++;
    }
  }

  if (aggression === 'light') {
    return merged;
  }

  // Asymmetric humanization pass: runs even on 1-2 sentence short texts to break robotic symmetry!
  let usedQuotesInPara = false;
  let usedParensInPara = false;

  const asymPass = merged.map((sent, idx) => {
    let s = sent;

    // 1. Break rigid "And X..." starters occasionally for natural asymmetry
    if (idx > 0 && prng.next() > 0.55) {
      if (lang === 'en' && /^And\s+([a-z])/.test(s)) {
        s = s.replace(/^And\s+([a-z])/, (_, ch) => ch.toUpperCase());
      } else if (lang === 'it' && /^E\s+([a-z])/.test(s)) {
        s = s.replace(/^E\s+([a-z])/, (_, ch) => ch.toUpperCase());
      }
    }

    // 2. Break rigid 3-item tricolon lists ("A, B, and C" -> "A and B (plus C)")
    if (lang === 'en') {
      s = s.replace(
        /\b([a-z]{3,18}),\s+([a-z]{3,18}),\s+and\s+([a-z]{3,18})\b/i,
        (_, a, b, c) => prng.pick([`${a} and ${b} (plus ${c})`, `${a}, ${b}, and even ${c}`])
      );
    } else {
      s = s.replace(
        /\b([a-zàèéìòù]{3,18}),\s+([a-zàèéìòù]{3,18})\s+e\s+([a-zàèéìòù]{3,18})\b/i,
        (_, a, b, c) => prng.pick([`${a} e ${b} (oltre a ${c})`, `${a}, ${b} e persino ${c}`])
      );
    }

    // 3. Occasionally inject a natural parenthetical aside on a long sentence (>= 16 words)
    const sWordCount = s.split(/\s+/).filter(Boolean).length;
    if (!usedParensInPara && sWordCount >= 16 && prng.next() > 0.72) {
      const aside = lang === 'en'
        ? prng.pick([' (in practice)', ' (at least in theory)', ' (to be fair)'])
        : prng.pick([' (in pratica)', ' (almeno sulla carta)', ' (a ben vedere)']);
      const clauseComma = lang === 'en'
        ? /,\s+(?=(?:which|while|though|even|yet|in|for|with|when|because|if|namely)\b)/i
        : /,\s+(?=(?:che|mentre|anche|per|con|quando|se|dove)\b)/i;
      if (clauseComma.test(s)) {
        s = s.replace(clauseComma, `${aside}, `);
        usedParensInPara = true;
      }
    }

    // 4. Occasionally add human editorial quotation marks around an abstract/buzzword term (not forced every time)
    if (!usedQuotesInPara && (!usedParensInPara || aggression === 'aggressive') && prng.next() > 0.75) {
      const quoteTargets = lang === 'en'
        ? /\b(progressive|modernity|progress|futuristic|forward-thinking|tradition)\b(?!")/i
        : /\b(progresso|modernità|naturale|normale|tradizione|futuristico)\b(?!")/i;
      if (quoteTargets.test(s) && !s.includes('"')) {
        s = s.replace(quoteTargets, '"$1"');
        usedQuotesInPara = true;
      }
    }

    // 5. Irregular punctuation: occasionally swap a formal semicolon for a colon or period
    if (s.includes('; ') && prng.next() > 0.45) {
      s = s.replace(/;\s+([a-zàèéìòù])/i, (_, ch) =>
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

export function rewriteSyntacticPatterns(
  text: string,
  lang: 'it' | 'en',
  mode: HumanizeMode,
  prng: SimplePRNG
): string {
  let out = text;

  if (lang === 'it') {
    // Unwrap "non si tratta solo di X, ma anche di Y"
    out = out.replace(
      /(?:Tuttavia,\s*)?non\s+si\s+tratta\s+solo\s+di\s+([^,.;]+?),\s*ma\s+(?:anche\s+)?di\s+([^.;]+)\./giu,
      (_, x, y) => prng.pick([
        `Oltre a ${x.trim()}, serve anche ${y.trim()}.`,
        `Non basta ${x.trim()}: serve ${y.trim()}.`
      ])
    );

    // Unwrap shallow trailing gerunds: ", permettendo alle aziende di ottimizzare..."
    const PREP_TO_ART: Record<string, string> = {
      al: 'il ', allo: 'lo ', alla: 'la ', "all'": "l'",
      ai: 'i ', agli: 'gli ', alle: 'le ', a: '', che: ''
    };
    out = out.replace(
      /,\s*(permettendo|consentendo|favorendo|garantendo|assicurando)\s+(alle|agli|alla|allo|all'|ai|al|a|che)?\s*([^,.;]{2,45}?)\s+di\s+([^,.;]+)/giu,
      (_, gerund, prep, target, rest) => {
        const p = prep ? `${prep} ` : '';
        const art = prep ? (PREP_TO_ART[prep.toLowerCase()] ?? '') : '';
        const verb = gerund.toLowerCase() === 'favorendo' ? 'aiuta' : 'permette';
        return prng.pick([
          `: così ${art}${target.trim()} possono ${rest.trim()}`,
          ` e ${verb} ${p}${target.trim()} di ${rest.trim()}`
        ]);
      }
    );

    // Unwrap ", permettendo di <verb>" without leaving dangling "e <gerund>"
    out = out.replace(
      /,\s*(?:permettendo|consentendo)\s+di\s+([^,.;]+?)(?=\s*(?:\.|,|;|$))/giu,
      (_, rest) => {
        const cleanedRest = rest.trim().replace(/\s+e\s+(garantendo|assicurando|favorendo)\b/gi, (_: string, g: string) =>
          g.toLowerCase() === 'favorendo' ? ' e favorisce' : ' e assicura'
        );
        return prng.pick([` per ${cleanedRest}`, ` e aiuta a ${cleanedRest}`]);
      }
    );

    // Replace robotic closing formulas
    out = out.replace(
      /(?:In conclusione|Alla fine),\s*(?:è\s+(?:essenziale|fondamentale|cruciale|indispensabile)\s+adottare\s+un\s+approccio\s+equilibrato\s+e\s+lungimirante\s+per|bisogna\s+adottare\s+un\s+approccio\s+[^,.;]+?\s+per)\s+([^.;]+)\./giu,
      (_, goal) => prng.pick([
        `Serve quindi una linea pratica per ${goal.trim()}.`,
        `Per ${goal.trim()} serve una strategia concreta, non formule generiche.`
      ])
    );

    // Trim repetitive "Tuttavia," / "Inoltre," at start of sentences and capitalize next word
    if (mode !== 'academic') {
      out = out.replace(/(^|[.!?]\s+)(?:Tuttavia|Inoltre|Pertanto),\s+(\p{L})/gu, (_, p, ch) => `${p}${ch.toUpperCase()}`);
    }

    // Compress wordy Italian filler & invert occasional cause-effect
    out = out
      .replace(/\bal fine di\b/giu, 'per')
      .replace(/\ba causa del fatto che\b/giu, 'dato che')
      .replace(/(?<!\p{L})è in grado di\b/giu, 'può')
      .replace(/\bsono in grado di\b/giu, 'possono');

    if (prng.next() > 0.45) {
      out = out.replace(
        /(^|[.!?]\s+)([A-ZÀÈÉÌÒÙ][^.;!?]{10,65}?)\s+perché\s+([^.;!?]{8,65})\./gu,
        (full, lead, effect, cause) => {
          if (/\b(?:solo|proprio|semplicemente|non|soprattutto|anche)$/i.test(effect.trim())) {
            return full;
          }
          const eff = effect.trim().charAt(0).toLowerCase() + effect.trim().slice(1);
          const cau = cause.trim();
          return `${lead}Dato che ${cau}, ${eff}.`;
        }
      );
    }
  } else {
    // English: unwrap "it is not only about X, but also about Y" cleanly
    out = out.replace(
      /(?:(?:However|Still),\s*)?(?:it\s+is|it's)\s+not\s+only\s+(?:about\s+)?([^,.;]+?),\s*but\s+(?:also\s+)?(?:about\s+)?([^.;]+)\./giu,
      (_, x, y) => prng.pick([
        `We need both ${x.trim()} and ${y.trim()}.`,
        `${x.trim().charAt(0).toUpperCase() + x.trim().slice(1)} alone isn't enough; ${y.trim()} matters too.`
      ])
    );

    // English: compress wordy AI filler & invert occasional cause-effect
    out = out
      .replace(/\bin order to\b/gi, 'to')
      .replace(/\bdue to the fact that\b/gi, 'since')
      .replace(/\bis able to\b/gi, 'can')
      .replace(/\bare able to\b/gi, 'can');

    // Invert "X because Y." -> "Since Y, X." (skip when modified by simply/only/just/not)
    if (prng.next() > 0.45) {
      out = out.replace(
        /(^|[.!?]\s+)([A-Z][^.;!?]{10,65}?)\s+because\s+([^.;!?]{8,65})\./g,
        (full, lead, effect, cause) => {
          if (/\b(?:simply|only|just|merely|not|especially|mainly|partly)$/i.test(effect.trim())) {
            return full;
          }
          const eff = effect.trim().charAt(0).toLowerCase() + effect.trim().slice(1);
          const cau = cause.trim();
          return `${lead}Since ${cau}, ${eff}.`;
        }
      );
    }
    out = out.replace(/\bsimply because\b/gi, () => prng.pick(['only because', 'just because']));

    // English: unwrap shallow trailing -ing riders
    out = out.replace(
      /,\s*(allowing|enabling|ensuring|highlighting|underscoring|demonstrating)\s+([^,.;]+)/giu,
      (_, _g, rest) => prng.pick([`; this means ${rest.trim()}`, ` and helps ${rest.trim()}`])
    );
  }

  return out.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}

const IT_SYNONYMS: Record<string, string[]> = {
  processi: ['flussi', 'attività', 'operazioni'],
  efficienza: ['resa', 'produttività', 'rapidità'],
  approccio: ['metodo', 'linea', 'strategia'],
  tecnologia: ['strumentazione', 'digitale', 'infrastruttura'],
  sviluppo: ['crescita', 'avanzamento', 'evoluzione'],
  sistema: ['struttura', 'impianto', 'assetto'],
  modello: ['schema', 'assetto', 'organizzazione'],
  importante: ['rilevante', 'centrale', 'decisivo'],
  fondamentale: ['essenziale', 'determinante', 'basilare'],
  soluzione: ['risposta', 'rimedio', 'opzione'],
  soluzioni: ['risposte', 'alternative', 'strumenti'],
  implementazione: ['adozione', 'messa in opera', 'applicazione'],
  ottimizzare: ['migliorare', 'snellire', 'affinare'],
  migliorare: ['potenziare', 'elevare', 'perfezionare'],
  garantire: ['assicurare', 'offrire', 'mantenere'],
  esperienza: ['pratica', 'vissuto', 'percorso'],
  strumento: ['mezzo', 'risorsa', 'ausilio'],
  strumenti: ['mezzi', 'risorse', 'utility'],
  risultato: ['esito', 'effetto', 'traguardo'],
  risultati: ['esiti', 'effetti', 'numeri'],
  strategia: ['piano', 'linea d\'azione', 'impostazione'],
  innovazione: ['novità', 'cambiamento', 'progresso'],
  complessità: ['difficoltà', 'articolazione', 'nodi'],
  necessario: ['indispensabile', 'richiesto', 'opportuno'],
  utilizzare: ['usare', 'adoperare', 'impiegare'],
  necessariamente: ['per forza', 'automaticamente']
};

const EN_SYNONYMS: Record<string, string[]> = {
  process: ['workflow', 'routine', 'operation'],
  approach: ['method', 'angle', 'strategy'],
  efficiency: ['speed', 'output', 'productivity'],
  system: ['setup', 'framework', 'structure'],
  technology: ['tooling', 'tech', 'stack'],
  important: ['key', 'notable', 'major'],
  significant: ['meaningful', 'notable', 'clear'],
  solution: ['fix', 'answer', 'option'],
  solutions: ['fixes', 'options', 'tools'],
  implementation: ['rollout', 'setup', 'execution'],
  optimize: ['streamline', 'refine', 'tune'],
  improve: ['boost', 'sharpen', 'upgrade'],
  ensure: ['keep', 'make sure', 'maintain'],
  experience: ['practice', 'feel', 'workflow'],
  strategy: ['plan', 'playbook', 'tactic'],
  framework: ['structure', 'model', 'base'],
  performance: ['speed', 'output', 'behavior'],
  essential: ['core', 'needed', 'vital'],
  necessarily: ['automatically', 'always']
};

/**
 * Protects domain/technical nouns in technical contexts, quoted text, and mid-sentence proper nouns
 * from synonym swapping (see DOCUMENTATION.md §4 Step 4).
 * Why: Swapping `modello` -> `schema` or `system` -> `setup` in a technical paragraph corrupts
 * factual precision, whereas generic modifiers (`important`, `necessarily`) are safe to vary.
 */
const DOMAIN_SENSITIVE_TERMS = new Set([
  // Italian technical/domain nouns
  'sistema', 'modello', 'processi', 'tecnologia', 'sviluppo', 'implementazione', 'strategia', 'soluzione', 'soluzioni', 'strumento', 'strumenti',
  // English technical/domain nouns
  'system', 'framework', 'process', 'technology', 'implementation', 'performance', 'strategy', 'solution', 'solutions', 'approach'
]);

function isTechnicalOrSpecificContext(text: string): boolean {
  // Detect acronyms/uppercase tokens, numbers/units, backticks, or technical/academic markers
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

export function diversifyRepeatedWords(text: string, lang: 'it' | 'en', prng: SimplePRNG): string {
  const dict = lang === 'it' ? IT_SYNONYMS : EN_SYNONYMS;
  const counts = new Map<string, number>();
  const technical = isTechnicalOrSpecificContext(text);

  return text.replace(/\b(\p{L}{5,})\b/gu, (word, _g, offset: number) => {
    const key = word.toLowerCase();
    const n = (counts.get(key) || 0) + 1;
    counts.set(key, n);

    if (n >= 2 && dict[key]) {
      // Protect technical/domain nouns in technical contexts, quoted words, and mid-sentence proper nouns
      if (technical && DOMAIN_SENSITIVE_TERMS.has(key)) return word;
      if (isInsideQuotes(text, offset)) return word;
      const prevChar = offset > 0 ? text[offset - 1] : '';
      if (/^[A-Z\xC0-\xDF]/u.test(word) && prevChar === ' ' && offset > 2 && !/[.!?]\s$/.test(text.slice(offset - 2, offset))) {
        return word;
      }

      const replacement = prng.pick(dict[key]);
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
  let out = text;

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
    // Italian feminine nouns that must take "una" (or "un'" before vowel) instead of "un"
    out = out.replace(
      /\b([Uu]n)\s+(visione|strategia|soluzione|risposta|struttura|prospettiva|linea|scelta|sfida|gamma|serie|metodologia|gestione|configurazione|architettura|infrastruttura|organizzazione|alternativa|opzione|attività|esperienza|evoluzione|innovazione|opportunità)\b/g,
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
      /\b([Uu]na)\s+(metodo|approccio|quadro|piano|sistema|modello|percorso|risultato|cambiamento|passaggio|assetto|impianto|esito|ecosistema|ambiente|strumento|sviluppo|schema|scenario|sguardo)\b/g,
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
      /\b([Ii]l)\s+(approccio|impianto|assetto|esito|impatto|avanzamento|ecosistema|ambiente|elemento)\b/g,
      (_, art, noun) => `${art.charAt(0) === 'I' ? "L'" : "l'"}${noun}`
    );
    out = out.replace(
      /\b([Ii]l)\s+(sviluppo|strumento|schema|scenario|sguardo)\b/g,
      (_, art, noun) => `${art.charAt(0) === 'I' ? 'Lo' : 'lo'} ${noun}`
    );
    out = out.replace(
      /\b([Uu]n)\s+(sviluppo|strumento|schema|scenario|sguardo)\b/g,
      (_, art, noun) => `${art.charAt(0) === 'U' ? 'Uno' : 'uno'} ${noun}`
    );
  }

  return out;
}

function applyStyleFormulas(text: string, lang: 'it' | 'en', mode: HumanizeMode): string {
  let res = text;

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
        .replace(/\bnon vi è\b/gi, "non c'è")
        .replace(/\bvi sono\b/gi, "ci sono")
        .replace(/\bpoiché\b/gi, "dato che")
        .replace(/\bpertanto\b/gi, "quindi")
        .replace(/\baffinché\b/gi, "in modo che");
    }
  }

  res = fixGrammarAndArticles(res, lang);

  // Clean double spaces, em dashes, or clumsy punctuation, and ensure sentence-start capitalization
  res = res
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/\.\s*,+/g, '.')
    .replace(/\.{2,}/g, '.')
    .replace(/,\s*,/g, ',')
    .replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, p, ch) => `${p}${ch.toUpperCase()}`);

  return res.trim();
}

// ---------------------------------------------------------------------------
// 7. MASTER LOCAL PRECISION ENGINE
// ---------------------------------------------------------------------------

function applyFallbackHumanVariation(
  text: string,
  lang: 'it' | 'en',
  prng: SimplePRNG
): string {
  let out = text;

  const swaps: Array<[RegExp, string[]]> = lang === 'it'
    ? [
        [/\bmolto\b/giu, ['davvero', 'parecchio']],
        [/\bperché\b/giu, ['dato che', 'visto che']],
        [/\bquindi\b/giu, ['perciò', 'così']],
        [/\btuttavia\b/giu, ['però', 'ma']],
        [/\bspesso\b/giu, ['di frequente', 'spesse volte']],
        [/\bsolo\b/giu, ['giusto', 'soltanto']],
        [/\boggi\b/giu, ['adesso', 'di questi tempi']],
        [/\bimportante\b/giu, ['centrale', 'rilevante']],
        [/\bsemplice\b/giu, ['diretto', 'chiaro']],
        [/\bpiccoli\b/giu, ['brevi', 'corti']],
        [/\bpiccolo\b/giu, ['breve', 'corto']],
      ]
    : [
        [/\bvery\b/gi, ['quite', 'pretty']],
        [/\bbecause\b/gi, ['since', 'as']],
        [/\btherefore\b/gi, ['so', 'which means']],
        [/\bhowever\b/gi, ['though', 'still']],
        [/\boften\b/gi, ['usually', 'a lot of the time']],
        [/\bonly\b/gi, ['just']],
        [/\bcurrently\b/gi, ['right now', 'at the moment']],
        [/\bimportant\b/gi, ['key', 'major']],
        [/\bsimple\b/gi, ['plain', 'direct']],
        [/\bquickly\b/gi, ['fast']],
        [/\bmany\b/gi, ['plenty of', 'a lot of']],
        [/\bhelps\b/gi, ['lets']],
      ];

  let changes = 0;
  for (const [pat, alts] of swaps) {
    if (pat.test(out)) {
      out = out.replace(pat, (m) => {
        changes++;
        const rep = prng.pick(alts);
        return /^[A-Z\xC0-\xDF]/u.test(m) ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
      });
      if (changes >= 3) break;
    }
  }

  // If still unchanged, allow 1st occurrence synonym swap from IT_SYNONYMS / EN_SYNONYMS (respecting technical terms)
  if (out.trim() === text.trim()) {
    const dict = lang === 'it' ? IT_SYNONYMS : EN_SYNONYMS;
    const technical = isTechnicalOrSpecificContext(out);
    let swapped = false;
    out = out.replace(/\b(\p{L}{5,})\b/gu, (word, _g, offset: number) => {
      if (swapped) return word;
      const key = word.toLowerCase();
      if (dict[key]) {
        if (technical && DOMAIN_SENSITIVE_TERMS.has(key)) return word;
        if (isInsideQuotes(out, offset)) return word;
        swapped = true;
        const rep = prng.pick(dict[key]);
        return /^[A-Z\xC0-\xDF]/u.test(word) ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
      }
      return word;
    });
  }

  return out;
}

function runSingleLocalPass(
  paragraph: string,
  lang: 'it' | 'en',
  mode: HumanizeMode,
  aggression: AggressionLevel,
  prng: SimplePRNG
): string {
  const baseRules = lang === 'it' ? ITALIAN_RULES : ENGLISH_RULES;
  const lexiconRules = (lang === 'it' ? ITALIAN_AI_LEXICON : ENGLISH_AI_LEXICON).map(entry => ({
    pattern: entry.pattern,
    replacements: entry.alternatives
  }));
  const rules = [...lexiconRules, ...baseRules];

  // Step 1: Syntactic AI Pattern Deconstructor
  let transformed = rewriteSyntacticPatterns(paragraph, lang, mode, prng);

  // Step 2: Execute Pattern & Cliché Transformations
  for (const rule of rules) {
    transformed = transformed.replace(rule.pattern, (matched) => {
      const candidates: string[] = (rule.replacements as any)[mode] || rule.replacements.natural;
      let chosen: string = prng.pick(candidates) || '';

      if (/^[A-Z\xC0-\xDF]/u.test(matched.trim())) {
        chosen = chosen.charAt(0).toUpperCase() + chosen.slice(1);
      }
      return chosen;
    });
  }

  // Step 3: Sentence Segmentation & Cadence Sculpting (works on 10+ word texts to break symmetry)
  const sentences = splitIntoSentences(transformed);
  if (sentences.length === 0) return transformed;

  const wordCount = transformed.split(/\s+/).filter(Boolean).length;
  const burstySentences = (wordCount >= 10 && aggression !== 'light')
    ? sculptCadenceAndBurstiness(sentences, lang, mode, aggression, prng)
    : sentences;

  // Step 5: Reassemble, Diversify Repeated Vocabulary & Polish
  let assembled = burstySentences.join(' ');
  if (wordCount >= 18) {
    assembled = diversifyRepeatedWords(assembled, lang, prng);
  }
  if (assembled.trim() === paragraph.trim() && wordCount >= 4) {
    assembled = applyFallbackHumanVariation(assembled, lang, prng);
  }
  assembled = applyStyleFormulas(assembled, lang, mode);

  return assembled;
}

export function localPrecisionHumanize(
  text: string,
  options: LocalEngineOptions = {}
): string {
  const input = (text || '').trim();
  if (!input) return '';

  const {
    mode = 'natural',
    aggression = 'medium',
    seed = 42
  } = options;

  const lang = detectLanguage(input);
  const paragraphs = input.split(/\n\s*\n/).filter(p => p.trim().length > 0);

  // Compare two independent seeds on the ORIGINAL paragraph (never chain pass 2 onto pass 1)
  const processedParagraphs = paragraphs.map((p, idx) => {
    const cleanP = p.trim();
    const bestText = runSingleLocalPass(cleanP, lang, mode, aggression, new SimplePRNG(seed + idx * 17));
    if (aggression !== 'light' && cleanP.split(/\s+/).length >= 18) {
      const bestScore = detectHumanity(bestText).humanScore;
      const altText = runSingleLocalPass(cleanP, lang, mode, aggression, new SimplePRNG(seed + idx * 31 + 99));
      const altScore = detectHumanity(altText).humanScore;
      if (altScore > bestScore) {
        return altText;
      }
    }
    return bestText;
  });

  return processedParagraphs.join('\n\n');
}
