let mediaRecorder;
let audioChunks = [];
let isRecording = false;
let originalBlob = null;
let reversedBlob = null;
let recordingStartTime;
let timerInterval;
let encryptionEnabled = false;
let encryptionPassword = null;

const recordBtn = document.getElementById('recordBtn');
const recordText = document.getElementById('recordText');
const fileInput = document.getElementById('fileInput');
const shareBtn = document.getElementById('shareBtn');
const status = document.getElementById('status');
const originalPlayer = document.getElementById('originalPlayer');
const reversedPlayer = document.getElementById('reversedPlayer');
const originalAudio = document.getElementById('originalAudio');
const reversedAudio = document.getElementById('reversedAudio');
const recordingWaveformContainer = document.getElementById('recordingWaveformContainer');
const timer = document.getElementById('timer');
const encryptCheckbox = document.getElementById('encryptCheckbox');
const passwordInput = document.getElementById('passwordInput');
const passwordContainer = document.getElementById('passwordContainer');
const decryptPasswordInput = document.getElementById('decryptPasswordInput');
const decryptModal = document.getElementById('decryptModal');
const decryptBtn = document.getElementById('decryptBtn');
const cancelDecryptBtn = document.getElementById('cancelDecryptBtn');
const helpToggle = document.getElementById('helpToggle');
const helpContent = document.getElementById('helpContent');

// Canvas per le forme d'onda
const originalWaveformCanvas = document.getElementById('originalWaveform');
const reversedWaveformCanvas = document.getElementById('reversedWaveform');

// ========== HELP TOGGLE ==========

helpToggle.addEventListener('click', () => {
    helpContent.classList.toggle('show');
    if (helpContent.classList.contains('show')) {
        helpToggle.innerHTML = '<span class="icon">✖️</span><span>Chiudi Guida</span>';
    } else {
        helpToggle.innerHTML = '<span class="icon">❓</span><span>Guida Uso</span>';
    }
});

// ========== CRYPTO UTILITIES ==========

// Deriva una chiave crittografica dalla password
async function deriveKey(password, salt) {
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);
    
    const keyMaterial = await window.crypto.subtle.importKey(
        'raw',
        passwordBuffer,
        'PBKDF2',
        false,
        ['deriveBits', 'deriveKey']
    );
    
    return window.crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt: salt,
            iterations: 100000,
            hash: 'SHA-256'
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );
}

// Cripta un array buffer
async function encryptData(data, password) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(password, salt);
    
    const encryptedData = await window.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        data
    );
    
    // Combina salt + iv + dati criptati
    const result = new Uint8Array(salt.length + iv.length + encryptedData.byteLength);
    result.set(salt, 0);
    result.set(iv, salt.length);
    result.set(new Uint8Array(encryptedData), salt.length + iv.length);
    
    return result.buffer;
}

// Decripta un array buffer
async function decryptData(encryptedBuffer, password) {
    const data = new Uint8Array(encryptedBuffer);
    
    // Estrai salt, iv e dati criptati
    const salt = data.slice(0, 16);
    const iv = data.slice(16, 28);
    const encryptedData = data.slice(28);
    
    const key = await deriveKey(password, salt);
    
    try {
        const decryptedData = await window.crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: iv },
            key,
            encryptedData
        );
        return decryptedData;
    } catch (error) {
        throw new Error('Password errata o file corrotto');
    }
}

// Controlla se un file è criptato (cerca marker magico)
function isEncrypted(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    // Controlla se il file inizia con il marker "ENCR" (0x454E4352)
    if (arrayBuffer.byteLength < 4) return false;
    return view.getUint32(0, false) === 0x454E4352;
}

// Aggiungi marker di file criptato
function addEncryptionMarker(encryptedData) {
    const marker = new Uint8Array([0x45, 0x4E, 0x43, 0x52]); // "ENCR"
    const result = new Uint8Array(marker.length + encryptedData.byteLength);
    result.set(marker, 0);
    result.set(new Uint8Array(encryptedData), marker.length);
    return result.buffer;
}

