<template>
  <div
    ref="playerContainer"
    class="video-container"
    @mousemove="showControlsHandler"
    @mouseleave="hideControlsDelayed"
    @click="togglePlay"
    :class="{ playing: isPlaying, openFullScreen: isFullscreen }"
  >
    <video
      ref="videoPlayer"
      id="main-video"
      :src="filmData?.video"
      :muted="filmData?.audios?.length > 0 ? true : isMuted"
      @play="handlePlay"
      @pause="handlePause"
      @seeked="handleSeeked"
      @loadedmetadata="handleVideoLoadedMetadata"
      @waiting="handleVideoWaiting"
      @playing="handleVideoPlaying"
      @timeupdate="updateTime"
      @ended="handleEnded"
      @progress="updateBufferProgress"
      preload="metadata"
    >
      <!-- Altyazılar görünüyorsa aşağıdaki kod aktif hale getirilir -->
      <!--
      <template
        v-if="filmData && filmData.subtitles && filmData.subtitles.length > 0"
      >
        <track
          v-for="sub in filmData.subtitles"
          :key="sub.id || sub.language"
          kind="subtitles"
          :label="sub.label || sub.language"
          :srclang="sub.language"
          :src="sub.subtitle"
        />
      </template>
      -->
    </video>

    <audio
      v-if="filmData?.audios?.length > 0"
      ref="audioPlayer"
      class="audio-player"
      @loadedmetadata="handleAudioLoadedMetadata"
      @play="handleAudioPlay"
      @pause="handleAudioPause"
      @progress="updateBufferProgress"
      preload="metadata"
    ></audio>

    <div v-if="!mediaReady || isLoading" class="videoSpinner">
      <div class="spinner"></div>
    </div>

    <div v-if="error" class="error-message">Error: {{ error }}</div>

    <div
      class="controls"
      :class="{ active: showControls }"
      @mouseenter="showControlsHandler"
      @mouseleave="hideControlsDelayed"
    >
      <div ref="progressArea" class="progress-area relative" @click.stop>
        <div class="buffer-bar" :style="{ width: bufferProgress + '%' }"></div>
        <input
          type="range"
          min="0"
          :max="duration"
          :value="currentTime"
          class="progress-bar"
          step="0.1"
          @input="seekVideo"
          @click.stop
          aria-label="progress bar"
          :style="{ background: progressBarBackground }"
        />
        <span></span>
      </div>

      <div class="controls-list">
        <div class="controls-left">
          <span class="icon">
            <Play v-if="!isPlaying" />
            <Pause v-else />
          </span>

          <span class="icon volume">
            <span class="controls-icons volume_icon" @click.stop="toggleMute">
              <VolumeOff v-if="isMuted || volume === 0" />
              <Volume1 v-else-if="volume < 0.5" />
              <Volume2 v-else />
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              :value="volume"
              class="volume_range"
              @input="setVolume"
              aria-label="volume slider"
              @click.stop
            />
          </span>

          <div class="timer">
            <span class="current">{{ formattedCurrentTime }}</span> /
            <span class="duration">{{ formattedDuration }}</span>
          </div>
        </div>

        <div class="controls-right">
          <span
            v-if="filmData?.audios?.length > 0"
            class="icon settingsBtn"
            :class="{ active: showSettingsMenu }"
            @click.stop="toggleSettingsMenu"
          >
            <Settings />
          </span>

          <span class="icon fullscreen" @click.stop="toggleFullscreen">
            <span class="controls-icons">
              <Fullscreen v-if="!isFullscreen" />
              <Minimize v-else />
            </span>
          </span>
        </div>
      </div>
    </div>

    <div
      v-if="filmData?.audios?.length > 0"
      id="settings"
      :class="{ active: showSettingsMenu }"
      @click.stop
    >
      <div class="playback">
        <span>{{ $t("voices") }}</span>
        <ul>
          <li
            v-for="(audio, index) in filmData.audios"
            :key="audio.id || index"
            :class="{ active: selectedAudioIndex === index }"
            @click="changeAudioTrack(index)"
          >
            {{ audio.language }}
          </li>
        </ul>
      </div>
      <!-- Altyazılar görünüyorsa aşağıdaki kod aktif hale getirilir -->
      <!--
      <div
        v-if="filmData && filmData.subtitles && filmData.subtitles.length > 0"
        class="playback"
      >
        <span>Altyazılar</span>
        <ul>
          <li
            :class="{ active: !selectedSubtitle }"
            @click="selectSubtitle(null)"
          >
            Kapalı
          </li>
          <li
            v-for="sub in availableSubtitles"
            :key="sub.language || sub.label"
            :class="{
              active: selectedSubtitle === (sub.language || sub.label),
            }"
            @click="selectSubtitle(sub.language || sub.label)"
          >
            {{ sub.label || sub.language }}
          </li>
        </ul>
      </div>
      -->
    </div>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  onBeforeUnmount,
  computed,
  watch,
  nextTick,
} from "vue";
import {
  Play,
  Pause,
  Settings,
  Fullscreen,
  Volume1,
  Volume2,
  VolumeOff,
  Minimize,
} from "lucide-vue-next";

