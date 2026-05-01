// Unified touch en mouse event handling

// Unified event listeners die werken voor zowel touch als mouse
function addUnifiedListener(element, handler) {
  let touchInProgress = false;

  // Touch events
  element.addEventListener('touchstart', (e) => {
    e.preventDefault();  // Prevent mouse emulation
    touchInProgress = true;
    handler(e.touches[0]);
  }, { passive: false });

  // Mouse events (alleen als niet touch)
  element.addEventListener('mousedown', (e) => {
    if (!touchInProgress) {
      handler(e);
    }
  });

  element.addEventListener('touchend', () => {
    setTimeout(() => touchInProgress = false, 300);
  });
}

// Get element op positie (werkt voor touch en mouse)
function getElementAtPoint(x, y) {
  return document.elementFromPoint(x, y);
}

// Audio system
const audioSystem = {
  audioCache: new Map(),

  // Load and cache an audio file
  loadAudio(filename) {
    if (!this.audioCache.has(filename)) {
      const audio = new Audio(filename); // filename now includes full path
      audio.preload = 'auto';
      this.audioCache.set(filename, audio);
    }
    return this.audioCache.get(filename);
  },

  // Play audio with volume control
  playAudio(filename, volume = 0.5) {
    try {
      const audio = this.loadAudio(filename);
      audio.volume = Math.min(1.0, Math.max(0.0, volume));
      audio.currentTime = 0; // Reset to start
      audio.play().catch(e => console.log('Audio play failed:', e));
    } catch (e) {
      console.log('Audio error:', e);
    }
  },

  // Play a random audio file from the number's directory
  playRandomNumberAudio(number, volume = 0.5) {
    const numberName = this.getNumberName(number);
    if (numberName) {
      this.playRandomFromDirectory(numberName, volume);
    }
  },

  // Get the directory name for a number
  getNumberName(number) {
    const numberNames = {
      1: 'one',
      2: 'two',
      3: 'three',
      4: 'four',
      5: 'five',
      6: 'six',
      7: 'seven',
      8: 'eight',
      9: 'nine',
      10: 'ten'
    };
    return numberNames[number];
  },

  // Play a random audio file from a specific directory
  async playRandomFromDirectory(directoryName, volume = 0.5) {
    try {
      // Get files from the directory (we'll create a list per directory)
      const files = this.getFilesForDirectory(directoryName);
      if (files.length > 0) {
        const randomFile = files[Math.floor(Math.random() * files.length)];
        const fullPath = `assets/${directoryName}/${randomFile}`;
        this.playAudio(fullPath, volume);
      }
    } catch (e) {
      console.log('Directory audio error:', e);
    }
  },

  // Get available files for each directory (hardcoded for now)
  getFilesForDirectory(directoryName) {
    // We'll populate these lists based on what's actually in each directory
    const directoryFiles = {
      'one': ['1oneb.mp3', '1onet.mp3'],
      'two': ['2doyoulikeshoes.mp3', '2iamtwo.mp3', '2orange.mp3', '2step2.mp3', '2twodancingshoes.mp3', '2welliliketwos.mp3'],
      'three': ['3iamthree.mp3', '3lookatme.mp3', '3lookatmeapplaus.mp3', '3three.mp3', '3threeb.mp3'],
      'four': ['4_four.mp3', '4_fourb.mp3', '4as4wecanfitthroughthe4door.mp3', '4four.mp3', '4green.mp3', '4haveyoumetmebefore.mp3', '4iamfour.mp3', '4imasquare.mp3', '4imfour.mp3', '4onthefloor.mp3', '4sides.mp3', '4sides4corners.mp3', '4thatswhat4sare4.mp3'],
      'five': ['5fiiiiiiive.mp3', '5fiiive.mp3', '5fingersononehand.mp3', '5getthispartystarted.mp3', '5highfive.mp3', '5iamfive.mp3', '5imfive.mp3', '5numberblocksexpress.mp3', '5only5canstopthetrain.mp3', '5oohifeelsoalive.mp3', '5oohoo.mp3', '5tothesidedownlowupabovetooslow.mp3', '5youinowthatyouvearrivedwhenyourewithnumberfive.mp3'],
      'six': ['6dice.mp3', '6imnumbersiximinthemix.mp3', '6letsroll.mp3', '6maketheshape.mp3', '6pickapatternpartypeople.mp3', '6playinggames.mp3', '6six.mp3', '6sixb.mp3', '6sixspotsonthedice.mp3', '6step6.mp3', '6thatshowiroll.mp3'],
      'seven': ['7imluckynumber7.mp3', '7makingrainbows.mp3', '7rainbow.mp3', '7rainbowtime.mp3', '7seven.mp3', '7sevenb.mp3'],
      'eight': ['8_eight.mp3', '8octoblock.mp3', '8octoblockb.mp3', '8octoblockline.mp3', '8one2345678run.mp3', '8one2345678tickle.mp3'],
      'nine': ['9atchoo.mp3', '9atchoob.mp3', '9iamnine.mp3', '9noin.mp3', '9threerowsofthreemakenine.mp3'],
      'ten': ['10TEN.mp3', '10ten.mp3', '10tenagain.mp3', '10tenblocks.mp3', '10tengreenbottles.mp3', '11tenandone.mp3'],
      'win': ['win1.mp3', 'winfootballcheer.mp3', 'winhaah.mp3', 'winhooraay.mp3'],
      'newgame': ['newgame.mp3']
    };
    return directoryFiles[directoryName] || [];
  },

  // Play win sound
  playWinSound(volume = 0.5) {
    this.playRandomFromDirectory('win', volume);
  },

  // Play new game sound
  playNewGameSound(volume = 0.5) {
    this.playRandomFromDirectory('newgame', volume);
  },

  // Create and play a simple beep sound
  playBeep(frequency = 800, duration = 100, volume = 0.3) {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch (e) {
      console.log('Beep generation failed:', e);
    }
  }
};

// Prevent unwanted interactions
function setupTouchOptimizations() {
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('selectstart', e => e.preventDefault());
  document.body.style.touchAction = 'none';  // Prevent zoom/pan
  document.body.style.userSelect = 'none';
  document.body.style.webkitUserSelect = 'none';
}
