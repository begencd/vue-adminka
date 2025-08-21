export type MoviesResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Movie[];
};

export type MovieAudio = {
  id: number;
  root_id: number;
  name: string;
  audio: string;
  created_at: string;
  movie: number;
};

export type SubTitle = {
  id: number;
  root_id: number;
  name: string;
  subtitle: string;
  language: string;
  created_at: string;
  movie: number;
};

export type Movie = {
  id: number;
  categories: Category[];
  audios: MovieAudio[];
  root_id: number | null;
  name: string;
  name_en: string;
  name_tk: string;
  name_ru: string;
  name_tr: string;
  thumbnail: string;
  thumbnail_en: string;
  thumbnail_tk: string;
  thumbnail_ru: string;
  thumbnail_tr: string;
  video: string;
  status: string;
  created_at: string;
  subtitles: SubTitle[];
};

export type Category = {
  id: number;
  image: string;
  name: string;
  name_en: string;
  name_tk: string;
  name_ru: string;
  name_tr: string;
  show_at_home?: boolean;
};

export type Banner = {
  id: number;
  movie: Movie;
  root_id: null | number;
  title: string;
  title_en: string;
  title_tk: string;
  title_ru: string;
  title_tr: string;
  description: string;
  description_en: string;
  description_tk: string;
  description_ru: string;
  description_tr: string;
  image: string;
  created_at: string;
};

export type MusicsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Music[];
};

export type Music = {
  id: number;
  categories: {
    id: number;
    name: string;
    name_en: string;
    name_tk: string;
    name_ru: string;
    name_tr: string;
  }[];
  artist: {
    id: number;
    name: string;
    name_en: string;
    name_tk: string;
    name_ru: string;
    name_tr: string;
  }[];
  name: string;
  cover: string;
  audio: string;
  language: string;
  created_at: string;
};

export type BooksResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Book[];
};

export type BookCategory = Category & {
  image: string;
};
export type Book = {
  id: number;
  categories: BookCategory[];
  root_id: null;
  name: string;
  cover: string;
  pdf: string;
  language: string;
  created_at: string;
};

export type VideosResponse = {
  count: number;
  next: null | string;
  previous: null | string;
  results: Video[];
};

export type Video = {
  id: number;
  categories: Category[];
  root_id: null;
  title: string;
  description: string;
  thumbnail: string;
  video: string;
  language: string;
  created_at: string;
};

export type FlightPosition = {
  hex: string;
  mode: string;
  sqwk: string;
  flight: string;
  alt: string;
  spd: string;
  hdg: string;
  lat: string;
  lon: string;
  rssi: string;
  msgs: string;
  ti: string;
};

export type PlacePhotosResponse = {
  count: number;
  next: null | string;
  previous: null | string;
  results: PlacePhoto[];
};

export type PlacePhoto = {
  id: number;
  root_id: null;
  place: string;
  photo: string;
};