const props = defineProps({
  filmData: {
    type: Object,
    required: true,
    default: () => ({ video: "", audios: [], subtitles: [] }),
  },
});

// DOM Refs
const playerContainer = ref(null);
const videoPlayer = ref(null);
const audioPlayer = ref(null);

// State Refs
const videoLoaded = ref(false);
const audioLoaded = ref(false);
const isLoading = ref(true);
const error = ref(null);
const isPlaying = ref(false);
const isMuted = ref(false);
const volume = ref(1);
const previousVolume = ref(1);
const currentTime = ref(0);
const duration = ref(0);
const isFullscreen = ref(false);
const showControls = ref(true);
const controlsTimeout = ref(null);
const showSettingsMenu = ref(false);
const selectedAudioIndex = ref(0);
const audioLoadContext = ref({ wasPlaying: false, targetTime: 0 });
const bufferProgress = ref(0);
const isSeeking = ref(false);

const mediaReady = computed(() => {
  const hasAudio = props.filmData?.audios?.length > 0;
  return (
    videoLoaded.value &&
    (audioLoaded.value || !hasAudio) &&
    !!videoPlayer.value &&
    (!hasAudio || !!audioPlayer.value)
  );
});

const formattedCurrentTime = computed(() => formatTime(currentTime.value));
const formattedDuration = computed(() => formatTime(duration.value));

const progressBarBackground = computed(() => {
  const progress = (currentTime.value / duration.value) * 100 || 0;
  return `linear-gradient(to right, var(--color-green) 0%, var(--color-green) ${progress}%, #f0f0f063 ${progress}%, #f0f0f063 100%)`;
});

const updateTime = () => {
  if (!videoPlayer.value || isSeeking.value) return;
  currentTime.value = videoPlayer.value.currentTime || 0;
};

const handleVideoLoadedMetadata = () => {
  if (!videoPlayer.value) return;
  videoLoaded.value = true;
  duration.value = videoPlayer.value.duration || 0;
  if (!props.filmData?.audios?.length) {
    isMuted.value = videoPlayer.value.muted;
    volume.value = videoPlayer.value.volume;
  }
  updateBufferProgress();
  checkMediaReady();
};

const handleAudioLoadedMetadata = () => {
  if (!audioPlayer.value) {
    audioLoaded.value = false;
    checkMediaReady();
    return;
  }
  audioLoaded.value = true;
  audioPlayer.value.volume = volume.value;
  audioPlayer.value.muted = isMuted.value;
  updateBufferProgress();
  checkMediaReady();
};

const handleAudioLoadError = (e) => {
  if (e.target === audioPlayer.value) {
    error.value = "Ses dosyası yüklenemedi.";
    audioLoaded.value = false;
    isLoading.value = false;
    checkMediaReady();
  }
};

const checkMediaReady = () => {
  const hasAudio = props.filmData?.audios?.length > 0;
  const isReady =
    videoLoaded.value &&
    (audioLoaded.value || !hasAudio) &&
    !!videoPlayer.value &&
    (!hasAudio || !!audioPlayer.value);

  if (isReady) {
    if (isLoading.value) {
      isLoading.value = false;
    }
    error.value = null;
    if (!isPlaying.value && !isSeeking.value) {
      togglePlay();
    }
  } else {
    if (!isLoading.value && !error.value) {
      isLoading.value = true;
    }
  }
};

