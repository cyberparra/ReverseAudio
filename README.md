# 🛸 Audio Reverser - Mission Control Audio Lab

Web app per registrare e invertire audio in tempo reale con visualizzazione delle forme d'onda. Design futuristico in stile dashboard di missioni spaziali.

![Audio Reverser](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Caratteristiche

- 🎙️ **Registrazione Audio**: Registra audio direttamente dal microfono del dispositivo
- 🔄 **Inversione Audio**: Inverte automaticamente l'audio registrato o caricato
- 📊 **Visualizzazione Forme d'Onda**: Mostra le forme d'onda reali con Canvas API
- 📁 **Caricamento File**: Carica file audio già invertiti per ripristinarli
- 🔐 **Crittografia AES-256**: Proteggi i tuoi audio con password (Web Crypto API)
- 📤 **Condivisione**: Condividi o scarica i file audio elaborati
- 📱 **Responsive**: Perfettamente adattabile per smartphone e tablet
- 🌌 **Tema Spaziale**: Design dark futuristico stile missioni spaziali

## 🚀 Come Usare

### Opzione 1: Apertura Diretta
1. Apri semplicemente il file `index.html` nel tuo browser

### Opzione 2: Server Locale
```bash
# Usando Python
python -m http.server 8000

# Usando Node.js
npx serve .

# Usando live-server
npx live-server
```

Poi vai su `http://localhost:8000`

## 📁 Struttura File

```
audio-reverser/
│
├── index.html          # Struttura HTML principale
├── style.css           # Stili CSS tema spaziale
├── script.js           # Logica JavaScript e Web Audio API
├── package.json        # Metadati del progetto
└── README.md          # Questo file
```

## 🎯 Funzionalità Principali

### 1. Registrazione Audio
- Clicca su "Inizia Registrazione" per catturare audio
- Timer visibile durante la registrazione
- Animazione waveform in tempo reale
- Clicca di nuovo per terminare

### 2. Inversione Audio
- L'audio viene automaticamente invertito dopo la registrazione
- Visualizzazione di entrambe le forme d'onda (originale e invertito)
- Player audio integrati per ascoltare i risultati

### 3. Ripristino Audio
- Carica un file audio già invertito
- Verrà automaticamente ripristinato all'originale
- Utile per decifrare messaggi audio invertiti

### 4. Condivisione
- Usa il pulsante "Trasmetti Audio" per condividere
- Su dispositivi mobile: condivisione nativa
- Su desktop: download automatico del file WAV

### 5. Protezione con Password 🔐
- Attiva il checkbox "Proteggi con Password"
- Inserisci una password (minimo 6 caratteri)
- L'audio verrà criptato con AES-256-GCM
- Il file scaricato avrà estensione `.encrypted`
- **Importante**: Condividi la password separatamente (WhatsApp, email, ecc.)
- **Sicurezza**: Quando la crittografia è attiva, il download dai player audio è disabilitato
- **Download Protetto**: Usa SOLO il pulsante "Trasmetti Audio" per scaricare il file criptato

### 6. Decrittazione File Protetti
- Carica un file `.encrypted`
- Apparirà automaticamente una finestra per inserire la password
- Inserisci la password corretta per decifrare
- L'audio verrà ripristinato e potrai ascoltarlo
- I player audio permettono l'ascolto ma non il download diretto quando protetto

## 🛠️ Tecnologie Utilizzate

- **HTML5**: Struttura semantica
- **CSS3**: Animazioni, gradients, effetti glow
- **JavaScript ES6+**: Funzionalità moderne
- **Web Audio API**: Elaborazione audio in tempo reale
- **MediaRecorder API**: Registrazione dal microfono
- **Canvas API**: Visualizzazione forme d'onda
- **Web Share API**: Condivisione nativa su mobile
- **Web Crypto API**: Crittografia AES-256-GCM con PBKDF2

## 🌐 Compatibilità Browser

| Browser | Versione Minima | Supporto |
|---------|----------------|----------|
| Chrome  | 60+            | ✅ Completo |
| Firefox | 55+            | ✅ Completo |
| Safari  | 11+            | ✅ Completo |
| Edge    | 79+            | ✅ Completo |

## 📝 Note Tecniche

### Web Audio API
L'app utilizza la Web Audio API per:
- Decodificare file audio
- Invertire i sample audio
- Generare file WAV
- Analizzare forme d'onda

### MediaRecorder API
Richiede permessi del microfono:
- Prompt automatico al primo utilizzo
- Supporto per diversi codec audio
- Conversione automatica in WAV

### Canvas API
Visualizzazione forme d'onda:
- Rendering ad alta risoluzione (2x pixel ratio)
- Effetti glow con shadow blur
- Animazioni fluide

### Web Crypto API (Crittografia)
Sistema di protezione audio:
- **Algoritmo**: AES-256-GCM (Advanced Encryption Standard)
- **Key Derivation**: PBKDF2 con 100.000 iterazioni
- **Hash**: SHA-256
- **Sicurezza**: Ogni file ha salt e IV casuali unici
- **Marker**: File criptati iniziano con "ENCR" (0x454E4352)
- **Privacy**: Tutta la crittografia avviene nel browser (zero server)

**Come funziona la crittografia:**
1. Password utente → PBKDF2 → Chiave AES-256
2. Salt casuale (16 byte) + IV casuale (12 byte)
3. Audio criptato con AES-GCM
4. File finale: [ENCR][SALT][IV][DATI_CRIPTATI]

**Sicurezza:**
- Password minimo 6 caratteri (consigliato 12+)
- Salt e IV casuali prevengono attacchi rainbow table
- AES-GCM fornisce autenticazione dei dati
- Se perdi la password, il file è irrecuperabile (by design)
- **Protezione Download**: Attributo `controlsList="nodownload"` previene download accidentale non criptato dai player audio
- **Download Controllato**: Solo il pulsante dedicato "Trasmetti Audio" può esportare il file `.encrypted`

## 👨‍💻 Crediti

**Creato da**: [Adriano Parracciani](https://www.adrianoparracciani.it/) aka **cyberparra**

## 📄 Licenza

MIT License - Sentiti libero di usare questo progetto per scopi personali o commerciali.

## 🤝 Contributi

Questo progetto è stato creato come dimostrazione. Per suggerimenti o miglioramenti, contatta l'autore tramite il sito web.

---

**© 2025 Adriano Parracciani (cyberparra)**
