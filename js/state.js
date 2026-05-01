// State management en event system

// Simple event system
const events = {
  listeners: {},

  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  },

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  },
};

// Centrale state
const state = {
  selectedNumber: CONFIG.DEFAULT_NUMBER,      // Current Numberblock (1-9)
  gridSize: CONFIG.DEFAULT_GRID_SIZE,         // Current square number
  cells: new Map(),                            // cellId -> color mapping

  // Challenge mode
  challengeMode: false,                       // Is challenge mode active
  targetNumber: null,                         // Current target number to find

  // Equation mode
  equation: null,                             // User equation string
  equationFunction: null,                     // Compiled equation function

  // Display options
  showCoordinates: false,                     // Show coordinates in cells

  // Getters
  getSelectedColor() {
    return NUMBERBLOCKS[this.selectedNumber].color;
  },

  getCellColor(row, col) {
    const key = `${row},${col}`;
    return this.cells.get(key) || null;  // null = black/empty
  },

  // Get default color for a cell (black or pink based on equation)
  getDefaultCellColor(row, col) {
    if (this.equationFunction && this.checkEquation(row, col)) {
      return '#FFB6C1';  // Light pink
    }
    return 'black';
  },

  // Check if a cell satisfies the equation
  checkEquation(row, col) {
    if (!this.equationFunction) return false;

    // Convert to Euclidean coordinates (bottom-left = (1,1))
    const dimension = Math.sqrt(this.gridSize);
    const x = col + 1;
    const y = dimension - row;

    try {
      return this.equationFunction(x, y);
    } catch (e) {
      return false;
    }
  },

  // Set equation from user input
  setEquation(equationString) {
    if (!equationString || equationString.trim() === '') {
      this.equation = null;
      this.equationFunction = null;
    } else {
      this.equation = equationString;
      try {
        // Preprocess equation: convert single = to ===
        let processedEquation = equationString
          .replace(/===/g, '\x00TRIPPLEQ\x00')  // Protect ===
          .replace(/==/g, '\x00DOUBLEQ\x00')     // Protect ==
          .replace(/!=/g, '\x00NOTEQ\x00')       // Protect !=
          .replace(/<=/g, '\x00LEQ\x00')         // Protect <=
          .replace(/>=/g, '\x00GEQ\x00')         // Protect >=
          .replace(/=/g, '===')                  // Replace remaining = with ===
          .replace(/\x00TRIPPLEQ\x00/g, '===')   // Restore ===
          .replace(/\x00DOUBLEQ\x00/g, '==')     // Restore ==
          .replace(/\x00NOTEQ\x00/g, '!=')       // Restore !=
          .replace(/\x00LEQ\x00/g, '<=')         // Restore <=
          .replace(/\x00GEQ\x00/g, '>=');        // Restore >=

        // Create function that evaluates the equation
        // Support both (x,y) and (r,k) notation
        this.equationFunction = new Function('x', 'y', `
          const r = x;  // Allow r as alias for x
          const k = y;  // Allow k as alias for y
          try {
            return ${processedEquation};
          } catch (e) {
            return false;
          }
        `);
      } catch (e) {
        console.error('Invalid equation:', e);
        this.equation = null;
        this.equationFunction = null;
      }
    }
    events.emit('equationChanged');
  },

  // Toggle coordinate display
  toggleCoordinates() {
    this.showCoordinates = !this.showCoordinates;
    events.emit('coordinatesToggled');
  },

  // Setters (trigger UI updates)
  setSelectedNumber(num) {
    this.selectedNumber = num;
    events.emit('numberSelected', num);
  },

  setGridSize(size) {
    this.gridSize = size;
    this.cells.clear();  // Reset grid on size change
    events.emit('gridSizeChanged', size);
  },

  toggleCell(row, col) {
    const key = `${row},${col}`;
    const currentColor = this.cells.get(key);

    if (currentColor) {
      this.cells.delete(key);  // Make black
    } else {
      this.cells.set(key, this.getSelectedColor());  // Color it
      // Check if this forms a numberblock after adding the color
      setTimeout(() => {
        this.checkForNumberblockFormation(row, col);
      }, 100); // Small delay to ensure UI is updated
    }

    events.emit('cellChanged', { row, col });
  },

  clearGrid() {
    this.cells.clear();
    // Play new game sound
    audioSystem.playNewGameSound(0.6);
    events.emit('gridCleared');
  },

  // Challenge mode methods
  startChallengeMode() {
    this.challengeMode = true;
    this.generateNewChallenge();
    events.emit('challengeModeStarted');
  },

  stopChallengeMode() {
    this.challengeMode = false;
    this.targetNumber = null;
    events.emit('challengeModeStopped');
  },

  generateNewChallenge() {
    this.targetNumber = this.generateWeightedRandomNumber();
    events.emit('newChallengeGenerated', this.targetNumber);
  },

  // Weighted random: configurable chance for small vs large numbers
  generateWeightedRandomNumber() {
    const random = Math.random();

    if (random < CHALLENGE_CONFIG.SMALL_NUMBER_PROBABILITY) {
      // 70% chance: small numbers
      const range = CHALLENGE_CONFIG.SMALL_NUMBER_THRESHOLD - CHALLENGE_CONFIG.MIN_NUMBER;
      return Math.floor(Math.random() * range) + CHALLENGE_CONFIG.MIN_NUMBER;
    } else {
      // 30% chance: large numbers
      const range = CHALLENGE_CONFIG.MAX_NUMBER - CHALLENGE_CONFIG.SMALL_NUMBER_THRESHOLD + 1;
      return Math.floor(Math.random() * range) + CHALLENGE_CONFIG.SMALL_NUMBER_THRESHOLD;
    }
  },

  // Find all connected cells of the same color starting from a position
  findConnectedCells(startRow, startCol, targetColor) {
    const dimension = Math.sqrt(this.gridSize);
    const visited = new Set();
    const connected = [];
    const queue = [{row: startRow, col: startCol}];

    while (queue.length > 0) {
      const {row, col} = queue.shift();
      const key = `${row},${col}`;

      // Skip if already visited or out of bounds
      if (visited.has(key) || row < 0 || row >= dimension || col < 0 || col >= dimension) {
        continue;
      }

      const cellColor = this.getCellColor(row, col);

      // Skip if not the target color
      if (cellColor !== targetColor) {
        continue;
      }

      visited.add(key);
      connected.push({row, col});

      // Add neighbors to queue
      queue.push(
        {row: row - 1, col: col}, // up
        {row: row + 1, col: col}, // down
        {row: row, col: col - 1}, // left
        {row: row, col: col + 1}  // right
      );
    }

    return connected;
  },

  // Find all connected cells (any color) starting from a position - for challenge mode
  findConnectedCellsAnyColor(startRow, startCol) {
    const dimension = Math.sqrt(this.gridSize);
    const visited = new Set();
    const connected = [];
    const queue = [{row: startRow, col: startCol}];

    // Get the starting cell color - we want cells connected to this one
    const startColor = this.getCellColor(startRow, startCol);
    if (!startColor) return []; // Empty cell, no connection

    while (queue.length > 0) {
      const {row, col} = queue.shift();
      const key = `${row},${col}`;

      // Skip if already visited or out of bounds
      if (visited.has(key) || row < 0 || row >= dimension || col < 0 || col >= dimension) {
        continue;
      }

      const cellColor = this.getCellColor(row, col);

      // Skip if cell is empty
      if (!cellColor) {
        continue;
      }

      visited.add(key);
      connected.push({row, col});

      // Add neighbors to queue (any filled cell connects)
      const neighbors = [
        {row: row - 1, col: col}, // up
        {row: row + 1, col: col}, // down
        {row: row, col: col - 1}, // left
        {row: row, col: col + 1}  // right
      ];

      for (const neighbor of neighbors) {
        const neighborKey = `${neighbor.row},${neighbor.col}`;
        if (!visited.has(neighborKey)) {
          const neighborColor = this.getCellColor(neighbor.row, neighbor.col);
          // Add to queue if neighbor has any color (is filled)
          if (neighborColor) {
            queue.push(neighbor);
          }
        }
      }
    }

    return connected;
  },

  // Check if a formed group matches a numberblock and play audio
  checkForNumberblockFormation(changedRow, changedCol) {
    const cellColor = this.getCellColor(changedRow, changedCol);

    // Only check if cell has a color (not black/empty)
    if (!cellColor) return;

    // In challenge mode, check for target number with any color connections
    if (this.challengeMode) {
      this.checkForChallengeTarget(changedRow, changedCol);
    }

    // Regular numberblock formation (same color) - always check this
    const connectedCells = this.findConnectedCells(changedRow, changedCol, cellColor);
    const count = connectedCells.length;

    // Check if this count matches a numberblock number (1-10)
    if (count >= 1 && count <= 10 && NUMBERBLOCKS[count]) {
      const expectedColor = NUMBERBLOCKS[count].color;

      // Check if the actual color matches the expected color for this number
      if (cellColor === expectedColor || (cellColor === 'rainbow' && expectedColor === 'rainbow')) {
        // Play random audio for this numberblock number
        audioSystem.playRandomNumberAudio(count, 0.8);
      }
    }
  },

  // Check if player has found the target number in challenge mode
  checkForChallengeTarget(changedRow, changedCol) {
    if (!this.challengeMode || !this.targetNumber) return;

    const connectedCells = this.findConnectedCellsAnyColor(changedRow, changedCol);
    const count = connectedCells.length;

    if (count === this.targetNumber) {
      // SUCCESS! Player found the target number
      events.emit('challengeCompleted', {
        targetNumber: this.targetNumber,
        cells: connectedCells
      });
    }
  },
};
