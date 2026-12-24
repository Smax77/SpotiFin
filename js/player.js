// Audio queue and playback control. Uses one <audio> element.

export class Player {
  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.audio.setAttribute('playsinline', '');
    this.queue = [];
    this.order = [];
    this.pos = 0;
    this.shuffle = false;
    this.repeat = 'off'; // 'off' | 'all' | 'one'
    this.contextLabel = '';
    this.current = null;
    this.loading = false;
    this.error = null;
    this.token = 0;
    this.resolver = null;
    this._skipModules = new Set();
    this._audioRetried = false;
    this.listeners = new Set();

    this.audio.addEventListener('playing', () => {
      this.loading = false;
      this.error = null;
      this.emit();
    });
    this.audio.addEventListener('pause', () => this.emit());
    this.audio.addEventListener('waiting', () => {
      this.loading = true;
      this.emit();
    });
    this.audio.addEventListener('durationchange', () => this.emit());
    this.audio.addEventListener('ended', () => this.handleEnded());
    this.audio.addEventListener('error', () => {
      if (!this.current) return;
      const failed = this.current._playedBy || this.current._m;
      if (failed) this._skipModules.add(failed);
      if (typeof window !== 'undefined' && typeof window.__clearStreamCache === 'function') {
        try { window.__clearStreamCache(); } catch (e) { /* ignore */ }
      }
      if (!this._audioRetried) {
        this._audioRetried = true;
        setTimeout(() => {
          if (this.current) this.loadCurrent(true).catch(() => {});
        }, 250);
        return;
      }
      this.loading = false;
      this.error = 'Could not load the audio stream.';
      this.emit();
    });
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) {
      try {
        fn(this);
      } catch (e) {
        console.error(e);
      }
    }
  }

  get playing() {
    return !this.audio.paused && !this.audio.ended && this.audio.readyState > 2;
  }

  get currentTime() {
    return this.audio.currentTime || 0;
  }

  get duration() {
    const d = this.audio.duration;
    return Number.isFinite(d) && d > 0 ? d : (this.current && this.current.duration) || 0;
  }

  get index() {
    return this.order[this.pos];
  }

  get upNext() {
    return this.order.slice(this.pos + 1).map((i) => this.queue[i]);
  }

  buildOrder(startIndex) {
    const n = this.queue.length;
    const idx = Array.from({ length: n }, (_, i) => i);
    if (!this.shuffle) {
      this.order = idx;
      this.pos = Math.max(0, Math.min(n - 1, startIndex));
      return;
    }
    // Shuffle the rest, keep the selected track first.
    const rest = idx.filter((i) => i !== startIndex);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    this.order = [startIndex, ...rest];
    this.pos = 0;
  }

  setQueue(tracks, startIndex = 0, contextLabel = '') {
    this.queue = tracks.slice();
    this.contextLabel = contextLabel;
    this.buildOrder(startIndex);
    return this.loadCurrent(true);
  }

  async loadCurrent(autoplay) {
    const track = this.index !== undefined ? this.queue[this.index] : null;
    const newTrack = this.current !== track;
    if (newTrack) {
      this._skipModules = new Set();
      this._audioRetried = false;
    }
    const token = ++this.token;
    this.current = track;
    this.error = null;
    this._retried = false;
    if (!track) {
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.emit();
      return;
    }
    this.loading = true;
    this.emit();
    try {
      if (!this.resolver) throw new Error('No music source is ready.');
      const stream = await this.resolver(track, { skip: [...this._skipModules] });
      if (token !== this.token) return;
      if (!stream || !stream.streamUrl) throw new Error('The module returned no stream URL.');
      if (stream.track && stream.track.audioQuality && !track.audioQuality) {
        track.audioQuality = stream.track.audioQuality;
      }
      this.audio.src = stream.streamUrl;
      this.audio.load();
      if (autoplay) {
        await this.audio.play();
      }
    } catch (err) {
      if (token !== this.token) return;
      this.loading = false;
      this.error = (err && err.message) || 'Playback failed.';
      this.emit();
    }
    if (token === this.token) {
      this.loading = false;
      this.emit();
    }
  }

  playAt(queueIndex) {
    const pos = this.order.indexOf(queueIndex);
    if (pos < 0) return;
    this.pos = pos;
    return this.loadCurrent(true);
  }

  toggle() {
    if (!this.current) return;
    if (this.audio.paused) {
      this.audio.play().catch((err) => {
        this.error = (err && err.message) || 'Playback failed.';
        this.emit();
      });
    } else {
      this.audio.pause();
    }
  }

  nextUser() {
    this.next(false);
  }

  next(auto) {
    if (!this.queue.length) return;
    const n = this.order.length;
    if (pos_valid(this.pos + 1, n)) {
      this.pos++;
      return this.loadCurrent(true);
    }
    if (auto && this.repeat === 'off') {
      this.audio.pause();
      this.emit();
      return;
    }
    this.pos = 0;
    return this.loadCurrent(true);
  }

  prev() {
    if (!this.queue.length) return;
    if (this.currentTime > 3) {
      this.audio.currentTime = 0;
      this.emit();
      return;
    }
    if (this.pos > 0) this.pos--;
    else if (this.repeat === 'all') this.pos = this.order.length - 1;
    else {
      this.audio.currentTime = 0;
      this.emit();
      return;
    }
    this.loadCurrent(true);
  }

  handleEnded() {
    if (this.repeat === 'one') {
      this.audio.currentTime = 0;
      this.audio.play().catch(() => {});
      return;
    }
    this.next(true);
  }

  seek(seconds) {
    if (!this.current) return;
    const d = this.duration;
    if (!d) return;
    this.audio.currentTime = Math.max(0, Math.min(d - 0.25, seconds));
    this.emit();
  }

  setShuffle(on) {
    this.shuffle = Boolean(on);
    if (this.shuffle) {
      const currentQueueIndex = this.index;
      const rest = this.queue.map((_, i) => i).filter((i) => i !== currentQueueIndex);
      for (let i = rest.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rest[i], rest[j]] = [rest[j], rest[i]];
      }
      this.order = currentQueueIndex === undefined ? rest : [currentQueueIndex, ...rest];
      this.pos = 0;
    } else {
      const currentQueueIndex = this.index;
      this.order = this.queue.map((_, i) => i);
      this.pos = currentQueueIndex === undefined ? 0 : currentQueueIndex;
    }
    this.emit();
  }

  cycleRepeat() {
    this.repeat = this.repeat === 'off' ? 'all' : this.repeat === 'all' ? 'one' : 'off';
    this.emit();
  }

  addToQueue(track, playNext = false) {
    if (playNext) {
      const insertAt = this.pos + 1;
      this.queue.push(track);
      this.order.splice(insertAt, 0, this.queue.length - 1);
    } else {
      this.queue.push(track);
      this.order.push(this.queue.length - 1);
    }
    if (!this.current) return this.loadCurrent(false);
    this.emit();
  }

  removeAt(orderPos) {
    if (orderPos <= 0 || orderPos >= this.order.length) return;
    const queueIndex = this.order[orderPos];
    this.order.splice(orderPos, 1);
    if (orderPos < this.pos) this.pos--;
    this.queue.splice(queueIndex, 1);
    this.order = this.order.map((i) => (i > queueIndex ? i - 1 : i));
    this.emit();
  }
}

function pos_valid(pos, n) {
  return pos >= 0 && pos < n;
}