// Rimuovi marker di file criptato
function removeEncryptionMarker(data) {
    const view = new Uint8Array(data);
    return view.slice(4).buffer;
}

// Funzione per disegnare la forma d'onda
function drawWaveform(canvas, audioBuffer) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.offsetWidth * 2;
    const height = canvas.height = canvas.offsetHeight * 2;
    
    ctx.clearRect(0, 0, width, height);
    
    const data = audioBuffer.getChannelData(0);
    const step = Math.ceil(data.length / width);
    const amp = height / 2;
    
    ctx.fillStyle = 'rgba(74, 144, 226, 0.1)';
    ctx.strokeStyle = '#4a90e2';
    ctx.lineWidth = 2;
    
    ctx.beginPath();
    ctx.moveTo(0, amp);
    
    for (let i = 0; i < width; i++) {
        let min = 1.0;
        let max = -1.0;
        
        for (let j = 0; j < step; j++) {
            const datum = data[(i * step) + j];
            if (datum < min) min = datum;
            if (datum > max) max = datum;
        }
        
        const y1 = (1 + min) * amp;
        const y2 = (1 + max) * amp;
        
        ctx.lineTo(i, y1);
    }
    
    ctx.lineTo(width, amp);
    
    for (let i = width - 1; i >= 0; i--) {
        let min = 1.0;
        let max = -1.0;
        
        for (let j = 0; j < step; j++) {
            const datum = data[(i * step) + j];
            if (datum < min) min = datum;
            if (datum > max) max = datum;
        }
        
        const y2 = (1 + max) * amp;
        ctx.lineTo(i, y2);
    }
    
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // Aggiungi effetto glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#4a90e2';
    ctx.stroke();
}

// Funzione per mostrare lo stato
function showStatus(message, type = 'info') {
    status.textContent = message;
    status.className = `status show ${type}`;
    setTimeout(() => {
        status.classList.remove('show');
    }, 3000);
}

// ========== ENCRYPTION UI HANDLERS ==========

// Aggiorna i controlli audio in base allo stato di crittografia
function updateAudioControls() {
    if (encryptionEnabled) {
        // Rimuovi attributo controlsList per disabilitare download
        originalAudio.setAttribute('controlsList', 'nodownload');
        reversedAudio.setAttribute('controlsList', 'nodownload');
        // Aggiungi classe per stile visivo
        originalPlayer.classList.add('no-download');
        reversedPlayer.classList.add('no-download');
    } else {
        // Riabilita download
        originalAudio.removeAttribute('controlsList');
        reversedAudio.removeAttribute('controlsList');
        originalPlayer.classList.remove('no-download');
        reversedPlayer.classList.remove('no-download');
    }
}

// Gestisci checkbox crittografia
encryptCheckbox.addEventListener('change', (e) => {
    encryptionEnabled = e.target.checked;
    passwordContainer.style.display = encryptionEnabled ? 'block' : 'none';
    if (!encryptionEnabled) {
        passwordInput.value = '';
        encryptionPassword = null;
    }
    // Aggiorna controlli audio
    updateAudioControls();
});

// Salva password quando l'utente la inserisce
passwordInput.addEventListener('input', (e) => {
    encryptionPassword = e.target.value;
});

// Gestisci decrittazione
decryptBtn.addEventListener('click', async () => {
    const password = decryptPasswordInput.value;
    if (!password) {
        showStatus('⚠ Inserisci la password', 'error');
        return;
    }
    
    decryptModal.classList.remove('show');
    decryptPasswordInput.value = '';
    
    // Prosegui con la decrittazione
    await processEncryptedFile(password);
});

cancelDecryptBtn.addEventListener('click', () => {
    decryptModal.classList.remove('show');
    decryptPasswordInput.value = '';
    fileInput.value = '';
});

