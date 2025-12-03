const socket = io();

let trainingInProgress = false;

socket.on('training_progress', (data) => {
    updateGameDisplay(data.frames);
    updateStatsDisplay(data.progress);
});

socket.on('training_complete', (trainingData) => {
    trainingInProgress = false;
    console.log('Training complete:', trainingData);
    displayResults(trainingData);
    document.getElementById('pauseBtn').style.display = 'inline-block';
    document.getElementById('resumeBtn').style.display = 'none';
    showMessage('Entraînement terminé !', 'success');
});

socket.on('error', (data) => {
    showMessage('Erreur: ' + data.message, 'error');
    trainingInProgress = false;
});

function sendTrainingRequest(params) {
    trainingInProgress = true;
    socket.emit('start_training', params);
}

function pauseTrainingRequest() {
    socket.emit('pause_training');
}

function resumeTrainingRequest() {
    socket.emit('resume_training');
}

async function getReplayData(episodes, gridSize) {
    try {
        const response = await fetch('/api/replay', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                episodes: episodes,
                grid_size: gridSize
            })
        });
        
        if (!response.ok) throw new Error('Erreur lors du replay');
        return await response.json();
    } catch (error) {
        console.error('Erreur:', error);
        return null;
    }
}

function showMessage(text, type) {
    const msgEl = document.getElementById('trainingMessage');
    msgEl.textContent = text;
    msgEl.className = 'message ' + type;
    
    if (type === 'success') {
        setTimeout(() => {
            msgEl.style.display = 'none';
        }, 5000);
    }
}
