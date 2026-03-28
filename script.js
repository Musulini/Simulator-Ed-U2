const canvas = document.getElementById('tankCanvas');
const ctx = canvas.getContext('2d');

// --- Parámetros de la Simulación ---
const H0 = 1.8;                   // Altura inicial (m)
const TARGET_TIME = 411.86;      // 6:51.86 en segundos
// Constante de vaciado k derivada de sqrt(h) = sqrt(h0) - (k/2)*t
// Para que h=0 en t=TARGET_TIME:
const K_FISICA = (2 * Math.sqrt(H0)) / TARGET_TIME;

let currentTime = 0;
let isRunning = false;
let lastTimestamp = 0;
let speedFactor = 1;

// Elementos del DOM
const timerDisplay = document.getElementById('timer');
const hDisplay = document.getElementById('hValue');
const btnStart = document.getElementById('btnStart');
const btnReset = document.getElementById('btnReset');
const speedSlider = document.getElementById('speedSlider');
const speedText = document.getElementById('speedText');

function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.floor(totalSeconds % 60);
    const ms = Math.floor((totalSeconds % 1) * 100);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Ecuación de altura instantánea h(t)
    let h = Math.pow(Math.max(0, Math.sqrt(H0) - (K_FISICA / 2) * currentTime), 2);
    if (currentTime >= TARGET_TIME) h = 0;

    // Dimensiones del dibujo (proporcionales al canvas)
    const tX = 70, tY = 50, tW = 210, tH = 380;
    const fillHeight = (h / H0) * tH;

    // 1. Dibujar el Agua
    if (h > 0) {
        ctx.fillStyle = '#3498db';
        ctx.globalAlpha = 0.7;
        ctx.fillRect(tX, tY + tH - fillHeight, tW, fillHeight);
        
        // Animación del chorro
        ctx.globalAlpha = 1.0;
        ctx.beginPath();
        ctx.moveTo(tX + tW/2 - 6, tY + tH);
        ctx.lineTo(tX + tW/2, tY + tH + 45); // Punto de caída
        ctx.lineTo(tX + tW/2 + 6, tY + tH);
        ctx.lineWidth = 4 * Math.sqrt(h/H0);
        ctx.strokeStyle = '#3498db';
        ctx.stroke();
    }

    // 2. Dibujar el Tanque (Contenedor)
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeRect(tX, tY, tW, tH);

    // Orificio de salida
    ctx.clearRect(tX + tW/2 - 15, tY + tH - 2, 30, 5);
    ctx.strokeRect(tX + tW/2 - 15, tY + tH, 30, 2);

    // 3. Regla de medición (Escala lateral)
    ctx.fillStyle = '#2c3e50';
    ctx.font = '14px Arial';
    for (let i = 0; i <= 1.8; i += 0.3) {
        let yPos = tY + tH - (i / 1.8) * tH;
        ctx.beginPath();
        ctx.moveTo(tX - 12, yPos);
        ctx.lineTo(tX, yPos);
        ctx.stroke();
        ctx.fillText(i.toFixed(1) + "m", tX - 50, yPos + 5);
    }

    // Actualizar Panel de Datos
    hDisplay.innerText = h.toFixed(3);
    timerDisplay.innerText = formatTime(currentTime);
}

function animate(timestamp) {
    if (!isRunning) return;

    if (!lastTimestamp) lastTimestamp = timestamp;
    const deltaTime = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;

    // Evitar saltos de tiempo (NaN o valores extremos)
    if (!isNaN(deltaTime)) {
        currentTime += deltaTime * speedFactor;
    }

    if (currentTime >= TARGET_TIME) {
        currentTime = TARGET_TIME;
        isRunning = false;
        btnStart.innerText = "Completado";
        btnStart.disabled = true;
    }

    draw();
    if (isRunning) requestAnimationFrame(animate);
}

// Eventos
btnStart.addEventListener('click', () => {
    if (!isRunning) {
        isRunning = true;
        lastTimestamp = performance.now();
        btnStart.innerText = "Pausar";
        requestAnimationFrame(animate);
    } else {
        isRunning = false;
        btnStart.innerText = "Reanudar";
    }
});

btnReset.addEventListener('click', () => {
    isRunning = false;
    currentTime = 0;
    lastTimestamp = 0;
    btnStart.innerText = "Iniciar";
    btnStart.disabled = false;
    draw();
});

speedSlider.addEventListener('input', (e) => {
    speedFactor = parseFloat(e.target.value);
    speedText.innerText = speedFactor;
});

// Renderizado inicial
draw();