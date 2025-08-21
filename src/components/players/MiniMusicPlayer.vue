<script lang="ts" setup>
import { watch } from "vue";
import { useMusicsStore } from "@/stores/musics";
import MusicPlayerModal from "@/components/modals/MusicPlayerModal.vue";
import { useAppStore, useModalStore } from "@/stores";

import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Repeat,
  Shuffle,
  Volume2,
  VolumeX,
} from "lucide-vue-next";
import { storeToRefs } from "pinia";

const musicStore = useMusicsStore();
const { openModal } = useModalStore();
const { isMobile } = storeToRefs(useAppStore());

const openMusicPlayer = () => {
  if (!isMobile.value) return;
  openModal(MusicPlayerModal, {
    modalId: `music-player-${Date.now()}`,
    isWrapper: false,
  });
  musicStore.toggleMiniMusicPlayer(false);
};

watch(
  () => musicStore.currentTime,
  (newTime) => {
    if (musicStore.duration > 0) {
      const newProgress = (newTime / musicStore.duration) * 100;
      if (Math.abs(newProgress - musicStore.progressPercent) > 0.1) {
        musicStore.progressPercent = newProgress;
      }
    }
  }
);

watch(
  () => isMobile.value,
  (newValue) => {
    console.log("Mobile state changed:", newValue);
    // if (newValue) {
    //   musicStore.toggleMiniMusicPlayer(false);
    // }
  }
);
</script>

<template>
  <div
    class="fixed bottom-0 md:bottom-2 left-0 right-0 w-full md:w-[90%] bg-gradient-to-bl from-[#2a2a2a] to-[#121212] text-white flex items-center px-4 py-2 shadow-[0_-2px_10px_rgba(0,0,0,0.5)] z-50 gap-3 md:rounded-lg md:mx-auto"
    @click="openMusicPlayer"
  >
    <div class="flex items-center gap-2">
      <button
        v-if="!isMobile"
        @click.stop="musicStore.previousSong"
        class="bg-transparent border-none cursor-pointer text-gray-400 hover:text-white"
        :disabled="musicStore.currentIndex === 0 && !musicStore.isLooping"
      >
        <SkipBack class="size-5" />
      </button>

      <button
        @click.stop="musicStore.togglePlay"
        class="bg-transparent border-none cursor-pointer text-white"
      >
        <Play v-if="!musicStore.isPlaying" class="size-6" />
        <Pause v-else class="size-6" />
      </button>

      <button
        v-if="!isMobile"
        @click.stop="musicStore.nextSong"
        class="bg-transparent border-none cursor-pointer text-gray-400 hover:text-white"
        :disabled="
          musicStore.currentIndex === musicStore.playlist.length - 1 &&
          !musicStore.isLooping
        "
      >
        <SkipForward class="size-5" />
      </button>
    </div>

    <div class="flex items-center gap-2 flex-shrink-0">
      <div class="w-8 h-8 bg-gray-600 rounded">
        <img
          v-if="musicStore.activeMusic.cover"
          :src="musicStore.activeMusic.cover"
          alt="Albüm Kapağı"
          class="w-full h-full object-cover rounded"
        />
      </div>
      <div class="overflow-hidden whitespace-nowrap text-ellipsis">
        <span class="block text-sm font-medium">{{
          musicStore.activeMusic.name
        }}</span>
        <span class="text-xs text-gray-400">{{
          musicStore.activeMusic.artist?.[0].name ||
          $t("audioPage.undefinedSingerName")
        }}</span>
      </div>
    </div>

    <div v-if="!isMobile" class="flex items-center gap-2 flex-grow">
      <span class="text-xs text-gray-400">{{
        musicStore.formatTime(musicStore.currentTime)
      }}</span>
      <input
        type="range"
        :value="musicStore.progressPercent"
        min="0"
        max="100"
        @input="
          (e) => {
            const newValue = Number((e.target as HTMLInputElement).value);
            musicStore.progressPercent = newValue;
            musicStore.seek(newValue);
          }
        "
        class="flex-grow h-1 bg-gray-600 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
        :style="{ '--progress': `${musicStore.progressPercent}%` }"
      />
      <span class="text-xs text-gray-400">{{
        musicStore.formatTime(musicStore.duration)
      }}</span>
    </div>

    <div v-if="!isMobile" class="flex items-center gap-2">
      <button
        @click.stop="musicStore.toggleLoop"
        :class="[
          'bg-transparent border-none cursor-pointer',
          {
            'text-white': musicStore.isLooping,
            'text-gray-400': !musicStore.isLooping,
          },
        ]"
      >
        <Repeat class="size-5" />
      </button>

      <button
        @click.stop="musicStore.toggleShuffle"
        :class="[
          'bg-transparent border-none cursor-pointer',
          {
            'text-white': musicStore.isShuffling,
            'text-gray-400': !musicStore.isShuffling,
          },
        ]"
      >
        <Shuffle class="size-5" />
      </button>

      <div class="flex items-center gap-1">
        <button
          @click.stop="musicStore.toggleMute"
          class="bg-transparent border-none cursor-pointer"
        >
          <Volume2 v-if="!musicStore.isMuted" class="size-5 text-gray-400" />
          <VolumeX v-else class="size-5 text-gray-400" />
        </button>
        <input
          type="range"
          v-model.number="musicStore.volume"
          min="0"
          max="100"
          @input="musicStore.updateVolume(musicStore.volume)"
          class="w-16 h-1 bg-gray-600 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
          :style="{ '--progress': `${musicStore.volume}%` }"
        />
      </div>
    </div>
    <div
      class="absolute right-4 z-10 top-0 h-full flex items-center"
      v-if="isMobile"
    >
      <div class="flex items-center gap-1">
        <button
          @click.stop="musicStore.toggleMute"
          class="bg-transparent border-none cursor-pointer"
        >
          <Volume2 v-if="!musicStore.isMuted" class="size-5 text-gray-400" />
          <VolumeX v-else class="size-5 text-gray-400" />
        </button>
        <input
          type="range"
          v-model.number="musicStore.volume"
          min="0"
          max="100"
          @input="musicStore.updateVolume(musicStore.volume)"
          class="w-16 h-1 bg-gray-600 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
          :style="{ '--progress': `${musicStore.volume}%` }"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
input[type="range"] {
  background: linear-gradient(
    to right,
    #a855f7 var(--progress),
    #535353 var(--progress)
  );
}
</style>
