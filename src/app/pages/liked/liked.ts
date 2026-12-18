import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SONGS } from '../../data/songs-data';
import { PlayerService } from '../../player.service';
import { LikesService } from '../../services/likes.service';

@Component({
  selector: 'app-liked',
  imports: [RouterLink],
  templateUrl: './liked.html',
  styleUrls: ['../playlists/playlists.scss', './liked.scss'],
})
export class Liked {

  playerService = inject(PlayerService);
  likes = inject(LikesService);

  get songs(): any[] {
    return SONGS.filter(song => this.likes.isLiked(song));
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
    } else {
      this.playerService.playSong(song, this.songs);
    }
  }

  togglePlay(): void {
    const songs = this.songs;
    if (!songs.length) return;

    this.playSong(songs.find(song => this.isCurrent(song)) ?? songs[0]);
  }
}