import { Component } from '@angular/core';
import { PlayerService } from '../player.service';
import { LikesService } from '../services/likes.service';

@Component({
  selector: 'app-mini-player',
  imports: [],
  templateUrl: './mini-player.html',
  styleUrl: './mini-player.scss',
})
export class MiniPlayer {

  constructor(
    public playerService: PlayerService,
    public likes: LikesService
  ) {}

  get progressPercent(): number {
    const { currentTime, duration } = this.playerService;
    return duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  }

  openPlayer(): void {
    this.playerService.openFullPlayer();
  }

  onSeek(event: Event): void {
    this.playerService.seek(Number((event.target as HTMLInputElement).value));
  }

  formatTime(seconds: number): string {
    if (!seconds || isNaN(seconds)) return '0:00';

    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);

    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  }
}