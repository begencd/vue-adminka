import { ref, computed } from "vue";
import { defineStore } from "pinia";
import type { IMusicStateTypes } from "@/types/StoreTypes";
import type { MusicsResponse } from "@/types/ResponseTypes";

export const useMusicsStore = defineStore("musics", () => {
  const musicsPaginationData = ref<{ home: boolean }>({
    home: false,
  });
  const musicPaginationData = ref<IMusicStateTypes["musicPaginationData"]>({
    page: 1,
  });
  const musicsCategoriesPaginationData = ref<
    IMusicStateTypes["musicsPaginationData"]
  >({});
  const audio = ref<IMusicStateTypes["audio"]>(new Audio());
  const isPlaying = ref<IMusicStateTypes["isPlaying"]>(false);
  const currentTime = ref<IMusicStateTypes["currentTime"]>(0);
  const duration = ref<IMusicStateTypes["duration"]>(0);
  const isLooping = ref<IMusicStateTypes["isLooping"]>(false);
  const isShuffling = ref<IMusicStateTypes["isShuffling"]>(false);
  const progressPercent = ref<IMusicStateTypes["progressPercent"]>(0);
  const playlist = ref<IMusicStateTypes["playlist"]>([]);
  const currentIndex = ref<IMusicStateTypes["currentIndex"]>(0);
  const isActiveMiniMusicPlayer =
    ref<IMusicStateTypes["isActiveMiniMusicPlayer"]>(false);
  const activeMusic = ref<IMusicStateTypes["activeMusic"]>({});
  const categoryMusicsData = ref<
    Record<
      number,
      {
        musics: MusicsResponse["results"];
        currentPage: number;
        previousPage: number | null;
        nextPage: number | null;
      }
    >
  >({});
  const volume = ref(audio.value!.volume * 100 || 50);
  const isMuted = ref(false);
  const isLoadingAudio = ref(false); // Ses yükleme durumu

  const updateVolume = (newVolume: number) => {
    volume.value = newVolume;
    audio.value!.volume = newVolume / 100;
    isMuted.value = newVolume === 0;
  };

  const toggleMute = () => {
    if (isMuted.value) {
      audio.value!.volume = volume.value / 100 || 0.5;
      isMuted.value = false;
    } else {
      audio.value!.volume = 0;
      isMuted.value = true;
    }
  };

  const currentSong = computed(() => playlist.value[currentIndex.value] || {});

  audio.value!.addEventListener("timeupdate", () => updateProgress());
  audio.value!.addEventListener("ended", () => onEnded());
  audio.value!.addEventListener("loadedmetadata", () => updateDuration());

  const setPlaylistFromCategory = (
    selectedMusic: any,
    categoryMusics: any[]
  ) => {
    if (!selectedMusic || !selectedMusic.audio) {
      console.error("Geçersiz müzik verisi:", selectedMusic);
      return;
    }
    playlist.value = categoryMusics.filter(
      (music) => music && music.audio && typeof music.audio === "string"
    );
    currentIndex.value = playlist.value.findIndex(
      (music) => music.id === selectedMusic.id
    );
    if (currentIndex.value === -1) {
      console.error(
        "Seçilen müzik çalma listesinde bulunamadı:",
        selectedMusic
      );
      return;
    }
    activeMusic.value = selectedMusic;
    resetPlayback();
  };

  const togglePlay = () => {
    if (!audio.value || isLoadingAudio.value) return;
    if (isPlaying.value) {
      audio.value.pause();
      isPlaying.value = false;
    } else {
      audio.value
        .play()
        .then(() => {
          isPlaying.value = true;
        })
        .catch((error) => {
          console.error("Çalma hatası:", error);
          isPlaying.value = false;
        });
    }
  };

  const updateDuration = () => {
    if (audio.value) {
      duration.value = audio.value.duration || 0;
    }
  };

  const updateProgress = () => {
    if (audio.value) {
      currentTime.value = audio.value.currentTime || 0;
      duration.value = audio.value.duration || 0;
      progressPercent.value =
        duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0;
    }
  };

  const seek = (newProgress: number) => {
    if (
      audio.value &&
      duration.value > 0 &&
      newProgress >= 0 &&
      newProgress <= 100
    ) {
      const newTime = (newProgress / 100) * duration.value;
      audio.value.currentTime = newTime;
      currentTime.value = newTime;
      progressPercent.value = newProgress;
    }
  };

  const onEnded = () => {
    if (isLooping.value) {
      resetPlayback();
    } else {
      nextSong();
    }
  };

  const toggleLoop = () => {
    isLooping.value = !isLooping.value;
    if (audio.value) {
      audio.value.loop = isLooping.value;
    }
    if (isLooping.value && isShuffling.value) {
      isShuffling.value = false;
    }
  };

  const toggleMiniMusicPlayer = (value: boolean) => {
    isActiveMiniMusicPlayer.value = value;
  };

  const toggleShuffle = () => {
    isShuffling.value = !isShuffling.value;
    if (isShuffling.value && isLooping.value) {
      isLooping.value = false;
      if (audio.value) {
        audio.value.loop = false;
      }
    }
  };

  const getRandomIndex = () => {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * playlist.value.length);
    } while (newIndex === currentIndex.value && playlist.value.length > 1);
    return newIndex;
  };

  const nextSong = () => {
    if (playlist.value.length === 0) return;
    if (isShuffling.value) {
      currentIndex.value = getRandomIndex();
    } else if (currentIndex.value < playlist.value.length - 1) {
      currentIndex.value++;
    } else if (isLooping.value) {
      currentIndex.value = 0;
    } else {
      return;
    }
    resetPlayback();
  };

  const previousSong = () => {
    if (playlist.value.length === 0) return;
    if (currentIndex.value > 0) {
      currentIndex.value--;
    } else if (isLooping.value) {
      currentIndex.value = playlist.value.length - 1;
    } else {
      return;
    }
    resetPlayback();
  };

  const resetPlayback = async () => {
    if (playlist.value.length === 0) return;

    if (audio.value) {
      audio.value.pause();
      isPlaying.value = false;
      isLoadingAudio.value = true;
    }

    currentTime.value = 0;
    progressPercent.value = 0;
    activeMusic.value = playlist.value[currentIndex.value] || {};

    if (audio.value && activeMusic.value.audio) {
      try {
        audio.value.src = activeMusic.value.audio;
        audio.value.currentTime = 0;
        await audio.value.load();
        await audio.value.play();
        isPlaying.value = true;
      } catch (error) {
        console.error("Oynatma hatası:", error);
        isPlaying.value = false;
      } finally {
        isLoadingAudio.value = false;
      }
    } else {
      console.error("Geçerli bir ses dosyası yok:", activeMusic.value);
      isPlaying.value = false;
      isLoadingAudio.value = false;
    }
  };

  const formatTime = (time: number): string => {
    if (isNaN(time) || time <= 0) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const setActiveMusic = (music: IMusicStateTypes["activeMusic"]) => {
    if (!music || !music.audio) {
      console.error("Geçersiz müzik verisi:", music);
      return;
    }
    activeMusic.value = music;
    const index = playlist.value.findIndex((m) => m.id === music.id);
    if (index !== -1) {
      currentIndex.value = index;
    }
    resetPlayback();
  };

  const setMusicsPaginationData = (data: { home: boolean }) => {
    musicsPaginationData.value = data;
  };

  const setMusicPaginationData = (
    data: IMusicStateTypes["musicPaginationData"]
  ) => {
    musicPaginationData.value = data;
  };

  const setMusicsCategoriesPaginationData = (
    data: IMusicStateTypes["musicsPaginationData"]
  ) => {
    musicsCategoriesPaginationData.value = data;
  };

  const updateCategoryMusics = (
    categoryId: number,
    newMusics: MusicsResponse["results"],
    currentPage: number,
    next: string | null,
    previous: string | null
  ) => {
    const existingData = categoryMusicsData.value[categoryId] || {
      musics: [],
      currentPage: 1,
      previousPage: null,
      nextPage: null,
    };

    let updatedMusics = [...existingData.musics];

    newMusics.forEach((newMusic) => {
      if (!updatedMusics.some((music) => music.id === newMusic.id)) {
        updatedMusics.push(newMusic);
      }
    });

    const previousPage = previous ? currentPage - 1 : null;
    const nextPage = next ? currentPage + 1 : null;

    const pagesToKeep = [currentPage];
    if (previousPage) pagesToKeep.push(previousPage);
    if (nextPage) pagesToKeep.push(nextPage);

    updatedMusics = updatedMusics.filter((_) =>
      pagesToKeep.includes(
        musicsCategoriesPaginationData.value[categoryId]?.page || currentPage
      )
    );

    categoryMusicsData.value[categoryId] = {
      musics: updatedMusics,
      currentPage,
      previousPage,
      nextPage,
    };
  };

  return {
    musicsPaginationData,
    musicsCategoriesPaginationData,
    audio,
    isPlaying,
    currentTime,
    duration,
    progressPercent,
    playlist,
    currentIndex,
    currentSong,
    isLooping,
    isShuffling,
    activeMusic,
    isActiveMiniMusicPlayer,
    volume,
    isMuted,
    musicPaginationData,
    categoryMusicsData,
    updateVolume,
    toggleMute,
    setMusicsPaginationData,
    setMusicsCategoriesPaginationData,
    togglePlay,
    updateDuration,
    updateProgress,
    seek,
    onEnded,
    toggleLoop,
    toggleShuffle,
    setActiveMusic,
    setPlaylistFromCategory,
    toggleMiniMusicPlayer,
    nextSong,
    previousSong,
    formatTime,
    updateCategoryMusics,
    setMusicPaginationData,
  };
});
