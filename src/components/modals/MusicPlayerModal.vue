<script lang="ts" setup>
import { ChevronDown, Volume2, VolumeX } from "lucide-vue-next";
import Button from "../app/Button.vue";
import { useModalStore } from "@/stores";
import { useMusicsStore } from "@/stores/musics";

const props = defineProps<{
  modalId: string;
}>();

const { closeModal } = useModalStore();
const musicStore = useMusicsStore();

const closeMusicPlayer = () => {
  closeModal(props.modalId);
  musicStore.toggleMiniMusicPlayer(true);
};
</script>

<template>
  <div
    class="player-bg flex flex-col items-center text-white overflow-hidden h-full py-4"
  >
    <div
      class="w-full flex items-center justify-center px-2 relative leading-[36px] h-[36px]"
    >
      <span class="text-sm font-medium">{{ $t("audioPage.played") }}</span>
      <div class="absolute left-4 top-0">
        <Button
          :icon="ChevronDown"
          class="!bg-dark-modal-bg hover:!bg-dark-modal-bg/80"
          @click="closeMusicPlayer"
        />
      </div>
    </div>

    <div class="w-full flex justify-center my-6">
      <div
        class="w-72 h-72 bg-gray-800 rounded-lg flex items-center justify-center"
      >
        <img
          v-if="musicStore.activeMusic.cover"
          :src="musicStore.activeMusic.cover"
          alt="Albüm Kapağı"
          class="w-full h-full object-cover rounded-lg"
        />
        <img
          class="rounded-lg w-full h-full object-cover"
          v-else
          src="../../assets/image/cover.jpg"
          alt=""
        />
      </div>
    </div>

    <div class="text-center mb-6">
      <h2 class="text-xl font-bold">{{ musicStore.activeMusic.name }}</h2>
      <p class="text-sm text-gray-400">
        {{ musicStore.activeMusic.artist?.[0].name }}
      </p>
    </div>

    <div class="w-full px-6 mb-6 flex items-center gap-2">
      <span class="text-xs text-gray-400">{{
        musicStore.formatTime(musicStore.currentTime)
      }}</span>
      <input
        type="range"
        v-model.number="musicStore.progressPercent"
        min="0"
        max="100"
        @input="musicStore.seek(musicStore.progressPercent)"
        class="flex-grow h-1 bg-gray-600 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
        :style="{ '--progress': `${musicStore.progressPercent}%` }"
      />
      <span class="text-xs text-gray-400">{{
        musicStore.formatTime(musicStore.duration)
      }}</span>
    </div>

    <div class="flex items-center gap-6 mb-6">
      <button
        @click="musicStore.toggleShuffle"
        :class="[
          'hover:text-white',
          {
            'text-white': musicStore.isShuffling,
            'text-gray-400': !musicStore.isShuffling,
          },
        ]"
      >
        <svg
          class="size-6 stroke-gray-400"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          stroke="#fff"
          stroke-width="1"
          stroke-linecap="square"
          stroke-linejoin="miter"
          fill="currentColor"
        >
          <path
            d="M21 16.0399H17.7707C15.8164 16.0399 13.9845 14.9697 12.8611 13.1716L10.7973 9.86831C9.67384 8.07022 7.84196 7 5.88762 7L3 7"
          />
          <path
            d="M21 7H17.7707C15.8164 7 13.9845 8.18388 12.8611 10.1729L10.7973 13.8271C9.67384 15.8161 7.84196 17 5.88762 17L3 17"
          />
          <path d="M19 4L22 7L19 10" />
          <path d="M19 13L22 16L19 19" />
        </svg>
      </button>
      <button
        @click="musicStore.previousSong"
        class="text-gray-400 hover:text-white"
        :disabled="musicStore.currentIndex === 0 && !musicStore.isLooping"
      >
        <svg class="size-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
        </svg>
      </button>
      <button
        @click="musicStore.togglePlay"
        class="bg-white text-dark-primary rounded-full p-3"
      >
        <svg
          v-if="!musicStore.isPlaying"
          class="size-6"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M8 5v14l11-7z" />
        </svg>
        <svg v-else class="size-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
        </svg>
      </button>
      <button
        @click="musicStore.nextSong"
        class="text-gray-400 hover:text-white"
        :disabled="
          musicStore.currentIndex === musicStore.playlist.length - 1 &&
          !musicStore.isLooping
        "
      >
        <svg class="size-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
        </svg>
      </button>
      <button
        @click="musicStore.toggleLoop"
        :class="[
          'hover:text-white',
          {
            'text-white': musicStore.isLooping,
            'text-gray-400': !musicStore.isLooping,
          },
        ]"
      >
        <svg class="size-6" viewBox="0 0 24 24" fill="currentColor">
          <path
            d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"
          />
        </svg>
      </button>
      <div class="flex items-center gap-2">
        <button
          @click="musicStore.toggleMute"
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
.player-bg {
  background-image: linear-gradient(to right, #434343 0%, black 100%);
}

input[type="range"] {
  background: linear-gradient(
    to right,
    #fff var(--progress),
    #535353 var(--progress)
  );
}
</style>
