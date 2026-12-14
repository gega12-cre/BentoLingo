// SOUND ENGINE - BentoLingo: Tasty Word Quest
// Web Audio API native sound synthesis, no external .mp3 files needed

const SoundEngine = {
  context: null,
  isMuted: false,
  initialized: false,

  init() {
    if (this.initialized) return;
    try {
      this.context = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported or blocked initially');
    }
  },

  toggleMute() {
    this.isMuted = !this.isMuted;
    // Guardar preferencia en localStorage
    try {
      localStorage.setItem('bentolingo_muted', this.isMuted ? '1' : '0');
    } catch (e) {
      console.warn('localStorage not available');
    }
    return this.isMuted;
  },

  isAudioBlocked() {
    return !this.context || this.context.state === 'suspended';
  },

  async ensureUnblocked() {
    if (this.isAudioBlocked()) {
      if (this.context) {
        try {
          await this.context.resume();
        } catch (e) {
          console.warn('Could not resume AudioContext');
        }
      }
    }
  },

  // Sonido de acierto (arpegio ascendente suave)
  playCorrectSound() {
    this.ensureUnblocked();
    if (this.isMuted || !this.context) return;

    const oscillator = this.context.createOscillator();
    const gainNode = this.context.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = 440; // La4
    oscillator.frequency.exponentialRampToValueAtTime(880, this.context.currentTime + 1.5); // Arpegio ascendente

    gainNode.gain.setValueAtTime(0.3, this.context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 1.5);

    oscillator.connect(gainNode);
    gainNode.connect(this.context.destination);

    oscillator.start(this.context.currentTime);
    oscillator.stop(this.context.currentTime + 1.5);
  },

  // Sonido de error (tono grave corto)
  playErrorSound() {
    this.ensureUnblocked();
    if (this.isMuted || !this.context) return;

    const oscillator = this.context.createOscillator();
    const gainNode = this.context.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = 200; // tono grave
    oscillator.frequency.exponentialRampToValueAtTime(400, this.context.currentTime + 0.5); // subida corta

    gainNode.gain.setValueAtTime(0.2, this.context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.5);

    oscillator.connect(gainNode);
    gainNode.connect(this.context.destination);

    oscillator.start(this.context.currentTime);
    oscillator.stop(this.context.currentTime + 0.5);
  },

  // Sonido de fin de partida / subida de rango (fanfarria breve)
  playFanfareSound() {
    this.ensureUnblocked();
    if (this.isMuted || !this.context) return;

    const gainNode = this.context.createGain();
    const osc1 = this.context.createOscillator();
    const osc2 = this.context.createOscillator();

    // Armónica principal
    osc1.type = 'sine';
    osc1.frequency.value = 523; // Do5

    // Armónica superior
    osc2.type = 'sine';
    osc2.frequency.value = 659; // Mi5

    gainNode.gain.setValueAtTime(0.25, this.context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 1.0);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(this.context.destination);

    osc1.start(this.context.currentTime);
    osc2.start(this.context.currentTime);
    osc1.stop(this.context.currentTime + 1.0);
    osc2.stop(this.context.currentTime + 1.0);
  }
};

// Inicializar al cargar
SoundEngine.init();

// Restaurar estado desde localStorage si existe
try {
  const stored = localStorage.getItem('bentolingo_muted');
  if (stored === '1') {
    SoundEngine.isMuted = true;
  }
} catch (e) {
  console.warn('Could not restore mute state');
}

export { SoundEngine };