// Funzione per aggiornare il timer
function updateTimer() {
    const elapsed = Date.now() - recordingStartTime;
    const seconds = Math.floor(elapsed / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    timer.textContent = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Registrazione audio
recordBtn.addEventListener('click', async () => {
    if (!isRecording) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder = new MediaRecorder(stream);
            audioChunks = [];

            mediaRecorder.ondataavailable = (event) => {
                audioChunks.push(event.data);
            };

            mediaRecorder.onstop = async () => {
                originalBlob = new Blob(audioChunks, { type: 'audio/wav' });
                await reverseAudio(originalBlob);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            isRecording = true;
            recordBtn.classList.add('recording');
            recordText.textContent = 'Termina Registrazione';
            recordingWaveformContainer.classList.add('show');
            timer.classList.add('show');
            recordingStartTime = Date.now();
            timerInterval = setInterval(updateTimer, 100);
            showStatus('◈ Registrazione Attiva ◈', 'info');
        } catch (error) {
            showStatus('⚠ Errore Accesso Microfono', 'error');
            console.error(error);
        }
    } else {
        mediaRecorder.stop();
        isRecording = false;
        recordBtn.classList.remove('recording');
        recordText.textContent = 'Inizia Registrazione';
        recordingWaveformContainer.classList.remove('show');
        timer.classList.remove('show');
        clearInterval(timerInterval);
        showStatus('◈ Elaborazione In Corso ◈', 'info');
    }
});

// Carica file audio
let pendingEncryptedFile = null;

fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
        const arrayBuffer = await file.arrayBuffer();
        
        // Controlla se il file è criptato
        if (isEncrypted(arrayBuffer)) {
            pendingEncryptedFile = arrayBuffer;
            decryptModal.classList.add('show');
            decryptPasswordInput.focus();
        } else {
            // File non criptato, procedi normalmente
            showStatus('◈ Ripristino Audio ◈', 'info');
            await reverseAudio(file, true);
        }
    }
});

// Processa file criptato con password
async function processEncryptedFile(password) {
    try {
        showStatus('◈ Decrittazione In Corso ◈', 'info');
        
        const encryptedData = removeEncryptionMarker(pendingEncryptedFile);
        const decryptedData = await decryptData(encryptedData, password);
        const decryptedBlob = new Blob([decryptedData], { type: 'audio/wav' });
        
        showStatus('◈ Ripristino Audio ◈', 'info');
        await reverseAudio(decryptedBlob, true);
        
        pendingEncryptedFile = null;
    } catch (error) {
        showStatus('⚠ Password Errata', 'error');
        console.error(error);
        fileInput.value = '';
    }
}

// Funzione per invertire l'audio
async function reverseAudio(blob, isReversed = false) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const arrayBuffer = await blob.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

        // Inverti i canali audio
        const reversedBuffer = audioContext.createBuffer(
            audioBuffer.numberOfChannels,
            audioBuffer.length,
            audioBuffer.sampleRate
        );

        for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
            const channelData = audioBuffer.getChannelData(channel);
            const reversedData = reversedBuffer.getChannelData(channel);
            
            for (let i = 0; i < channelData.length; i++) {
                reversedData[i] = channelData[channelData.length - 1 - i];
            }
        }

        // Converti il buffer invertito in blob
        const wav = audioBufferToWav(reversedBuffer);
        const resultBlob = new Blob([wav], { type: 'audio/wav' });

        if (isReversed) {
            // Se stiamo ripristinando un audio invertito
            originalBlob = resultBlob;
            originalAudio.src = URL.createObjectURL(resultBlob);
            originalPlayer.classList.add('show');
            reversedPlayer.classList.remove('show');
            
            // Disegna forma d'onda
            drawWaveform(originalWaveformCanvas, reversedBuffer);
            
            showStatus('✓ Audio Ripristinato', 'success');
        } else {
            // Se stiamo invertendo un audio normale
            reversedBlob = resultBlob;
            originalAudio.src = URL.createObjectURL(blob);
            reversedAudio.src = URL.createObjectURL(resultBlob);
            originalPlayer.classList.add('show');
            reversedPlayer.classList.add('show');
            
            // Disegna forme d'onda
            drawWaveform(originalWaveformCanvas, audioBuffer);
            drawWaveform(reversedWaveformCanvas, reversedBuffer);
            
            showStatus('✓ Inversione Completata', 'success');
        }

        // Disabilita/abilita download dai player in base alla crittografia
        updateAudioControls();
        
        shareBtn.disabled = false;
    } catch (error) {
        showStatus('⚠ Errore Elaborazione', 'error');
        console.error(error);
    }
}

