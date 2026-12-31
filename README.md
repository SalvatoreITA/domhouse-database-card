# 🗄️ DomHouse Database Card

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://github.com/hacs/integration)
[![version](https://img.shields.io/badge/version-v1.0.1-blue.svg)](https://github.com/SalvatoreITA/domhouse-database-card/releases)
[![license](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
[![maintainer](https://img.shields.io/badge/maintainer-Salvatore_Lentini_--_DomHouse.it-green.svg)](https://www.domhouse.it)

## 📖 Descrizione

Card Lovelace per il custom component **[Centro Controllo Database](https://github.com/SalvatoreITA/Centro-Controllo-Database)**: dimensione del database, limite, storico, programmazione e repack in una card compatta.

![Anteprima della card](images/preview.png)

## ✨ Caratteristiche

- **Dimensione** del database e quanto cresce al giorno, a colpo d'occhio.
- **Database animato** e cerchio del limite: verde, arancio dal 70%, rosso dal 90%.
- **Ultimo repack, prossimo repack e giorni al limite** sempre visibili.
- **Pulsanti in basso** che aprono un pannello alla volta:
  - **Repack**: prima, dopo, spazio recuperato, durata ed esito. *Repack adesso* chiede conferma.
  - **Statistiche**: grafico dello storico, medie e numero di repack.
  - **Programma**: ora, giorni, intervallo minimo e dimensione massima.
  - **Impostazioni**: giorni da mantenere, notifiche e reset delle statistiche.
- **Si configura da sola**: trova tutte le entità, anche se le hai rinominate.
- **Editor grafico**, senza scrivere YAML.
- **Tema chiaro e scuro**: usa i colori del tuo tema.
- **Italiano e inglese**, in base alla lingua di Home Assistant.
- **Nessuna dipendenza**: non servono altre card.

## 📋 Requisiti

Serve il custom component **[Centro Controllo Database](https://github.com/SalvatoreITA/Centro-Controllo-Database)**.

## 📦 Installazione

### Opzione A — HACS (consigliata)

1. In HACS apri il menu **⋮ → Repository personalizzati**.
2. Incolla `https://github.com/SalvatoreITA/domhouse-database-card`, tipo **Dashboard**, poi **Aggiungi**.
3. Cerca **DomHouse Database Card** e scaricala.
4. Ricarica la pagina del browser (**Ctrl + F5**).

### Opzione B — Manuale

1. Copia `domhouse-database-card.js` nella cartella `config/www/`.
2. Vai in **Impostazioni → Plance → ⋮ → Risorse** e aggiungi:
   - URL: `/local/domhouse-database-card.js?v=1.0.1`
   - Tipo: **Modulo JavaScript**
3. Ricarica la pagina del browser (**Ctrl + F5**).

> ℹ️ Se non vedi la voce **Risorse**, attiva la **Modalità avanzata** nel tuo profilo utente.

## ⚙️ Configurazione

Modifica la plancia → **Aggiungi scheda** → cerca **DomHouse Database Card**. Non devi scegliere nessuna entità.

In YAML:

```yaml
type: custom:domhouse-database-card
title: Database
pannello_aperto: nessuno
chart_days: 14
```

| Opzione | Obbligatoria | Default | Descrizione |
| ----- | ----- | ----- | ----- |
| `title` | No | `Database` | Titolo della card. |
| `entity` | No | trovata da sola | Il sensore *Dimensione database*. |
| `pannello_aperto` | No | `nessuno` | Pannello aperto all'avvio: `nessuno`, `repack`, `stats`, `sched` (programma), `settings` (impostazioni). |
| `chart_days` | No | `14` | Giorni mostrati nel grafico, da 7 a 30. |

Toccando un valore si apre il dettaglio dell'entità.

## 🔧 Problemi comuni

- **"Custom element doesn't exist"**: la risorsa non è caricata. Ricarica con **Ctrl + F5** e controlla che sia presente in **Risorse**.
- **"Entità di Centro Controllo Database non trovate"**: installa e configura prima Centro Controllo Database.
- **Il grafico è vuoto**: si riempie un giorno alla volta, alle 23:59. Servono almeno due giorni.
- **Il cerchio mostra "nessun limite"**: imposta la *Dimensione massima* nel pannello Programma.
- **Vedo ancora la versione vecchia dopo un aggiornamento**: svuota la cache del browser o dell'app. Con l'installazione manuale cambia anche il numero dopo `?v=`.

## ☕ Supporta il Progetto

Ogni piccolo supporto fa un'enorme differenza: mi aiuta a mantenere vivo l'entusiasmo e mi stimola a creare e condividere nuove soluzioni per la community. Grazie di cuore per il tuo aiuto! 🚀

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/salvatore_dh)

## 📄 Licenza

Distribuita con licenza [MIT](LICENSE).

## ❤️ Crediti
Sviluppato da [Salvatore Lentini - DomHouse.it](https://www.domhouse.it)
