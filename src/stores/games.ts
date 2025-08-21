import type { IGame, IGamesStateTypes } from "@/types/StoreTypes";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useGamesStore = defineStore("games", () => {
  const games = ref<IGamesStateTypes["games"]>([
    // {
    //   name: "2048",
    //   url: "/games/2048/index.html",
    //   image: "/src/assets/image/games/2048.png",
    // },
    // {
    //   name: "FloppyBird",
    //   url: "/games/floppybird/index.html",
    //   image: "/src/assets/image/games/floppybird.png",
    // },
    // {
    //   name: "T Runner",
    //   url: "/games/t-rex-runner/index.html",
    //   image: "/src/assets/image/games/t-rax-runner.png",
    // },

    {
      name: "Onet",
      url: "/games/onet/index.html",
      image: "/src/assets/image/games/onet.png",
    },
    {
      name: "Minesweeper",
      url: "/games/minesweeper/index.html",
      image: "/src/assets/image/games/minesweeper.jpg",
    },
    {
      name: "Stack",
      url: "/games/stack/index.html",
      image: "/src/assets/image/games/stack.png",
    },
  ]);
  const selectedGame = ref<IGamesStateTypes["selectedGame"]>();

  const setSelectGame = (game: IGame) => () => {
    selectedGame.value = game;
  };

  return { games, selectedGame, setSelectGame };
});
