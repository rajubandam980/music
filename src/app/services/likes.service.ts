import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LikesService {

  private liked = new Set<string>(this.load());

  isLiked(song: any): boolean {
    return !!song && this.liked.has(this.key(song));
  }

  toggle(song: any): void {
    if (!song) return;

    const key = this.key(song);
    if (!this.liked.delete(key)) {
      this.liked.add(key);
    }

    try {
      localStorage.setItem('likedSongs', JSON.stringify([...this.liked]));
    } catch {
      // Storage unavailable: likes last for this session only.
    }
  }

  private key(song: any): string {
    return `${song.title}|${song.artist}`;
  }

  private load(): string[] {
    try {
      return JSON.parse(localStorage.getItem('likedSongs') ?? '[]');
    } catch {
      return [];
    }
  }
}