// Converti AudioBuffer in WAV
function audioBufferToWav(buffer) {
    const length = buffer.length * buffer.numberOfChannels * 2 + 44;
    const arrayBuffer = new ArrayBuffer(length);
    const view = new DataView(arrayBuffer);
    const channels = [];
    let offset = 0;
    let pos = 0;

    // WAV header
    const setUint16 = (data) => { view.setUint16(pos, data, true); pos += 2; };
    const setUint32 = (data) => { view.setUint32(pos, data, true); pos += 4; };

    setUint32(0x46464952); // "RIFF"
    setUint32(length - 8);
    setUint32(0x45564157); // "WAVE"
    setUint32(0x20746d66); // "fmt "
    setUint32(16);
    setUint16(1);
    setUint16(buffer.numberOfChannels);
    setUint32(buffer.sampleRate);
    setUint32(buffer.sampleRate * 2 * buffer.numberOfChannels);
    setUint16(buffer.numberOfChannels * 2);
    setUint16(16);
    setUint32(0x61746164); // "data"
    setUint32(length - pos - 4);

    // Audio data
    for (let i = 0; i < buffer.numberOfChannels; i++) {
        channels.push(buffer.getChannelData(i));
    }

    while (pos < length) {
        for (let i = 0; i < buffer.numberOfChannels; i++) {
            let sample = Math.max(-1, Math.min(1, channels[i][offset]));
            sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
            view.setInt16(pos, sample, true);
            pos += 2;
        }
        offset++;
    }

    return arrayBuffer;
}

// Condividi audio
shareBtn.addEventListener('click', async () => {
    const audioToShare = reversedBlob || originalBlob;
    if (!audioToShare) return;

    let finalBlob = audioToShare;
    let fileName = reversedBlob ? 'audio-invertito.wav' : 'audio-ripristinato.wav';
    
    // Se la crittografia è abilitata, cripta il file
    if (encryptionEnabled && encryptionPassword) {
        if (encryptionPassword.length < 6) {
            showStatus('⚠ Password troppo corta (min 6 caratteri)', 'error');
            return;
        }
        
        try {
            showStatus('◈ Crittazione In Corso ◈', 'info');
            
            const arrayBuffer = await audioToShare.arrayBuffer();
            const encryptedData = await encryptData(arrayBuffer, encryptionPassword);
            const markedData = addEncryptionMarker(encryptedData);
            
            finalBlob = new Blob([markedData], { type: 'application/octet-stream' });
            fileName = fileName.replace('.wav', '.encrypted');
            
            showStatus('✓ Audio Criptato', 'success');
        } catch (error) {
            showStatus('⚠ Errore Crittazione', 'error');
            console.error(error);
            return;
        }
    }

    const file = new File([finalBlob], fileName, { 
        type: encryptionEnabled ? 'application/octet-stream' : 'audio/wav' 
    });

    if (navigator.share && navigator.canShare({ files: [file] })) {
        try {
            await navigator.share({
                files: [file],
                title: encryptionEnabled ? 'Audio Criptato' : 'Audio Invertito',
                text: encryptionEnabled ? 
                    'Audio protetto da password - richiedi il codice!' : 
                    'Ascolta questo audio invertito!'
            });
            showStatus('✓ Trasmissione Completata', 'success');
        } catch (error) {
            if (error.name !== 'AbortError') {
                downloadAudio(finalBlob, fileName);
            }
        }
    } else {
        downloadAudio(finalBlob, fileName);
    }
});

// Download audio
function downloadAudio(blob, filename) {
    const audioToDownload = blob || reversedBlob || originalBlob;
    const url = URL.createObjectURL(audioToDownload);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || (reversedBlob ? 'audio-invertito.wav' : 'audio-ripristinato.wav');
    a.click();
    URL.revokeObjectURL(url);
    showStatus('✓ Download Avviato', 'success');
}