const updateBufferProgress = () => {
  if (!videoPlayer.value || !duration.value) {
    bufferProgress.value = 0;
    return;
  }

  let videoBufferedEnd = 0;
  let audioBufferedEnd = 0;

  if (videoPlayer.value.buffered.length > 0) {
    videoBufferedEnd = videoPlayer.value.buffered.end(
      videoPlayer.value.buffered.length - 1
    );
  }

  if (
    props.filmData?.audios?.length > 0 &&
    audioPlayer.value &&
    audioPlayer.value.buffered.length > 0
  ) {
    audioBufferedEnd = audioPlayer.value.buffered.end(
      audioPlayer.value.buffered.length - 1
    );
  }

  const bufferedEnd =
    props.filmData?.audios?.length > 0
      ? Math.min(videoBufferedEnd, audioBufferedEnd)
      : videoBufferedEnd;

  bufferProgress.value = (bufferedEnd / duration.value) * 100 || 0;
};

const syncAudioWithVideo = () => {
  if (
    props.filmData?.audios?.length > 0 &&
    audioPlayer.value &&
    videoPlayer.value
  ) {
    const videoTime = videoPlayer.value.currentTime ?? 0;
    const audioTime = audioPlayer.value.currentTime;
    if (Math.abs(audioTime - videoTime) > 0.2) {
      audioPlayer.value.currentTime = videoTime;
    }
    if (!videoPlayer.value.paused && audioPlayer.value.paused) {
      audioPlayer.value.play().catch(handleAudioPlayError);
    } else if (videoPlayer.value.paused && !audioPlayer.value.paused) {
      audioPlayer.value.pause();
    }
  }
};

const handlePlay = () => {
  isPlaying.value = true;
  syncAudioWithVideo();
  showControlsHandler();
  hideControlsDelayed();
};

const handlePause = () => {
  isPlaying.value = false;
  if (
    props.filmData?.audios?.length > 0 &&
    audioPlayer.value &&
    !audioPlayer.value.paused
  ) {
    audioPlayer.value.pause();
  }
  showControlsHandler();
  stopHideTimer();
};

const handleSeeked = () => {
  if (!videoPlayer.value) return;
  syncAudioWithVideo();
  isSeeking.value = false;
  if (isPlaying.value && videoPlayer.value.paused) {
    videoPlayer.value.play().catch((e) => {
      error.value = "Video oynatma başarısız: " + e.message;
      isLoading.value = false;
    });
  }
};

const handleVideoWaiting = () => {
  if (!isSeeking.value && !isLoading.value) {
    isLoading.value = true;
  }
};

const handleVideoPlaying = () => {
  if (isLoading.value) {
    isLoading.value = false;
  }
  syncAudioWithVideo();
};

const handleAudioPlay = () => {};
const handleAudioPause = () => {};

const handleEnded = () => {
  isPlaying.value = false;
  currentTime.value = 0;
  if (videoPlayer.value) videoPlayer.value.currentTime = 0;
  if (props.filmData?.audios?.length > 0 && audioPlayer.value)
    audioPlayer.value.currentTime = 0;
  showControlsHandler();
  stopHideTimer();
};

const handleAudioPlayError = (e) => {
  let message = "Audio could not be played.";
  if (e.name === "NotAllowedError") {
    message =
      "The browser has blocked automatic audio playback. Click to play.";
  } else if (e.name === "NotSupportedError") {
    message = "Audio format is not supported.";
  } else if (e.target === audioPlayer.value && e.target.error) {
    switch (e.target.error.code) {
      case MediaError.MEDIA_ERR_ABORTED:
        message = "Audio playback has stopped.";
        break;
      case MediaError.MEDIA_ERR_NETWORK:
        message = "The audio failed to download due to a network error.";
        break;
      case MediaError.MEDIA_ERR_DECODE:
        message = "An audio playback error occurred.";
        break;
      case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
        message = "Audio format or source is not supported.";
        break;
      default:
        message = "An unknown audio error occurred.";
        break;
    }
  }
  error.value = message;
  if (videoPlayer.value && !videoPlayer.value.paused) {
    videoPlayer.value.pause();
  }
  if (!isLoading.value || !videoPlayer.value?.waiting) {
    isLoading.value = false;
  }
};

const togglePlay = () => {
  if (!videoPlayer.value || !mediaReady.value) {
    return;
  }
  if (videoPlayer.value.paused || videoPlayer.value.ended) {
    if (error.value?.includes("automatic audio")) error.value = null;
    videoPlayer.value.play().catch((e) => {
      let message = "The video could not be played.";
      if (e.name === "NotAllowedError") {
        message = "The browser has blocked autoplay. Click again to play.";
      }
      error.value = message;
      isLoading.value = false;
    });
  } else {
    videoPlayer.value.pause();
  }
};

