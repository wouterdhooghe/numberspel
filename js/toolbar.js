// Toolbar rendering en events

let toolbarEventsInitialized = false;

function renderNumberblockToolbar() {
  const container = document.getElementById('numberblock-selector');
  container.innerHTML = '';

  for (let num = 1; num <= 10; num++) {
    const button = document.createElement('button');
    button.className = 'numberblock-btn';
    button.dataset.number = num;

    // Special handling voor 7 (rainbow)
    if (num === 7) {
      button.classList.add('rainbow-btn');
    }

    // Image
    const img = document.createElement('img');
    img.src = getNumberblockImage(num);
    img.alt = `Numberblock ${num}`;
    img.onerror = () => {
      // Fallback: colored square with number
      const color = NUMBERBLOCKS[num].color === 'rainbow' ? '#FFFFFF' : NUMBERBLOCKS[num].color;
      button.innerHTML = `<span style="color: ${color}; font-size: 32px; font-weight: bold;">${num}</span>`;
    };

    button.appendChild(img);

    // Selection indicator
    if (num === state.selectedNumber) {
      button.classList.add('selected');
    }

    container.appendChild(button);
  }
}

function setupNumberblockEvents() {
  const container = document.getElementById('numberblock-selector');
  addUnifiedListener(container, (e) => {
    const btn = e.target.closest('.numberblock-btn');
    if (btn) {
      const num = parseInt(btn.dataset.number);
      // Play random audio for this number
      audioSystem.playRandomNumberAudio(num, 0.7);
      state.setSelectedNumber(num);
    }
  });
}

function renderSizeToolbar() {
  const container = document.getElementById('size-selector');
  container.innerHTML = '';

  SQUARE_NUMBERS.forEach(sqNum => {
    const button = document.createElement('button');
    button.className = 'size-btn';
    button.dataset.size = sqNum;

    const dimension = Math.sqrt(sqNum);

    // Try to load image
    const img = document.createElement('img');
    img.src = getNumberblockImage(sqNum);
    img.alt = `${sqNum} (${dimension}×${dimension})`;
    img.onerror = () => {
      // Fallback voor ontbrekende images (shouldn't happen for numbers 1-121)
      button.innerHTML = `
        <div class="size-fallback">
          <div class="size-number">${sqNum}</div>
          <div class="size-dimensions">${dimension}×${dimension}</div>
        </div>
      `;
    };

    button.appendChild(img);

    // Selection indicator
    if (sqNum === state.gridSize) {
      button.classList.add('selected');
    }

    container.appendChild(button);
  });
}

function setupSizeEvents() {
  const container = document.getElementById('size-selector');
  addUnifiedListener(container, (e) => {
    const btn = e.target.closest('.size-btn');
    if (btn) {
      const size = parseInt(btn.dataset.size);
      // No more confirm popups - just change size directly
      state.setGridSize(size);
    }
  });
}
