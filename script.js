let mediaRecorder;
let audioChunks = [];
let isRecording = false;
let originalBlob = null;
let reversedBlob = null;
let recordingStartTime;
let timerInterval;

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

// Canvas per le forme d'onda
const originalWaveformCanvas = document.getElementById('originalWaveform');
const reversedWaveformCanvas = document.getElementById('reversedWaveform');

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
fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
        showStatus('◈ Ripristino Audio ◈', 'info');
        await reverseAudio(file, true);
    }
});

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

    const file = new File([audioToShare], 'audio-invertito.wav', { type: 'audio/wav' });

    if (navigator.share && navigator.canShare({ files: [file] })) {
        try {
            await navigator.share({
                files: [file],
                title: 'Audio Invertito',
                text: 'Ascolta questo audio invertito!'
            });
            showStatus('✓ Trasmissione Completata', 'success');
        } catch (error) {
            if (error.name !== 'AbortError') {
                downloadAudio();
            }
        }
    } else {
        downloadAudio();
    }
});

// Download audio
function downloadAudio() {
    const audioToDownload = reversedBlob || originalBlob;
    const url = URL.createObjectURL(audioToDownload);
    const a = document.createElement('a');
    a.href = url;
    a.download = reversedBlob ? 'audio-invertito.wav' : 'audio-ripristinato.wav';
    a.click();
    URL.revokeObjectURL(url);
    showStatus('✓ Download Avviato', 'success');
}