const seekVideo = (event) => {
  if (!videoPlayer.value || !event.target || !mediaReady.value) {
    return;
  }
  event.stopPropagation();
  isSeeking.value = true;
  const time = parseFloat(event.target.value);
  videoPlayer.value.currentTime = time;
  currentTime.value = time;
};

const setVolume = (event) => {
  if (!videoPlayer.value || !event.target) return;
  const vol = parseFloat(event.target.value);
  volume.value = vol;
  const targetMedia =
    props.filmData?.audios?.length > 0 ? audioPlayer.value : videoPlayer.value;
  if (targetMedia) {
    targetMedia.volume = vol;
    if (vol > 0 && isMuted.value) {
      isMuted.value = false;
      targetMedia.muted = false;
    } else if (vol === 0 && !isMuted.value) {
      isMuted.value = true;
      targetMedia.muted = true;
    }
  }
};

const toggleMute = () => {
  if (!videoPlayer.value) return;
  isMuted.value = !isMuted.value;
  const targetMedia =
    props.filmData?.audios?.length > 0 ? audioPlayer.value : videoPlayer.value;
  if (targetMedia) {
    targetMedia.muted = isMuted.value;
    if (!isMuted.value && volume.value === 0) {
      const restoreVolume =
        previousVolume.value > 0 ? previousVolume.value : 0.5;
      volume.value = restoreVolume;
      targetMedia.volume = restoreVolume;
    } else if (isMuted.value && volume.value > 0) {
      previousVolume.value = volume.value;
    } else if (isMuted.value && volume.value === 0) {
      previousVolume.value =
        previousVolume.value > 0 ? previousVolume.value : 0.5;
    }
  }
};

const toggleFullscreen = async () => {
  if (!playerContainer.value) return;
  if (!document.fullscreenElement) {
    try {
      await playerContainer.value.requestFullscreen();
    } catch (err) {
      error.value = "Could not switch to full screen";
      isFullscreen.value = false;
    }
  } else {
    try {
      await document.exitFullscreen();
    } catch (err) {
      error.value = "Could not exit full screen.";
      isFullscreen.value = true;
    }
  }
};

const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement;
};

const showControlsHandler = () => {
  clearTimeout(controlsTimeout.value);
  showControls.value = true;
};

const hideControlsDelayed = () => {
  if (
    showSettingsMenu.value ||
    videoPlayer.value?.paused ||
    videoPlayer.value?.ended ||
    isLoading.value
  ) {
    stopHideTimer();
    return;
  }
  clearTimeout(controlsTimeout.value);
  controlsTimeout.value = setTimeout(() => {
    showControls.value = false;
  }, 3000);
};

const stopHideTimer = () => {
  clearTimeout(controlsTimeout.value);
};

const toggleSettingsMenu = () => {
  if (!props.filmData?.audios?.length) return;
  showSettingsMenu.value = !showSettingsMenu.value;
  if (showSettingsMenu.value) {
    showControlsHandler();
    stopHideTimer();
  } else {
    if (
      !videoPlayer.value?.paused &&
      !videoPlayer.value?.ended &&
      !isLoading.value
    ) {
      hideControlsDelayed();
    } else {
      showControlsHandler();
    }
  }
};

const closeSettingsMenu = () => {
  if (showSettingsMenu.value) {
    showSettingsMenu.value = false;
    if (
      !videoPlayer.value?.paused &&
      !videoPlayer.value?.ended &&
      !isLoading.value
    ) {
      hideControlsDelayed();
    }
  }
};

const onNewAudioMeta = () => {
  if (!audioPlayer.value || !videoPlayer.value) {
    return;
  }
  audioLoaded.value = true;
  audioPlayer.value.currentTime = audioLoadContext.value.targetTime;
  audioPlayer.value.muted = isMuted.value;
  audioPlayer.value.volume = volume.value;
  if (audioLoadContext.value.wasPlaying && !videoPlayer.value.paused) {
    audioPlayer.value.play().catch(handleAudioPlayError);
  } else {
    audioPlayer.value.pause();
  }
  updateBufferProgress();
  checkMediaReady();
};

const onNewAudioError = (e) => {
  if (e.target === audioPlayer.value) {
    error.value = "Selected audio track could not be played.";
    audioLoaded.value = false;
    isLoading.value = false;
    checkMediaReady();
  }
};

