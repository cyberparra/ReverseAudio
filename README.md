# 🛸 Audio Reverser - Mission Control Audio Lab

Web app per registrare e invertire audio in tempo reale con visualizzazione delle forme d'onda. Design futuristico in stile dashboard di missioni spaziali.

![Audio Reverser](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Caratteristiche

- 🎙️ **Registrazione Audio**: Registra audio direttamente dal microfono del dispositivo
- 🔄 **Inversione Audio**: Inverte automaticamente l'audio registrato o caricato
- 📊 **Visualizzazione Forme d'Onda**: Mostra le forme d'onda reali con Canvas API
- 📁 **Caricamento File**: Carica file audio già invertiti per ripristinarli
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

## 🛠️ Tecnologie Utilizzate

- **HTML5**: Struttura semantica
- **CSS3**: Animazioni, gradients, effetti glow
- **JavaScript ES6+**: Funzionalità moderne
- **Web Audio API**: Elaborazione audio in tempo reale
- **MediaRecorder API**: Registrazione dal microfono
- **Canvas API**: Visualizzazione forme d'onda
- **Web Share API**: Condivisione nativa su mobile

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

## 👨‍💻 Crediti

**Creato da**: [Adriano Parracciani](https://www.adrianoparracciani.it/) aka **cyberparra**

## 📄 Licenza

MIT License - Sentiti libero di usare questo progetto per scopi personali o commerciali.

## 🤝 Contributi

Questo progetto è stato creato come dimostrazione. Per suggerimenti o miglioramenti, contatta l'autore tramite il sito web.

---

**© 2025 Adriano Parracciani (cyberparra)**
