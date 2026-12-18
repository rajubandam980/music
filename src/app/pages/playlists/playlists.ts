import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PLAYLISTS } from '../../data/playlists-data';
import { PlayerService } from '../../player.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-playlists',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './playlists.html',
  styleUrl: './playlists.scss',
})
export class Playlists {

  playlists = PLAYLISTS;
  selectedPlaylist: any = null;
  searchText = '';

  constructor(public playerService: PlayerService) {}

  get visibleSongs(): any[] {
    const songs: any[] = this.selectedPlaylist?.songs ?? [];
    const term = this.searchText.trim().toLowerCase();

    if (!term) return songs;

    return songs.filter(song =>
      `${song.title} ${song.artist}`.toLowerCase().includes(term)
    );
  }

  get coverBackground(): string {
    return `url("${this.selectedPlaylist?.imageUrl}")`;
  }

  get isPlaylistPlaying(): boolean {
    return this.playerService.isPlaying && this.isInPlaylist(this.selectedPlaylist);
  }

  openPlaylist(pl: any): void {
    this.selectedPlaylist = pl;
    this.searchText = '';
  }

  closePlaylist(): void {
    this.selectedPlaylist = null;
  }

  isCurrent(song: any): boolean {
    return this.playerService.currentSong?.id === song.id;
  }

  playSong(song: any): void {
    if (this.isCurrent(song)) {
      this.playerService.togglePlayPause();
      return;
    }

    // Pass the playlist's songs so Next / Previous stay inside it
    this.playerService.playSong(song, this.selectedPlaylist.songs);
  }

  playPlaylist(pl: any): void {
    if (pl.songs?.length) {
      this.playerService.playSong(pl.songs[0], pl.songs);
    }
  }

  togglePlaylist(): void {
    if (this.isInPlaylist(this.selectedPlaylist)) {
      this.playerService.togglePlayPause();
    } else {
      this.playPlaylist(this.selectedPlaylist);
    }
  }

  private isInPlaylist(pl: any): boolean {
    return !!pl?.songs?.some((song: any) => this.isCurrent(song));
  }
}