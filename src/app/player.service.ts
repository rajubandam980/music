import { Injectable, signal } from '@angular/core';
import { SONGS } from './data/songs-data';

const SAVE_KEY = 'lastPlayed';

@Injectable({
  providedIn: 'root'
})
export class PlayerService {

  songs = SONGS;
  playlist: any[] = [];
  currentIndex = 0;
  volume = 1;
  audio!: HTMLAudioElement;

  // Signals behind get/set, so the screen updates itself when these change
  private _currentSong = signal<any>(null);
  get currentSong() { return this._currentSong(); }
  set currentSong(value: any) { this._currentSong.set(value); }

  private _isPlaying = signal<boolean>(false);
  get isPlaying() { return this._isPlaying(); }
  set isPlaying(value: boolean) { this._isPlaying.set(value); }

  private _currentTime = signal<number>(0);
  get currentTime() { return this._currentTime(); }
  set currentTime(value: number) { this._currentTime.set(value); }

  private _duration = signal<number>(0);
  get duration() { return this._duration(); }
  set duration(value: number) { this._duration.set(value); }

  private _shuffle = signal<boolean>(false);
  get shuffle() { return this._shuffle(); }
  set shuffle(value: boolean) { this._shuffle.set(value); }

  private _repeat = signal<boolean>(false);
  get repeat() { return this._repeat(); }
  set repeat(value: boolean) { this._repeat.set(value); }

  private _isExpanded = signal<boolean>(false);
  get isExpanded() { return this._isExpanded(); }
  set isExpanded(value: boolean) { this._isExpanded.set(value); }

  private resumeAt = 0;
  private lastSave = 0;

  setAudio(audio: HTMLAudioElement): void {
    if (this.audio === audio) return;

    this.audio = audio;
    audio.volume = this.volume;

    audio.addEventListener('play', () => this.isPlaying = true);

    audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this.save();
    });

    audio.addEventListener('timeupdate', () => {
      this.currentTime = audio.currentTime;
      if (Date.now() - this.lastSave > 5000) this.save();
    });

    audio.addEventListener('loadedmetadata', () => {
      this.duration = audio.duration;
      if (this.resumeAt) {
        audio.currentTime = this.resumeAt;
        this.resumeAt = 0;
      }
    });

    audio.addEventListener('ended', () => this.playNext());

    this.setupLockScreen();

    if (this.currentSong) {
      audio.src = this.currentSong.songUrl;
    }
  }

  playSong(song: any, playlist: any[]): void {
    this.select(song, playlist);
    this.resumeAt = 0;

    if (!this.audio) return;

    this.audio.src = song.songUrl;
    this.play();
    this.save();
  }

  play(): void {
    if (!this.audio || !this.currentSong) return;

    this.audio.play()
      .then(() => this.showOnLockScreen())
      .catch(error => console.log('Play error:', error));
  }

  pause(): void {
    this.audio?.pause();
  }

  togglePlayPause(): void {
    if (!this.audio) return;

    if (this.audio.paused) {
      this.play();
    } else {
      this.pause();
    }
  }

  playNext(): void {
    const total = this.playlist.length;
    if (!total) return;

    let next = this.currentIndex + 1;

    if (this.shuffle && total > 1) {
      // any song except the current one
      next = (this.currentIndex + 1 + Math.floor(Math.random() * (total - 1))) % total;
    }

    if (next >= total) {
      if (!this.repeat) {
        this.pause();
        return;
      }
      next = 0;
    }

    this.playSong(this.playlist[next], this.playlist);
  }

  playPrevious(): void {
    // Like Spotify: restart the song first, go back on a second tap
    if (this.currentTime > 3 || this.currentIndex <= 0) {
      this.seek(0);
      return;
    }

    this.playSong(this.playlist[this.currentIndex - 1], this.playlist);
  }

  toggleShuffle(): void {
    this.shuffle = !this.shuffle;
    this.save();
  }

  toggleRepeat(): void {
    this.repeat = !this.repeat;
    this.save();
  }

  seek(seconds: number): void {
    if (!this.audio) return;

    this.audio.currentTime = seconds;
    this.currentTime = seconds;
  }

  changeVolume(value: number): void {
    this.volume = value;
    if (this.audio) this.audio.volume = value;
  }

  openFullPlayer(): void {
    this.isExpanded = true;
  }

  closeFullPlayer(): void {
    this.isExpanded = false;
  }

  loadDefaultSong(song: any, playlist: any[]): void {
    this.select(song, playlist);
    if (this.audio) this.audio.src = song.songUrl;
  }

  // Brings back the last song and position, or picks a random song
  initializePlayer(): void {
    if (this.currentSong) return;

    const saved = this.readSaved();
    const byId = (id: number) => this.songs.find(s => s.id === id);
    const last = byId(saved?.id);

    if (last) {
      const list = (saved.list ?? []).map(byId).filter(Boolean);
      this.shuffle = !!saved.shuffle;
      this.repeat = !!saved.repeat;
      this.resumeAt = saved.time || 0;
      this.currentTime = this.resumeAt;
      this.loadDefaultSong(last, list.length ? list : this.songs);
      return;
    }

    const random = this.songs[Math.floor(Math.random() * this.songs.length)];
    this.loadDefaultSong(random, this.songs);
  }

  private select(song: any, playlist: any[]): void {
    this.currentSong = song;
    this.playlist = playlist;
    this.currentIndex = playlist.findIndex(s => s.id === song.id);
  }

  private save(): void {
    if (!this.currentSong) return;
    this.lastSave = Date.now();

    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        id: this.currentSong.id,
        time: this.resumeAt || this.audio?.currentTime || 0,
        list: this.playlist.map(s => s.id),
        shuffle: this.shuffle,
        repeat: this.repeat
      }));
    } catch {
      // Storage unavailable: nothing to resume next time
    }
  }

  private readSaved(): any {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null');
    } catch {
      return null;
    }
  }

  private setupLockScreen(): void {
    if (!('mediaSession' in navigator)) return;

    const media = navigator.mediaSession;
    media.setActionHandler('play', () => this.play());
    media.setActionHandler('pause', () => this.pause());
    media.setActionHandler('previoustrack', () => this.playPrevious());
    media.setActionHandler('nexttrack', () => this.playNext());
    media.setActionHandler('seekto', e => this.seek(e.seekTime ?? 0));
  }

  private showOnLockScreen(): void {
    if (!('mediaSession' in navigator)) return;

    const song = this.currentSong;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: song.title,
      artist: song.artist,
      album: song.movie ?? '',
      artwork: [{ src: new URL(song.imageUrl, document.baseURI).href }]
    });
  }
}