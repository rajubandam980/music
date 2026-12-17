import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SONGS } from '../../data/songs-data';
import { PlayerService } from '../../player.service';

@Component({
  selector: 'app-songs',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './songs.html',
  styleUrl: './songs.scss',
})
export class Songs {

  songs = SONGS;
  searchText = '';

  constructor(public playerService: PlayerService) {}

  get filteredSongs() {
    const term = this.searchText.trim().toLowerCase();

    if (!term) return this.songs;

    return this.songs.filter(song =>
      song.title.toLowerCase().includes(term) ||
      song.artist.toLowerCase().includes(term)
    );
  }

  get isListPlaying(): boolean {
    return this.playerService.isPlaying && this.songs.some(song => this.isCurrent(song));
  }

  isCurrent(song: any): boolean {
    return this.playerService.currentSong?.id === song.id;
  }

  playSong(song: any): void {
    if (this.isCurrent(song)) {
      this.playerService.togglePlayPause();
      return;
    }

    this.playerService.playSong(song, this.songs);
  }

  toggleAll(): void {
    if (this.playerService.currentSong) {
      this.playerService.togglePlayPause();
    } else if (this.songs.length) {
      this.playSong(this.songs[0]);
    }
  }
}