import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    component: () => import("@/layouts/index.vue"),
    name: "Layout",
    children: [
      {
        path: "",
        name: "Home",
        component: () => import("@/pages/home/index.vue"),
      },
      {
        path: "films",
        name: "Films",
        component: () => import("@/pages/films/index.vue"),
      },
      {
        path: "films/:categoryid",
        name: "FilmsCategory",
        component: () => import("@/pages/films/[categoryid]/index.vue"),
      },
      {
        path: "musics",
        name: "Musics",
        component: () => import("@/pages/musics/index.vue"),
      },
      {
        path: "musics/:categoryid",
        name: "MusicsCategory",
        component: () => import("@/pages/musics/[categoryid]/index.vue"),
      },
      {
        path: "books",
        name: "Books",
        component: () => import("@/pages/books/index.vue"),
      },
      {
        path: "books/:categoryid",
        name: "BooksCategory",
        component: () => import("@/pages/books/[categoryid]/index.vue"),
      },
      {
        path: "games",
        name: "Games",
        component: () => import("@/pages/games/index.vue"),
      },
      {
        path: "videos",
        name: "Videos",
        component: () => import("@/pages/videos/index.vue"),
      },
      {
        path: "videos/:categoryid",
        name: "VideosCategory",
        component: () => import("@/pages/videos/[categoryid]/index.vue"),
      },
      {
        path: "kids",
        name: "Kids",
        component: () => import("@/pages/kids/index.vue"),
      },
      {
        path: "flight-info",
        name: "FlightInfo",
        component: () => import("@/pages/flight-info/index.vue"),
      },
    ],
  },
  {
    path: "/test",
    name: "Test",
    component: () => import("@/pages/test.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
