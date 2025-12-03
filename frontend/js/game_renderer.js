let currentFrameIndex = 0;
let allFrames = [];
let gameAnimationId = null;
let lastFrameTime = 0;
let animationSpeed = 1;

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 400;
canvas.height = 400;

function updateGameDisplay(frames) {
    if (frames.length === 0) return;
    
    allFrames = frames;
    currentFrameIndex = 0;
    animateFrame();
}

function animateFrame() {
    if (currentFrameIndex >= allFrames.length) {
        currentFrameIndex = allFrames.length - 1;
        return;
    }
    
    const currentTime = performance.now();
    const speed = parseFloat(document.getElementById('speedSlider').value);
    const frameDelay = 50 / speed;
    
    if (currentTime - lastFrameTime > frameDelay) {
        drawFrame(allFrames[currentFrameIndex]);
        currentFrameIndex++;
        lastFrameTime = currentTime;
    }
    
    if (currentFrameIndex < allFrames.length) {
        gameAnimationId = requestAnimationFrame(animateFrame);
    }
}

function drawFrame(frameData) {
    const grid = frameData.grid;
    const gridSize = grid.length;
    const cellSize = canvas.width / gridSize;
    
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= gridSize; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
    }
    
    for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
            const cell = grid[row][col];
            const x = col * cellSize;
            const y = row * cellSize;
            
            if (cell === 'S') {
                ctx.fillStyle = '#22c55e';
                ctx.fillRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
                ctx.strokeStyle = '#16a34a';
                ctx.lineWidth = 2;
                ctx.strokeRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
            } else if (cell === 's') {
                ctx.fillStyle = '#86efac';
                ctx.fillRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
            } else if (cell === 'A') {
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize / 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
}

document.getElementById('speedSlider').addEventListener('input', function() {
    animationSpeed = parseFloat(this.value);
    document.getElementById('speedValue').textContent = this.value;
});