const changeAudioTrack = (selectedIndex) => {
  if (
    !audioPlayer.value ||
    !videoPlayer.value ||
    !props.filmData?.audios?.[selectedIndex]
  ) {
    error.value = "Could not change voiceover (data missing).";
    closeSettingsMenu();
    return;
  }
  if (selectedAudioIndex.value === selectedIndex && audioLoaded.value) {
    closeSettingsMenu();
    return;
  }
  const newAudioSrc = props.filmData.audios[selectedIndex].audio;
  if (!newAudioSrc) {
    error.value = "No valid source found for selected audio.";
    closeSettingsMenu();
    isLoading.value = false;
    audioLoaded.value = false;
    checkMediaReady();
    return;
  }
  audioLoadContext.value.wasPlaying = !videoPlayer.value.paused;
  audioLoadContext.value.targetTime = videoPlayer.value.currentTime;
  if (!isLoading.value) {
    isLoading.value = true;
  }
  audioLoaded.value = false;
  selectedAudioIndex.value = selectedIndex;
  error.value = null;
  audioPlayer.value.pause();
  audioPlayer.value.src = newAudioSrc;
  audioPlayer.value.addEventListener("loadedmetadata", onNewAudioMeta, {
    once: true,
  });
  audioPlayer.value.addEventListener("error", onNewAudioError, { once: true });
  audioPlayer.value.load();
  closeSettingsMenu();
};

