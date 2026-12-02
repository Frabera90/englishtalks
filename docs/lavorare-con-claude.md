# Come lavorare con Claude su questo progetto (sprecando pochi token)

## Regole
1. **La memoria sta nei file, non nella chat.**
   - Le decisioni vanno in `CLAUDE.md` o in `docs/validazione/scoreboard.md`, sezione "Decisioni prese".
   - Ogni sessione nuova parte da lì e non serve rispiegare niente.
2. **Una sessione per filone**: social, vendite e tutor, tecnica. Le sessioni lunghe che mescolano tutto costano di più e perdono il filo.
3. **Messaggio iniziale corto:** "Leggi CLAUDE.md e [il file del filone]. Oggi facciamo X."
4. **Sonnet per il lavoro ripetitivo:** post, bozze di messaggi, aggiornamento dei numeri. **Opus** solo per strategia, pacchetti della stagione e bug difficili.
5. **Non incollare testi lunghi:** se il materiale è già nel repository, basta indicare il file.
6. **A fine sessione:** "Aggiorna CLAUDE.md e scoreboard con quello che abbiamo deciso, poi fai commit."

## Mappa dei file
| File | Quando leggerlo |
|---|---|
| `CLAUDE.md` | Sempre (lo legge da solo) |
| `docs/validazione/piano-30-giorni.md` | Vendite, tutor, marketing, decisioni |
| `docs/validazione/scoreboard.md` | Ogni lunedì e per ogni decisione |
| `docs/metodo-e-programma.md` | Prodotto, programma, Open Talk |
| `docs/art-direction-social.md` + skill `english-talks-social` | Social |

## Strumenti consigliati (installarne pochi)
- **Connettori già disponibili:**
  - Notion: CRM per tutor, partnership e Lista 100;
  - Gmail: bozze di messaggi, l'invio lo fate voi;
  - Brevo: email;
  - Vercel: deploy;
  - Canva.
- **Buffer, con il suo server MCP ufficiale:** serve per programmare e pubblicare su Instagram e LinkedIn dalla chat. Da collegare quando le pagine esistono. Il codice prevede già `BUFFER_ACCESS_TOKEN`.
- **`coreyhaines31/marketingskills`** (GitHub): skill di marketing per Claude Code. Da copiare **solo 3–4 skill** in `.claude/skills/` (contesto prodotto, copywriting, email e referral), non tutto il pacchetto, perché ogni skill installata occupa spazio.
- **Attività programmate di Claude:** ogni lunedì mattina un riepilogo dei numeri e dei prossimi passi.
- **Da evitare per ora:** sistemi di project management per sviluppo software come CCPM. Sono pensati per spedire codice, non per validare un servizio in 30 giorni; un file di attività e lo scoreboard bastano.
