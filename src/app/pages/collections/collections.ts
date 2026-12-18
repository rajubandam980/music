import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SONGS } from '../../data/songs-data';
import { PlayerService } from '../../player.service';

interface Collection {
  name: string;
  imageUrl: string;
  songs: any[];
}

@Component({
  selector: 'app-collections',
  imports: [],
  templateUrl: './collections.html',
  styleUrls: ['../playlists/playlists.scss', './collections.scss'],
})
export class Collections {

  playerService = inject(PlayerService);

  // 'album' or 'artist', set in app.routes.ts
  type: 'album' | 'artist' = inject(ActivatedRoute).snapshot.data['type'];

  items = this.group();
  selected: Collection | null = null;

  get heading(): string {
    return this.type === 'album' ? 'Albums' : 'Artists';
  }

  get coverBackground(): string {
    return `url("${this.selected?.imageUrl}")`;
  }

  get isSelectedPlaying(): boolean {
    return this.playerService.isPlaying && !!this.selected?.songs.some(s => this.isCurrent(s));
  }

  isCurrent(song: any): boolean {
    return this.playerService.currentSong?.id === song.id;
  }

  playSong(song: any, list: any[]): void {
    if (this.isCurrent(song)) {
      this.playerService.togglePlayPause();
    } else {
      this.playerService.playSong(song, list);
    }
  }

  togglePlay(item: Collection): void {
    const current = item.songs.find(s => this.isCurrent(s));
    this.playSong(current ?? item.songs[0], item.songs);
  }

  private group(): Collection[] {
    const groups = new Map<string, Collection>();

    for (const song of SONGS as any[]) {
      // A song with two singers ("A, B" or "A & B") appears under both
      const names: string[] = this.type === 'album'
        ? [song.movie]
        : (song.artist ?? '').split(/[,&]/);

      for (const raw of names) {
        const name = raw?.trim();
        if (!name) continue;

        if (!groups.has(name)) {
          groups.set(name, { name, imageUrl: song.imageUrl, songs: [] });
        }
        groups.get(name)!.songs.push(song);
      }
    }

    return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
  }
}