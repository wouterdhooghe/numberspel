// Grid rendering en cell interaction

function renderGrid() {
  const gridElement = document.getElementById('grid');
  const dimension = Math.sqrt(state.gridSize);

  // Clear existing
  gridElement.innerHTML = '';

  // Set CSS grid layout
  gridElement.style.gridTemplateColumns = `repeat(${dimension}, 1fr)`;
  gridElement.style.gridTemplateRows = `repeat(${dimension}, 1fr)`;

  // Calculate cell size - gebruik daadwerkelijke container grootte
  const container = document.getElementById('grid-container');
  const containerWidth = container.clientWidth - 20;  // padding
  const containerHeight = container.clientHeight - 20; // padding

  const availableSpace = Math.min(containerWidth, containerHeight);

  // Bereken cell size inclusief gaps
  const totalGapSize = (dimension - 1) * CONFIG.GRID_GAP + 6; // +6 voor borders
  const cellSize = Math.max(
    CONFIG.MIN_CELL_SIZE,
    Math.floor((availableSpace - totalGapSize) / dimension)
  );

  // Create cells
  for (let row = 0; row < dimension; row++) {
    for (let col = 0; col < dimension; col++) {
      const cell = document.createElement('div');
      cell.className = 'grid-cell';
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.style.width = `${cellSize}px`;
      cell.style.height = `${cellSize}px`;

      // Set initial color
      const color = state.getCellColor(row, col);
      if (color === 'rainbow') {
        cell.classList.add('rainbow-cell');
        cell.classList.add(CONFIG.DISCRETE_RAINBOW ? 'discrete' : 'continuous');
        cell.style.backgroundColor = '';
        // Maak 3x3 mozaïek
        createRainbowMosaic(cell);
        // Add coordinates if enabled (after mosaic so it's on top)
        if (state.showCoordinates) {
          const x = col + 1;
          const y = dimension - row;
          const coordLabel = document.createElement('div');
          coordLabel.className = 'coord-label';
          coordLabel.textContent = `(${x},${y})`;
          cell.appendChild(coordLabel);
        }
      } else {
        const defaultColor = state.getDefaultCellColor(row, col);
        cell.style.backgroundColor = color || defaultColor;
        // Add coordinates if enabled
        if (state.showCoordinates) {
          const x = col + 1;
          const y = dimension - row;
          const coordLabel = document.createElement('div');
          coordLabel.className = 'coord-label';
          coordLabel.textContent = `(${x},${y})`;
          cell.appendChild(coordLabel);
        }
      }

      gridElement.appendChild(cell);
    }
  }
}

function createRainbowMosaic(cell) {
  // Maak 9 kleinere vierkantjes in een 3x3 grid
  const duration = CONFIG.RAINBOW_CYCLE_DURATION;
  for (let i = 0; i < 9; i++) {
    const tile = document.createElement('div');
    tile.className = 'rainbow-tile';
    // Geef elke tile een andere delay verdeeld over de cyclus
    const delay = (i * duration / 9).toFixed(2);
    tile.style.animationDuration = `${duration}s`;
    tile.style.animationDelay = `-${delay}s`;
    cell.appendChild(tile);
  }
}

// Drag state tracking
let isDragging = false;
let draggedCells = new Set(); // Track cells modified during current drag

function setupGridEvents() {
  const gridElement = document.getElementById('grid');

  // Mouse/Touch start - begin dragging
  gridElement.addEventListener('mousedown', (e) => {
    e.preventDefault();
    startDrag(e);
  });

  gridElement.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startDrag(e.touches[0]);
  }, { passive: false });

  // Mouse/Touch move - continue dragging
  gridElement.addEventListener('mousemove', (e) => {
    if (isDragging) {
      e.preventDefault();
      continueDrag(e);
    }
  });

  gridElement.addEventListener('touchmove', (e) => {
    if (isDragging) {
      e.preventDefault();
      continueDrag(e.touches[0]);
    }
  }, { passive: false });

  // Mouse/Touch end - stop dragging
  document.addEventListener('mouseup', () => {
    stopDrag();
  });

  document.addEventListener('touchend', () => {
    stopDrag();
  });

  // Prevent context menu on right click
  gridElement.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });
}

function startDrag(pointer) {
  isDragging = true;
  draggedCells.clear();

  // Handle first cell
  handleCellInteraction(pointer, true); // playSound = true for first cell
}

function continueDrag(pointer) {
  if (isDragging) {
    handleCellInteraction(pointer, false); // playSound = false for dragged cells
  }
}

function stopDrag() {
  isDragging = false;
  draggedCells.clear();
}

function handleCellInteraction(pointer, playSound) {
  let target = getElementAtPoint(pointer.clientX, pointer.clientY);

  // Als we een rainbow-tile raken, ga naar de parent cell
  if (target && target.classList.contains('rainbow-tile')) {
    target = target.parentElement;
  }

  if (target && target.classList.contains('grid-cell')) {
    const row = parseInt(target.dataset.row);
    const col = parseInt(target.dataset.col);
    const cellKey = `${row},${col}`;

    // Only toggle if we haven't touched this cell during current drag
    if (!draggedCells.has(cellKey)) {
      draggedCells.add(cellKey);

      // Play beep sound only on first click, not during drag
      if (playSound) {
        audioSystem.playBeep(600, 80, 0.2);
      }

      state.toggleCell(row, col);
    }
  }
}

function updateCell(row, col) {
  const cell = document.querySelector(
    `.grid-cell[data-row="${row}"][data-col="${col}"]`
  );
  if (cell) {
    const color = state.getCellColor(row, col);
    const dimension = Math.sqrt(state.gridSize);

    // Handle rainbow special case
    if (color === 'rainbow') {
      cell.classList.add('rainbow-cell');
      cell.classList.add(CONFIG.DISCRETE_RAINBOW ? 'discrete' : 'continuous');
      cell.style.backgroundColor = '';
      cell.innerHTML = ''; // Clear
      createRainbowMosaic(cell);
      // Add coordinates if enabled (after mosaic so it's on top)
      if (state.showCoordinates) {
        const x = col + 1;
        const y = dimension - row;
        const coordLabel = document.createElement('div');
        coordLabel.className = 'coord-label';
        coordLabel.textContent = `(${x},${y})`;
        cell.appendChild(coordLabel);
      }
    } else {
      cell.classList.remove('rainbow-cell', 'discrete', 'continuous');
      cell.innerHTML = ''; // Clear any mosaic
      const defaultColor = state.getDefaultCellColor(row, col);
      cell.style.backgroundColor = color || defaultColor;
      // Smooth transition
      cell.style.transition = 'background-color 0.15s ease';
      // Add coordinates if enabled
      if (state.showCoordinates) {
        const x = col + 1;
        const y = dimension - row;
        const coordLabel = document.createElement('div');
        coordLabel.className = 'coord-label';
        coordLabel.textContent = `(${x},${y})`;
        cell.appendChild(coordLabel);
      }
    }
  }
}
