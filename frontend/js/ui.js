let lastTrainingParams = null;

document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', function() {
        const tabName = this.dataset.tab;
        
        document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        
        this.classList.add('active');
        document.getElementById(tabName).classList.add('active');
    });
});

function startTraining() {
    const params = {
        episodes: parseInt(document.getElementById('episodes').value),
        max_steps: parseInt(document.getElementById('max_steps').value),
        alpha: parseFloat(document.getElementById('alpha').value),
        gamma: parseFloat(document.getElementById('gamma').value),
        epsilon: parseFloat(document.getElementById('epsilon').value),
        grid_size: parseInt(document.getElementById('grid_size').value),
        seed: parseInt(document.getElementById('seed').value) || null,
        vis_step: parseInt(document.getElementById('vis_step').value)
    };
    
    lastTrainingParams = params;
    
    document.querySelectorAll('.tab-button')[1].click();
    
    document.getElementById('currentEpisode').textContent = '0';
    document.getElementById('currentScore').textContent = '0';
    document.getElementById('currentApples').textContent = '0';
    document.getElementById('currentStep').textContent = '0';
    document.getElementById('currentEpsilon').textContent = '1.00';
    document.getElementById('progressFill').style.width = '0%';
    document.getElementById('progressText').textContent = '0%';
    
    sendTrainingRequest(params);
}

function updateStatsDisplay(progress) {
    document.getElementById('currentEpisode').textContent = progress.episode + ' / ' + progress.total;
    document.getElementById('currentScore').textContent = progress.reward.toFixed(2);
    document.getElementById('currentApples').textContent = progress.apples;
    document.getElementById('currentEpsilon').textContent = progress.epsilon.toFixed(2);
    
    const percentage = (progress.episode / progress.total) * 100;
    document.getElementById('progressFill').style.width = percentage + '%';
    document.getElementById('progressText').textContent = Math.round(percentage) + '%';
}

function pauseTraining() {
    pauseTrainingRequest();
    document.getElementById('pauseBtn').style.display = 'none';
    document.getElementById('resumeBtn').style.display = 'inline-block';
    showMessage('Entraînement pausé', 'success');
}

function resumeTraining() {
    resumeTrainingRequest();
    document.getElementById('pauseBtn').style.display = 'inline-block';
    document.getElementById('resumeBtn').style.display = 'none';
    showMessage('Entraînement repris', 'success');
}
