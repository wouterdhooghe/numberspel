// Application initialization en orchestration

document.addEventListener('DOMContentLoaded', () => {
  console.log('Numberblocks Grid Spel Starting...');

  // Setup
  setupTouchOptimizations();

  // Initial render
  renderGrid();
  renderNumberblockToolbar();
  renderSizeToolbar();

  // Setup event listeners (eenmalig!)
  setupGridEvents();
  setupNumberblockEvents();
  setupSizeEvents();
  setupChallengeMode();

  // Event listeners voor state changes
  events.on('numberSelected', (num) => {
    renderNumberblockToolbar();  // Re-render om selectie te tonen
  });

  events.on('gridSizeChanged', (size) => {
    renderGrid();
    renderSizeToolbar();  // Re-render om selectie te tonen
  });

  events.on('cellChanged', ({ row, col }) => {
    updateCell(row, col);
  });

  events.on('gridCleared', () => {
    renderGrid();
  });

  // Challenge mode events
  events.on('challengeModeStarted', () => {
    updateChallengeUI();
  });

  events.on('challengeModeStopped', () => {
    updateChallengeUI();
  });

  events.on('newChallengeGenerated', (targetNumber) => {
    updateChallengeDisplay(targetNumber);
  });

  events.on('challengeCompleted', (data) => {
    handleChallengeSuccess(data);
  });

  // Control buttons
  setupControls();

  // Equation events
  events.on('equationChanged', () => {
    renderGrid();
  });

  // Coordinate toggle event
  events.on('coordinatesToggled', () => {
    renderGrid();
  });

  // Equation setup
  setupEquation();

  console.log('Ready! Current state:', {
    selectedNumber: state.selectedNumber,
    gridSize: state.gridSize,
    dimension: Math.sqrt(state.gridSize),
  });
});

function setupControls() {
  // Clear button - no more confirm popups
  document.getElementById('btn-clear').addEventListener('click', () => {
    state.clearGrid();
  });

  // Toggle coordinates button
  document.getElementById('btn-toggle-coords').addEventListener('click', () => {
    state.toggleCoordinates();
    const btn = document.getElementById('btn-toggle-coords');
    if (state.showCoordinates) {
      btn.style.borderColor = '#FFB6C1';
      btn.style.boxShadow = '0 0 10px rgba(255, 182, 193, 0.5)';
    } else {
      btn.style.borderColor = '#555';
      btn.style.boxShadow = 'none';
    }
  });

  // Fullscreen button
  document.getElementById('btn-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  });
}

function setupEquation() {
  const input = document.getElementById('equation-input');
  const applyBtn = document.getElementById('btn-apply-equation');
  const clearBtn = document.getElementById('btn-clear-equation');

  // Apply equation when button is clicked
  applyBtn.addEventListener('click', () => {
    const equationText = input.value.trim();
    state.setEquation(equationText);

    // Visual feedback
    if (state.equationFunction) {
      input.style.borderColor = '#32CD32';
      setTimeout(() => {
        input.style.borderColor = '#555';
      }, 500);
    } else if (equationText !== '') {
      input.style.borderColor = '#FF0000';
      setTimeout(() => {
        input.style.borderColor = '#555';
      }, 1000);
    }
  });

  // Apply equation on Enter key
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      applyBtn.click();
    }
  });

  // Clear equation
  clearBtn.addEventListener('click', () => {
    input.value = '';
    state.setEquation('');
  });
}

// Challenge Mode Setup
function setupChallengeMode() {
  // Challenge mode button
  document.getElementById('challenge-mode-btn').addEventListener('click', () => {
    if (state.challengeMode) {
      state.stopChallengeMode();
    } else {
      state.startChallengeMode();
    }
  });

  // New challenge button
  document.getElementById('new-challenge-btn').addEventListener('click', () => {
    state.generateNewChallenge();
  });
}

function updateChallengeUI() {
  const modeBtn = document.getElementById('challenge-mode-btn');
  const display = document.getElementById('challenge-display');

  if (state.challengeMode) {
    modeBtn.textContent = '🎯 Stop Challenge';
    modeBtn.style.background = 'linear-gradient(135deg, #ff4757, #2f3640)';
    display.style.display = 'flex';
  } else {
    modeBtn.textContent = '🎯 Start Challenge';
    modeBtn.style.background = 'linear-gradient(135deg, #ff6b6b, #4ecdc4)';
    display.style.display = 'none';
  }
}

function updateChallengeDisplay(targetNumber) {
  const numberEl = document.getElementById('target-number');
  const imageEl = document.getElementById('target-image');

  numberEl.textContent = targetNumber;

  // Try to load image, fallback to placeholder if not found
  const imagePath = getNumberblockImage(targetNumber).replace('./assets/', 'assets/');
  imageEl.src = imagePath;
  imageEl.alt = `Numberblock ${targetNumber}`;

  // Handle image load error - show placeholder or hide image
  imageEl.onerror = () => {
    imageEl.style.display = 'none';
  };

  imageEl.onload = () => {
    imageEl.style.display = 'block';
  };
}

function handleChallengeSuccess(data) {
  const { targetNumber, cells } = data;

  // Play success audio - win sound instead of number sound
  audioSystem.playWinSound(0.8);

  // Visual feedback - highlight successful cells in green
  cells.forEach(({row, col}) => {
    const cell = document.querySelector(`.grid-cell[data-row="${row}"][data-col="${col}"]`);
    if (cell) {
      cell.style.border = '3px solid #00ff00';
      cell.style.boxShadow = '0 0 15px rgba(0, 255, 0, 0.8)';
    }
  });

  // Success message
  const numberEl = document.getElementById('target-number');
  const originalBg = numberEl.style.background;
  numberEl.style.background = 'linear-gradient(135deg, #00ff00, #32ff7e)';
  numberEl.style.transform = 'scale(1.1)';

  // Reset after 2 seconds and generate new challenge
  setTimeout(() => {
    // Reset visual effects
    cells.forEach(({row, col}) => {
      const cell = document.querySelector(`.grid-cell[data-row="${row}"][data-col="${col}"]`);
      if (cell) {
        cell.style.border = '';
        cell.style.boxShadow = '';
      }
    });

    numberEl.style.background = '';
    numberEl.style.transform = '';

    // Generate new challenge
    state.generateNewChallenge();
  }, 2000);
}
