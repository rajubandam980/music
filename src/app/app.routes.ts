import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
// import { Login } from './pages/login/login';
// import { Register } from './pages/register/register';
import { Songs } from './pages/songs/songs';
import { Playlists } from './pages/playlists/playlists';
import { Admin } from './pages/admin/admin';
import { PlaylistDetails } from './pages/playlist-details/playlist-details';
import { Profile } from './components/profile/profile';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Collections } from './pages/collections/collections';
import { Liked } from './pages/liked/liked';

export const routes: Routes = [

    {
        path:"", component:Home
    },
    {
    path: 'login',
    component: Login
    },
    {
        path: 'register',
        component: Register
    },
    {
    path: 'songs',
    component: Songs
   },
     {
    path: 'playlists',
    component: Playlists
  },
  // {
  //   path: 'admin',
  //   component: Admin
  // },
  { 
    path: 'profile',
    component: Profile
  },
  { path: 'albums', component: Collections, data: { type: 'album' } },
{ path: 'artists', component: Collections, data: { type: 'artist' } },
{ path: 'liked', component: Liked }
//   {
//   path: 'playlist/:id',
//   component: PlaylistDetails
// }

]
