import type { Component } from "vue";
import type {
  Book,
  Movie,
  MoviesResponse,
  Music,
  Video,
} from "./ResponseTypes";

export interface IAppStateTypes {
  locale: string;
}

export interface IModalTypes {
  id: string;
  component: Component;
  props?: Record<string, any>;
}

export interface IFilmStateTypes {
  moviesPaginationData: {
    page_size?: number;
    page: number;
    name?: string;
    search?: string;
    categories?: string;
  };
  activeMovieUrl: string | null;
  activeCategory: string | null;
  activeCategoryName: string | null;
  moviesList: Movie[];
}

export interface IKidsStateTypes {
  moviesPaginationData: {
    page_size?: number;
    page: number;
    name?: string;
    categories?: string;
    search?: string;
  };
  activeMovieUrl: string | null;
  kidsData: MoviesResponse;
}

export interface IMusicStateTypes {
  activeMusic: Partial<Music>;
  musicsPaginationData: {
    [key: string]: {
      page_size?: number;
      page: number;
      name?: string;
      categories?: string;
      search?: string;
    };
  };
  musicPaginationData: {
    page_size?: number;
    page: number;
    name?: string;
    categories?: string;
    search?: string;
  };
  audio: HTMLAudioElement | null;
  isPlaying: boolean;
  isLiked: boolean;
  currentTime: number;
  duration: number;
  progressPercent: number;
  playlist: Music[];
  currentIndex: number;
  isLooping: boolean;
  isActiveMiniMusicPlayer: boolean;
  isShuffling: boolean;
}

export interface Song {
  title: string;
  artist: string;
  src: string;
  cover?: string;
}

export interface IBookStateTypes {
  activeBookUrl: string;
  booksPaginationData: {
    page_size?: number;
    page: number;
    name?: string;
    categories?: string;
    search?: string;
  };
  activeCategory: string | null;
  activeCategoryName: string | null;
  booksList: Book[];
}

export interface IGamesStateTypes {
  selectedGame: IGame;
  games: IGame[];
}
export interface IGame {
  name: string;
  url: string;
  image: string;
}

export interface IVideosStateTypes {
  activeVideoUrl: string;
  videosPaginationData: {
    page_size?: number;
    page: number;
    name?: string;
    search?: string;
    categories?: string;
  };
  activeCategory: string | null;
  activeCategoryName: string | null;
  videosList: Video[];
}
