import { Component, HostListener } from '@angular/core';
import { PlayerService } from '../player.service';
import { LikesService } from '../services/likes.service';


@Component({
  selector: 'app-full-player',
  imports: [],
  templateUrl: './full-player.html',
  styleUrl: './full-player.scss',
})
export class FullPlayer {

  /** Fired when the Queue button is tapped. */
    showQueue = false;

  // Songs after the current one; with shuffle, all the others
  get upNext(): any[] {
    const { playlist, currentIndex, shuffle } = this.playerService;
    return shuffle
      ? playlist.filter((_, i) => i !== currentIndex)
      : playlist.slice(currentIndex + 1);
  }

  playFromQueue(song: any): void {
    this.playerService.playSong(song, this.playerService.playlist);
  }

  constructor(
    public playerService: PlayerService,
    private likes: LikesService
  ) {}

  get backdropImage(): string {
    const url = this.playerService.currentSong?.imageUrl;
    return url ? `url("${url}")` : 'none';
  }

  get progressPercent(): number {
    const { currentTime, duration } = this.playerService;
    return duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  }

  get remainingTime(): number {
    return Math.max(0, this.playerService.duration - this.playerService.currentTime);
  }

  get isLiked(): boolean {
    return this.likes.isLiked(this.playerService.currentSong);
  }

  toggleLike(): void {
    this.likes.toggle(this.playerService.currentSong);
  }

  onSeek(event: Event): void {
    this.playerService.seek(Number((event.target as HTMLInputElement).value));
  }

  // Keyboard shortcuts: Space = play/pause, arrows = previous/next, Esc = close
  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
        if (event.key === 'Escape') {
      if (this.showQueue) {
        this.showQueue = false;
        return;
      }
      this.closePlayer();
      return;
    }

    // Let focused buttons and the slider handle their own keys.
    const target = event.target as HTMLElement;
    if (target.closest('button, input, textarea, select')) return;

    if (event.key === ' ') {
      event.preventDefault();
      this.playerService.togglePlayPause();
    } else if (event.key === 'ArrowRight') {
      this.playerService.playNext();
    } else if (event.key === 'ArrowLeft') {
      this.playerService.playPrevious();
    }
  }

  formatTime(seconds: number): string {
    if (!seconds || isNaN(seconds)) {
      return '0:00';
    }

    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);

    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  }

  closePlayer(): void {
    this.playerService.closeFullPlayer();
  }
}