const formatTime = (timeInSeconds) => {
  if (isNaN(timeInSeconds) || timeInSeconds === Infinity || timeInSeconds < 0) {
    return "00:00";
  }
  const seconds = Math.floor(timeInSeconds % 60);
  const minutes = Math.floor(timeInSeconds / 60) % 60;
  const hours = Math.floor(timeInSeconds / 3600);
  const formattedSeconds = seconds.toString().padStart(2, "0");
  const formattedMinutes = minutes.toString().padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${formattedMinutes}:${formattedSeconds}`;
  } else {
    return `${formattedMinutes}:${formattedSeconds}`;
  }
};

onMounted(async () => {
  isLoading.value = true;
  error.value = null;
  videoLoaded.value = false;
  audioLoaded.value = false;
  isPlaying.value = false;
  currentTime.value = 0;
  duration.value = 0;
  bufferProgress.value = 0;
  await nextTick();
  if (!playerContainer.value || !videoPlayer.value) {
    error.value = "The player could not be started.";
    isLoading.value = false;
    return;
  }
  if (!props.filmData || !props.filmData.video) {
    error.value = "The video source could not be loaded.";
    isLoading.value = false;
    return;
  }
  if (props.filmData.audios && props.filmData.audios.length > 0) {
    if (audioPlayer.value) {
      selectedAudioIndex.value = 0;
      const initialAudioSrc = props.filmData.audios[0].audio;
      if (initialAudioSrc) {
        audioPlayer.value.src = initialAudioSrc;
        audioPlayer.value.addEventListener("error", handleAudioLoadError, {
          once: true,
        });
        audioPlayer.value.load();
      } else {
        audioLoaded.value = true;
        audioPlayer.value.removeAttribute("src");
        audioPlayer.value.load();
      }
    } else {
      error.value = "The audio source could not be loaded.";
      audioLoaded.value = true;
    }
  } else {
    audioLoaded.value = true;
    if (audioPlayer.value) {
      audioPlayer.value.removeAttribute("src");
      audioPlayer.value.load();
    }
  }
  document.addEventListener("fullscreenchange", handleFullscreenChange);
  videoPlayer.value.addEventListener("error", handleVideoError);
  showControlsHandler();
  hideControlsDelayed();
  checkMediaReady();
});

onBeforeUnmount(() => {
  clearTimeout(controlsTimeout.value);
  document.removeEventListener("fullscreenchange", handleFullscreenChange);
  if (videoPlayer.value) {
    videoPlayer.value.removeEventListener("error", handleVideoError);
  }
  if (audioPlayer.value) {
    audioPlayer.value.removeEventListener("loadedmetadata", onNewAudioMeta);
    audioPlayer.value.removeEventListener("error", onNewAudioError);
    audioPlayer.value.removeEventListener("error", handleAudioLoadError);
    audioPlayer.value.pause();
    audioPlayer.value.removeAttribute("src");
    audioPlayer.value.load();
  }
  if (videoPlayer.value) {
    videoPlayer.value.pause();
    videoPlayer.value.removeAttribute("src");
    videoPlayer.value.load();
  }
});

watch(
  () => props.filmData,
  async (newFilmData, oldFilmData) => {
    if (newFilmData && newFilmData.video && newFilmData !== oldFilmData) {
      isLoading.value = true;
      error.value = null;
      videoLoaded.value = false;
      audioLoaded.value = false;
      isPlaying.value = false;
      currentTime.value = 0;
      duration.value = 0;
      bufferProgress.value = 0;
      selectedAudioIndex.value = 0;
      showSettingsMenu.value = false;
      if (videoPlayer.value) videoPlayer.value.pause();
      if (audioPlayer.value) audioPlayer.value.pause();
      await nextTick();
      if (videoPlayer.value) {
        videoPlayer.value.addEventListener("error", handleVideoError);
      } else {
        isLoading.value = false;
        error.value = "Video oynatıcı bulunamadı.";
        checkMediaReady();
        return;
      }
      if (newFilmData.audios && newFilmData.audios.length > 0) {
        if (audioPlayer.value) {
          audioPlayer.value.removeEventListener(
            "loadedmetadata",
            onNewAudioMeta
          );
          audioPlayer.value.removeEventListener("error", onNewAudioError);
          audioPlayer.value.removeEventListener("error", handleAudioLoadError);
          const newAudioSrc = newFilmData.audios[0].audio;
          if (newAudioSrc) {
            audioPlayer.value.src = newAudioSrc;
            audioPlayer.value.addEventListener("error", handleAudioLoadError, {
              once: true,
            });
            audioPlayer.value.load();
          } else {
            audioPlayer.value.removeAttribute("src");
            audioPlayer.value.load();
            audioLoaded.value = true;
          }
        } else {
          audioLoaded.value = true;
        }
      } else {
        audioLoaded.value = true;
        if (audioPlayer.value) {
          audioPlayer.value.removeEventListener(
            "loadedmetadata",
            onNewAudioMeta
          );
          audioPlayer.value.removeEventListener("error", onNewAudioError);
          audioPlayer.value.removeEventListener("error", handleAudioLoadError);
          audioPlayer.value.removeAttribute("src");
          audioPlayer.value.load();
        }
      }
    } else if (newFilmData && !newFilmData.video) {
      error.value = "New movie data is invalid (video missing).";
      isLoading.value = false;
      if (videoPlayer.value) {
        videoPlayer.value.removeAttribute("src");
        videoPlayer.value.load();
      }
      if (audioPlayer.value) {
        audioPlayer.value.removeAttribute("src");
        audioPlayer.value.load();
      }
      videoLoaded.value = false;
      audioLoaded.value = false;
      isPlaying.value = false;
      currentTime.value = 0;
      duration.value = 0;
      bufferProgress.value = 0;
      selectedAudioIndex.value = 0;
      checkMediaReady();
    } else {
      if (!newFilmData) {
        isLoading.value = false;
        error.value = null;
        if (videoPlayer.value) {
          videoPlayer.value.pause();
          videoPlayer.value.removeAttribute("src");
          videoPlayer.value.load();
        }
        if (audioPlayer.value) {
          audioPlayer.value.pause();
          audioPlayer.value.removeAttribute("src");
          audioPlayer.value.load();
        }
        videoLoaded.value = false;
        audioLoaded.value = false;
        isPlaying.value = false;
        currentTime.value = 0;
        duration.value = 0;
        bufferProgress.value = 0;
        selectedAudioIndex.value = 0;
        checkMediaReady();
      }
    }
  },
  { deep: true }
);

const handleVideoError = (e) => {
  let message = "Video playback failed.";
  if (e.target && e.target.error) {
    switch (e.target.error.code) {
      case MediaError.MEDIA_ERR_ABORTED:
        message = "Video playback stopped.";
        break;
      case MediaError.MEDIA_ERR_NETWORK:
        message = "Video could not be downloaded due to network error.";
        break;
      case MediaError.MEDIA_ERR_DECODE:
        message = "Video playback error occurred (format not supported?).";
        break;
      case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
        message = "Video format or source not supported.";
        break;
      default:
        message = "Unknown video error occurred.";
        break;
    }
  }
  error.value = message;
  isLoading.value = false;
  isPlaying.value = false;
  showControlsHandler();
  stopHideTimer();
};
</script>

<style>
@import url("../../assets/css/video-player.css");

.buffer-bar {
  position: absolute;
  left: 0;
  top: 11px;
  height: 5px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 9999px;
  z-index: 3;
  transition: width 0.2s ease;
}
</style>
