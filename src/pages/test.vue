<script setup lang="ts">
import { ref } from "vue";
import VideoPlayer from "@/components/players/VideoPlayer.vue";

const film = ref({
  id: 5,
  categories: [
    {
      id: 2,
      name: "Боевик",
      name_en: "Action",
      name_tk: "Hereket",
      name_ru: "Боевик",
      name_tr: "Aksiyon",
      image:
        "http://comp-1.airlines.tm/media/movies/categories/8420424_ELrgB70.png",
    },
    {
      id: 5,
      name: "Вестерн",
      name_en: "Western",
      name_tk: "Günbatar",
      name_ru: "Вестерн",
      name_tr: "Vahşi batı",
      image:
        "http://comp-1.airlines.tm/media/movies/categories/321321_w5yO7oy.png",
    },
  ],
  audios: [
    {
      id: 6,
      root_id: 25,
      name: "Test21 - Audio Track 1",
      audio:
        "http://comp-1.airlines.tm/media/movies/audios/audio_track_0_686GUaB_EFWi0fp.m4a",
      language: "rus",
      created_at: "2025-05-02T08:22:03.205958Z",
      movie: 5,
    },
    {
      id: 7,
      root_id: 26,
      name: "Test21 - Audio Track 2",
      audio:
        "http://comp-1.airlines.tm/media/movies/audios/audio_track_1_jZtWJDq_8JISCkk.m4a",
      language: "eng",
      created_at: "2025-05-02T08:22:38.150105Z",
      movie: 5,
    },
  ],
  subtitles: [
    {
      id: 1,
      root_id: 1,
      name: "Test21 - Subtitle Track 1",
      subtitle:
        "http://comp-1.airlines.tm/media/movies/subtitles/subtitle_track_0_wkLcdIM.srt",
      language: "rus",
      created_at: "2025-05-02T08:22:38.780780Z",
      movie: 5,
    },
    {
      id: 2,
      root_id: 2,
      name: "Test21 - Subtitle Track 2",
      subtitle:
        "http://comp-1.airlines.tm/media/movies/subtitles/subtitle_track_1_oT64jSV.srt",
      language: "eng",
      created_at: "2025-05-02T08:22:39.411594Z",
      movie: 5,
    },
    {
      id: 3,
      root_id: 3,
      name: "Test21 - Subtitle Track 3",
      subtitle:
        "http://comp-1.airlines.tm/media/movies/subtitles/subtitle_track_2_dQI2JMY.srt",
      language: "eng",
      created_at: "2025-05-02T08:22:39.984375Z",
      movie: 5,
    },
  ],
  root_id: 7,
  name: "Test21",
  name_en: "Test21",
  name_tk: "Test21",
  name_ru: "Test21",
  name_tr: "Test21",
  thumbnail:
    "http://comp-1.airlines.tm/media/movies/thumbnails/323232_kDHYxh9_GqMAyoV.jpg",
  thumbnail_en:
    "http://comp-1.airlines.tm/media/movies/thumbnails/323232_sWVvU4J_mBxCC1P.jpg",
  thumbnail_tk:
    "http://comp-1.airlines.tm/media/movies/thumbnails/323232_VlDErs4_jLuMXJc.jpg",
  thumbnail_ru:
    "http://comp-1.airlines.tm/media/movies/thumbnails/323232_kDHYxh9_GqMAyoV.jpg",
  thumbnail_tr:
    "http://comp-1.airlines.tm/media/movies/thumbnails/323232_cxldBsN_9mRJEzc.jpg",
  video:
    "http://comp-1.airlines.tm/media/movies/videos/video_no_audio_JBHblh2_e1mSOvm.mp4",
  status: "pending",
  created_at: "2025-05-02T08:21:20.152216Z",
});
</script>

<template>
  <!-- <NewVideoPlayer :movieData="{ video: film.video, audios: film.audios }" /> -->
  <VideoPlayer :filmData="film" />
  <!-- <video :src="film.video" controls></video> -->
</template>
