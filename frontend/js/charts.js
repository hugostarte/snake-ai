let rewardChart = null;
let applesChart = null;

function displayResults(trainingData) {
    const resultsDiv = document.getElementById('resultsContent');
    resultsDiv.innerHTML = '';
    
    const params = trainingData.params;
    
    const paramsDisplay = document.createElement('div');
    paramsDisplay.className = 'params-display';
    paramsDisplay.innerHTML = `
        <h3>Paramètres d'entraînement</h3>
        <div class="param-row">
            <div class="param-item">
                <span class="param-label">Episodes:</span>
                <span class="param-value">${params.episodes}</span>
            </div>
            <div class="param-item">
                <span class="param-label">Max steps:</span>
                <span class="param-value">${params.max_steps}</span>
            </div>
            <div class="param-item">
                <span class="param-label">α:</span>
                <span class="param-value">${params.alpha}</span>
            </div>
            <div class="param-item">
                <span class="param-label">γ:</span>
                <span class="param-value">${params.gamma}</span>
            </div>
            <div class="param-item">
                <span class="param-label">ε initiale:</span>
                <span class="param-value">${params.epsilon}</span>
            </div>
            <div class="param-item">
                <span class="param-label">Grille:</span>
                <span class="param-value">${params.grid_size}x${params.grid_size}</span>
            </div>
        </div>
    `;
    resultsDiv.appendChild(paramsDisplay);
    
    const chartsContainer = document.createElement('div');
    chartsContainer.className = 'charts-container';
    
    const rewardChartWrapper = document.createElement('div');
    rewardChartWrapper.className = 'chart-wrapper';
    rewardChartWrapper.innerHTML = `
        <div class="chart-title">Récompense moyenne par épisode</div>
        <canvas id="rewardChartCanvas"></canvas>
    `;
    chartsContainer.appendChild(rewardChartWrapper);
    
    const applesChartWrapper = document.createElement('div');
    applesChartWrapper.className = 'chart-wrapper';
    applesChartWrapper.innerHTML = `
        <div class="chart-title">Pommes mangées par épisode</div>
        <canvas id="applesChartCanvas"></canvas>
    `;
    chartsContainer.appendChild(applesChartWrapper);
    
    resultsDiv.appendChild(chartsContainer);
    
    const replayDiv = document.createElement('div');
    replayDiv.style.marginTop = '30px';
    replayDiv.style.textAlign = 'center';
    replayDiv.innerHTML = '<button class="btn-primary" onclick="startReplay()" style="max-width: 300px; margin: 0 auto;">🎮 Rejouer une partie</button>';
    resultsDiv.appendChild(replayDiv);
    
    setTimeout(() => {
        createRewardChart(trainingData.rewards);
        createApplesChart(trainingData.apples);
    }, 100);
}

function createRewardChart(rewards) {
    const ctxReward = document.getElementById('rewardChartCanvas');
    
    const labels = rewards.map((_, i) => i + 1);
    
    const smoothed = smoothData(rewards, 5);
    
    if (rewardChart) {
        rewardChart.destroy();
    }
    
    rewardChart = new Chart(ctxReward, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Récompense',
                data: rewards,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.1,
                pointRadius: 2,
                pointHoverRadius: 5,
                borderWidth: 1,
                fill: false
            }, {
                label: 'Tendance (lissée)',
                data: smoothed,
                borderColor: '#764ba2',
                borderWidth: 3,
                pointRadius: 0,
                fill: false,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: { size: 12 },
                        padding: 15
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    ticks: { font: { size: 11 } }
                },
                x: {
                    ticks: { font: { size: 11 } }
                }
            }
        }
    });
}

function createApplesChart(apples) {
    const ctxApples = document.getElementById('applesChartCanvas');
    
    const labels = apples.map((_, i) => i + 1);
    const smoothed = smoothData(apples, 5);
    
    if (applesChart) {
        applesChart.destroy();
    }
    
    applesChart = new Chart(ctxApples, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Pommes',
                data: apples,
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                tension: 0.1,
                pointRadius: 2,
                pointHoverRadius: 5,
                borderWidth: 1,
                fill: false
            }, {
                label: 'Tendance (lissée)',
                data: smoothed,
                borderColor: '#dc2626',
                borderWidth: 3,
                pointRadius: 0,
                fill: false,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: { size: 12 },
                        padding: 15
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { font: { size: 11 } }
                },
                x: {
                    ticks: { font: { size: 11 } }
                }
            }
        }
    });
}

function smoothData(data, windowSize) {
    const result = [];
    for (let i = 0; i < data.length; i++) {
        const start = Math.max(0, i - Math.floor(windowSize / 2));
        const end = Math.min(data.length, i + Math.ceil(windowSize / 2));
        const window = data.slice(start, end);
        const avg = window.reduce((a, b) => a + b, 0) / window.length;
        result.push(avg);
    }
    return result;
}

async function startReplay() {
    if (!lastTrainingParams) {
        showMessage('Veuillez d\'abord faire un entraînement', 'error');
        return;
    }
    
    const replayData = await getReplayData(1, lastTrainingParams.grid_size);
    
    if (!replayData || replayData.length === 0) {
        showMessage('Erreur lors du replay', 'error');
        return;
    }
    
    const resultsDiv = document.getElementById('resultsContent');
    
    const replayDiv = document.createElement('div');
    replayDiv.style.marginTop = '30px';
    replayDiv.style.background = '#f9f9f9';
    replayDiv.style.padding = '20px';
    replayDiv.style.borderRadius = '10px';
    replayDiv.innerHTML = `
        <h3 style="margin-bottom: 15px; color: #333;">Visualisation de la partie rejouée</h3>
        <canvas id="replayCanvas"></canvas>
        <div style="margin-top: 20px; text-align: center;">
            <div class="stat-item" style="justify-content: center; gap: 30px;">
                <div>
                    <span class="stat-label">Score final:</span>
                    <span class="stat-value">${replayData[0].final_reward.toFixed(2)}</span>
                </div>
                <div>
                    <span class="stat-label">Pommes mangées:</span>
                    <span class="stat-value">${replayData[0].apples_eaten}</span>
                </div>
            </div>
        </div>
    `;
    
    resultsDiv.appendChild(replayDiv);
    
    const replayCanvas = document.getElementById('replayCanvas');
    replayCanvas.width = 400;
    replayCanvas.height = 400;
    
    const frames = replayData[0].frames;
    let frameIdx = 0;
    
    function drawReplayFrame() {
        if (frameIdx < frames.length) {
            const ctx = replayCanvas.getContext('2d');
            const frame = frames[frameIdx];
            
            const grid = frame.grid;
            const gridSize = grid.length;
            const cellSize = replayCanvas.width / gridSize;
            
            ctx.fillStyle = '#f5f5f5';
            ctx.fillRect(0, 0, replayCanvas.width, replayCanvas.height);
            
            ctx.strokeStyle = '#ddd';
            ctx.lineWidth = 0.5;
            for (let i = 0; i <= gridSize; i++) {
                ctx.beginPath();
                ctx.moveTo(i * cellSize, 0);
                ctx.lineTo(i * cellSize, replayCanvas.height);
                ctx.stroke();
                
                ctx.beginPath();
                ctx.moveTo(0, i * cellSize);
                ctx.lineTo(replayCanvas.width, i * cellSize);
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
            
            frameIdx++;
            setTimeout(drawReplayFrame, 100);
        }
    }
    
    drawReplayFrame();
}
