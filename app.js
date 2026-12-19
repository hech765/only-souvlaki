import { ALBUM_META, TRACKS, getAudioSrc } from "./tracks.js?v=newui-15";
import { createVisualEngine } from "./visuals.js?v=newui-15";
import { createBackdropEngine } from "./backdrop.js?v=newui-15";
import { loadLyricsForTrack, getSyncState } from "./lyrics.js?v=newui-15";
import { createSongVisualStage } from "./song-visuals.js?v=newui-15";

const STORAGE_KEY = "only-souvlaki.player.v4";
const PLAY_RING_CIRCUMFERENCE = 2 * Math.PI * 27;

const audio = document.getElementById("audio-player");
const coverImage = document.getElementById("cover-image");
const coverFrame = document.getElementById("cover-frame");
const coverShowcaseFrame = document.getElementById("cover-showcase-frame");
const playerCoverCanvas = document.getElementById("player-cover-canvas");
const hazeCanvas = document.getElementById("haze-canvas");
const driftCanvas = document.getElementById("drift-canvas");
const horizonCanvas = document.getElementById("horizon-canvas");

const albumPlayBtn = document.getElementById("album-play-btn");
const albumPlayLabelEl = document.getElementById("album-play-label");

const nowMetaEl = document.getElementById("now-meta");
const nowStampEl = document.getElementById("now-stamp");
const nowBadgeEl = document.getElementById("now-badge");
const nowTitleEl = document.getElementById("now-title");
const nowNoteEl = document.getElementById("now-note");
const audioStatusEl = document.getElementById("audio-status");

const scrubberWrap = document.getElementById("scrubber-wrap");
const seekSlider = document.getElementById("seek-slider");
const seekTooltip = document.getElementById("seek-tooltip");
const timeElapsedEl = document.getElementById("time-elapsed");
const timeDurationEl = document.getElementById("time-duration");

const playBtn = document.getElementById("play-btn");
const playProgressRing = document.getElementById("play-progress-ring");
const playRipple = document.getElementById("play-ripple");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const shuffleBtn = document.getElementById("shuffle-btn");
const repeatBtn = document.getElementById("repeat-btn");

const muteBtn = document.getElementById("mute-btn");
const volumeSlider = document.getElementById("volume-slider");
const volumeFill = document.getElementById("volume-fill");
const volumeThumb = document.getElementById("volume-thumb");
const volumeReadout = document.getElementById("volume-readout");

const stageMetaHintEl = document.getElementById("stage-meta-hint");
const tracklistRoot = document.getElementById("tracklist-root");
const lyricsPanel = document.getElementById("lyrics-panel");
const lyricsRoot = document.getElementById("lyrics-root");
const discTabButtons = Array.from(document.querySelectorAll(".disc-tab"));

const upNextCard = document.getElementById("up-next-card");
const upNextTagEl = document.getElementById("up-next-tag");
const upNextTitleEl = document.getElementById("up-next-title");
const upNextMetaEl = document.getElementById("up-next-meta");
const upNextDurationEl = document.getElementById("up-next-duration");

const fullscreenBtn = document.getElementById("fullscreen-btn");
const fullscreenStage = document.getElementById("fullscreen-stage");
const fsCanvas = document.getElementById("fs-canvas");
const fsExitBtn = document.getElementById("fs-exit-btn");
const fsLyricsBtn = document.getElementById("fs-lyrics-btn");
const fsLyricsStage = document.getElementById("fs-lyrics-stage");
const fsLyricCurrentEl = document.getElementById("fs-lyric-current");
const fsLyricNextEl = document.getElementById("fs-lyric-next");
const fsModeButtons = Array.from(document.querySelectorAll(".fs-mode-btn"));
const fsStampEl = document.getElementById("fs-stamp");
const fsTitleEl = document.getElementById("fs-title");
const fsNoteEl = document.getElementById("fs-note");
const fsPlayBtn = document.getElementById("fs-play-btn");
const fsPrevBtn = document.getElementById("fs-prev-btn");
const fsNextBtn = document.getElementById("fs-next-btn");
const fsElapsedEl = document.getElementById("fs-elapsed");
const fsDurationEl = document.getElementById("fs-duration");
const fsTrackFill = document.getElementById("fs-track-fill");
const fsSeekSlider = document.getElementById("fs-seek-slider");

const dockPlayer = document.getElementById("dock-player");
const dockOpenPlayerBtn = document.getElementById("dock-open-player");
const dockTitleEl = document.getElementById("dock-title");
const dockShuffleBtn = document.getElementById("dock-shuffle-btn");
const dockPrevBtn = document.getElementById("dock-prev-btn");
const dockPlayBtn = document.getElementById("dock-play-btn");
const dockNextBtn = document.getElementById("dock-next-btn");
const dockRepeatBtn = document.getElementById("dock-repeat-btn");
const dockElapsedEl = document.getElementById("dock-elapsed");
const dockDurationEl = document.getElementById("dock-duration");
const dockTrackFill = document.getElementById("dock-track-fill");
const dockTrackThumb = document.getElementById("dock-track-thumb");
const dockSeekSlider = document.getElementById("dock-seek-slider");
const dockMuteBtn = document.getElementById("dock-mute-btn");
const dockVolumeSlider = document.getElementById("dock-volume-slider");
const dockVolumeFill = document.getElementById("dock-volume-fill");
const dockVolumeThumb = document.getElementById("dock-volume-thumb");
const dockFsBtn = document.getElementById("dock-fs-btn");
const dockQueueBtn = document.getElementById("dock-queue-btn");
const dockQueuePopover = document.getElementById("dock-queue-popover");
const dockQueueSubtitleEl = document.getElementById("dock-queue-subtitle");
const dockQueueEmptyEl = document.getElementById("dock-queue-empty");
const dockQueueToast = document.getElementById("dock-queue-toast");
const queueListEl = document.getElementById("queue-list");
const queueClearBtn = document.getElementById("queue-clear-btn");

const shortcutsBtn = document.getElementById("shortcuts-btn");
const shortcutsDialog = document.getElementById("shortcuts-dialog");
const shortcutsClose = document.getElementById("shortcuts-close");

const swipeViewport = document.getElementById("swipe-viewport");
const swipeTrack = document.getElementById("swipe-track");
const pageTabButtons = Array.from(document.querySelectorAll(".page-tab"));
const goPageButtons = Array.from(document.querySelectorAll("[data-go-page]"));

const svStageShell = document.getElementById("sv-stage-shell");
const psyMediaWrap = document.getElementById("psy-media-wrap");
const svWebgl = document.getElementById("sv-webgl");
const svHud = document.getElementById("sv-hud");
const svLiebespaar = document.getElementById("sv-liebespaar");
const svVideo = document.getElementById("sv-video");
const svEmpty = document.getElementById("sv-empty");
const svEmptyTitleEl = document.getElementById("sv-empty-title");
const svTrackTitleEl = document.getElementById("sv-track-title");
const svPrevBtn = document.getElementById("sv-prev-btn");
const svPlayBtn = document.getElementById("sv-play-btn");
const svNextBtn = document.getElementById("sv-next-btn");
const svRepeatBtn = document.getElementById("sv-repeat-btn");
const svRepeatLabelEl = document.getElementById("sv-repeat-label");
const svMuteBtn = document.getElementById("sv-mute-btn");
const svVolumeSlider = document.getElementById("sv-volume-slider");
const svVolumeFill = document.getElementById("sv-volume-fill");
const svVolumeThumb = document.getElementById("sv-volume-thumb");

const psyLyricsStage = document.getElementById("psy-lyrics-stage");
const psyLyricCurrentEl = document.getElementById("psy-lyric-current");
const psyLyricNextEl = document.getElementById("psy-lyric-next");
const psyElapsedEl = document.getElementById("psy-elapsed");
const psyDurationEl = document.getElementById("psy-duration");
const psyTrackFill = document.getElementById("psy-track-fill");
const psySeekSlider = document.getElementById("psy-seek-slider");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  trackIndex: 0,
  filter: "all",
  page: 1,
  shuffle: false,
  repeat: "off",
  volume: 0.85,
  muted: false,
  fullscreen: false,
  fsLyrics: true,
  visualMode: "drift",
  hasStartedPlayback: false,
  queuedShuffleNext: null,
  queue: [],
  queueExpanded: false,
  isSeeking: false,
  hoverRatio: null,
  shuffleHistory: [],
  measuredDurations: new Map(),
  lyricsStatus: "loading",
  lyricsSource: null,
  lyricsCues: [],
  lastActiveLyricIndex: -99,
  lastPreludeState: null,
  manualScrollUntil: 0,
};

let audioCtx = null;
let analyser = null;
let freqData = null;
let audioGraphReady = false;
let audioGraphFailed = false;
let fsIdleTimer = 0;
let fsCloseTimer = 0;
let psyIdleTimer = 0;
let volPopTimer = 0;
let queueToastTimer = 0;
let queuePulseTimer = 0;
let visualEngine = null;
let backdropEngine = null;
let songVisualStage = null;
let playerCoverEngine = null;
let waveformController = null;
let lyricLoadToken = 0;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const rounded = Math.floor(seconds);
  const mins = Math.floor(rounded / 60);
  const secs = String(rounded % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function buildWaveformSilhouette(trackId) {
  let seed = 2166136261;
  for (let i = 0; i < trackId.length; i++) {
    seed ^= trackId.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const bars = [];
  for (let i = 0; i < 64; i++) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const norm = (seed >>> 0) / 4294967295;
    const envelope = Math.sin((i / 63) * Math.PI) * 0.42 + 0.58;
    bars.push(0.2 + norm * 0.72 * envelope);
  }
  return bars;
}

const waveformCache = new Map(TRACKS.map((t) => [t.id, buildWaveformSilhouette(t.id)]));

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.trackId) {
      const idx = TRACKS.findIndex((t) => t.id === saved.trackId);
      if (idx >= 0) state.trackIndex = idx;
    }
    if (["all", "1", "2"].includes(saved.filter)) state.filter = saved.filter;
    if (typeof saved.shuffle === "boolean") state.shuffle = saved.shuffle;
    if (["off", "all", "one"].includes(saved.repeat)) state.repeat = saved.repeat;
    if (typeof saved.volume === "number" && saved.volume >= 0 && saved.volume <= 1) {
      state.volume = saved.volume;
    }
    if (typeof saved.muted === "boolean") state.muted = saved.muted;
    if (typeof saved.fsLyrics === "boolean") state.fsLyrics = saved.fsLyrics;
    if (Array.isArray(saved.queue)) {
      state.queue = saved.queue
        .map((id) => TRACKS.findIndex((t) => t.id === id))
        .filter((idx) => idx >= 0);
    }
    if (saved.visualMode === "strip") {
      state.visualMode = "strip";
    } else if (saved.visualMode === "drift" || saved.visualMode === "prism") {
      state.visualMode = "drift";
    }
  } catch {
    // Ignore storage read errors.
  }
}

function savePersistedState() {
  try {
    const current = TRACKS[state.trackIndex];
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        trackId: current ? current.id : "alison",
        filter: state.filter,
        shuffle: state.shuffle,
        repeat: state.repeat,
        volume: state.volume,
        muted: state.muted,
        fsLyrics: state.fsLyrics,
        queue: state.queue.map((idx) => TRACKS[idx] && TRACKS[idx].id).filter(Boolean),
        visualMode: state.visualMode,
      })
    );
  } catch {
    // Ignore storage write errors.
  }
}

function ensureAudioGraph() {
  if (audioGraphReady || audioGraphFailed) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      audioGraphFailed = true;
      return;
    }
    audioCtx = new AudioContextClass();
    const source = audioCtx.createMediaElementSource(audio);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.82;
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    freqData = new Uint8Array(analyser.frequencyBinCount);
    audioGraphReady = true;
  } catch {
    audioGraphFailed = true;
  }
}

function getAudioMetrics() {
  const playing = !audio.paused && !audio.ended;
  const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
  const progress = state.isSeeking
    ? Math.min(1, Math.max(0, Number(seekSlider.value) / 1000))
    : dur > 0
    ? Math.min(1, Math.max(0, audio.currentTime / dur))
    : 0;

  if (!analyser || !freqData || !playing) {
    return { bass: 0, mid: 0, energy: 0, playing, progress, currentTime: audio.currentTime || 0, duration: dur, bins: null };
  }
  analyser.getByteFrequencyData(freqData);
  let bass = 0;
  let mid = 0;
  for (let i = 0; i < 6; i++) bass += freqData[i];
  for (let i = 6; i < 24; i++) mid += freqData[i];
  bass /= 6 * 255;
  mid /= 18 * 255;
  return {
    bass,
    mid,
    energy: bass * 0.58 + mid * 0.42,
    playing,
    progress,
    currentTime: audio.currentTime || 0,
    duration: dur,
    bins: freqData,
  };
}

function setStatusError(message) {
  if (!message) {
    audioStatusEl.hidden = true;
    audioStatusEl.textContent = "";
    return;
  }
  audioStatusEl.hidden = false;
  audioStatusEl.textContent = message;
}

function getVisibleTrackIndices() {
  if (state.filter === "1") {
    return TRACKS.map((t, i) => (t.disc === 1 ? i : -1)).filter((i) => i >= 0);
  }
  if (state.filter === "2") {
    return TRACKS.map((t, i) => (t.disc === 2 ? i : -1)).filter((i) => i >= 0);
  }
  return TRACKS.map((_, i) => i);
}

function updateDockVisibility() {
  const showDock = (state.hasStartedPlayback || state.queue.length > 0) && state.page === 1 && !state.fullscreen;
  document.body.classList.toggle("has-dock-visible", showDock);
  if (dockPlayer) {
    dockPlayer.setAttribute("aria-hidden", showDock ? "false" : "true");
  }
  if (!showDock && state.queueExpanded) {
    state.queueExpanded = false;
    renderQueueUI();
  }
  if (!showDock) {
    hideQueueToast();
  }
}

function updateProgressIndicators(ratio) {
  const clamped = Math.min(1, Math.max(0, ratio || 0));
  const pct = (clamped * 100).toFixed(2) + "%";
  const sliderVal = String(Math.round(clamped * 1000));

  seekSlider.value = sliderVal;
  fsSeekSlider.value = sliderVal;
  fsTrackFill.style.width = pct;

  if (dockSeekSlider) dockSeekSlider.value = sliderVal;
  if (dockTrackFill) dockTrackFill.style.width = pct;
  if (dockTrackThumb) dockTrackThumb.style.left = pct;

  if (psySeekSlider) psySeekSlider.value = sliderVal;
  if (psyTrackFill) psyTrackFill.style.width = pct;

  if (playProgressRing) {
    playProgressRing.style.strokeDashoffset = String(PLAY_RING_CIRCUMFERENCE * (1 - clamped));
  }
}

function updateElapsedReadouts(timeSec) {
  const str = formatTime(timeSec);
  timeElapsedEl.textContent = str;
  fsElapsedEl.textContent = str;
  if (dockElapsedEl) dockElapsedEl.textContent = str;
  if (psyElapsedEl) psyElapsedEl.textContent = str;
}

function updateTrackDurationReadout(track) {
  const measured = state.measuredDurations.get(track.id);
  const label = Number.isFinite(measured) ? formatTime(measured) : track.duration;
  timeDurationEl.textContent = label;
  fsDurationEl.textContent = label;
  if (dockDurationEl) dockDurationEl.textContent = label;
  if (psyDurationEl) psyDurationEl.textContent = label;
}

function syncDocumentTitle(track, isPlaying) {
  const prefix = isPlaying ? "▶ " : "";
  document.title = `${prefix}${track.title} — slowdive • souvlaki`;
}

function updateMediaSession(track) {
  if (!("mediaSession" in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: ALBUM_META.artist,
      album: `${ALBUM_META.title} (${ALBUM_META.catalog})`,
      artwork: [{ src: ALBUM_META.cover, sizes: "300x300", type: "image/jpeg" }],
    });
  } catch {
    // Ignore unsupported MediaMetadata.
  }
}

function triggerSwitchAnimation() {
  if (prefersReducedMotion) return;
  nowMetaEl.classList.remove("is-switching");
  if (coverShowcaseFrame) coverShowcaseFrame.classList.remove("is-switching");
  void nowMetaEl.offsetWidth;
  nowMetaEl.classList.add("is-switching");
  if (coverShowcaseFrame) coverShowcaseFrame.classList.add("is-switching");
}

function triggerPlayRipple() {
  if (prefersReducedMotion || !playRipple) return;
  playRipple.classList.remove("is-pulsing");
  void playRipple.offsetWidth;
  playRipple.classList.add("is-pulsing");
}

function updateStageMetaHint() {
  if (stageMetaHintEl) {
    const visible = getVisibleTrackIndices();
    stageMetaHintEl.textContent = `${visible.length} ${visible.length === 1 ? "track" : "tracks"}`;
  }
}

function renderQueueUI() {
  const count = state.queue.length;

  if (dockQueueBtn) {
    dockQueueBtn.setAttribute("aria-expanded", state.queueExpanded ? "true" : "false");
    dockQueueBtn.setAttribute("aria-label", count > 0 ? `Queue (${count})` : "Queue");
  }

  if (dockQueuePopover) {
    dockQueuePopover.hidden = !state.queueExpanded;
  }

  if (dockQueueSubtitleEl) {
    dockQueueSubtitleEl.textContent = count === 1 ? "1 queued" : `${count} queued`;
  }

  if (queueClearBtn) {
    queueClearBtn.hidden = count === 0;
  }

  if (dockQueueEmptyEl) {
    dockQueueEmptyEl.hidden = count > 0;
  }

  if (queueListEl) {
    queueListEl.innerHTML = "";
    state.queue.forEach((trackIdx, pos) => {
      const t = TRACKS[trackIdx];
      if (!t) return;
      const li = document.createElement("li");
      li.className = "queue-item";

      const playItemBtn = document.createElement("button");
      playItemBtn.type = "button";
      playItemBtn.className = "queue-item-play";
      playItemBtn.title = `Play ${t.title} now`;

      const posSpan = document.createElement("span");
      posSpan.className = "queue-item-pos";
      posSpan.textContent = String(pos + 1);

      const titleSpan = document.createElement("span");
      titleSpan.className = "queue-item-title";
      titleSpan.textContent = t.title;

      const durSpan = document.createElement("span");
      durSpan.className = "queue-item-duration";
      const measured = state.measuredDurations.get(t.id);
      durSpan.textContent = Number.isFinite(measured) ? formatTime(measured) : t.duration;

      playItemBtn.append(posSpan, titleSpan, durSpan);
      playItemBtn.addEventListener("click", () => {
        state.queue.splice(pos, 1);
        state.queueExpanded = false;
        renderQueueUI();
        selectTrack(trackIdx, { autoplay: true, animate: true, cycleBackdrop: true, openPsychedelic: true });
      });

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "queue-item-remove";
      removeBtn.setAttribute("aria-label", `Remove ${t.title} from queue`);
      removeBtn.title = "Remove from queue";
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => removeQueuedAt(pos));

      li.append(playItemBtn, removeBtn);
      queueListEl.appendChild(li);
    });
  }
}

function hideQueueToast() {
  clearTimeout(queueToastTimer);
  if (!dockQueueToast) return;
  dockQueueToast.classList.remove("is-visible");
  dockQueueToast.hidden = true;
}

function announceTrackQueued(track) {
  if (dockQueueBtn && !prefersReducedMotion) {
    dockQueueBtn.classList.remove("is-queue-receiving");
    void dockQueueBtn.offsetWidth;
    dockQueueBtn.classList.add("is-queue-receiving");
    clearTimeout(queuePulseTimer);
    queuePulseTimer = setTimeout(() => {
      dockQueueBtn.classList.remove("is-queue-receiving");
    }, 580);
  }

  if (dockQueueToast && !state.queueExpanded && track) {
    clearTimeout(queueToastTimer);
    dockQueueToast.textContent = `Added "${track.title}" to queue`;
    dockQueueToast.hidden = false;
    dockQueueToast.classList.remove("is-visible");
    void dockQueueToast.offsetWidth;
    dockQueueToast.classList.add("is-visible");
    queueToastTimer = setTimeout(() => {
      dockQueueToast.classList.remove("is-visible");
      queueToastTimer = setTimeout(() => {
        if (!dockQueueToast.classList.contains("is-visible")) {
          dockQueueToast.hidden = true;
        }
      }, 240);
    }, 1900);
  }
}

function enqueueTrack(index, triggerBtn) {
  if (index < 0 || index >= TRACKS.length) return;
  state.queue.push(index);
  updateDockVisibility();
  renderQueueUI();
  renderUpNext();
  savePersistedState();
  announceTrackQueued(TRACKS[index]);
  if (triggerBtn) {
    triggerBtn.classList.remove("is-just-added");
    void triggerBtn.offsetWidth;
    triggerBtn.classList.add("is-just-added");
    setTimeout(() => triggerBtn.classList.remove("is-just-added"), 180);
  }
}

function removeQueuedAt(pos) {
  if (pos < 0 || pos >= state.queue.length) return;
  state.queue.splice(pos, 1);
  updateDockVisibility();
  renderQueueUI();
  renderUpNext();
  savePersistedState();
}

function clearQueue() {
  state.queue = [];
  updateDockVisibility();
  renderQueueUI();
  renderUpNext();
  savePersistedState();
}

function peekNextIndex() {
  const pool = getVisibleTrackIndices();
  if (pool.length === 0) return { index: state.trackIndex, tag: "Queue" };

  if (state.repeat === "one") {
    return { index: state.trackIndex, tag: "Repeating" };
  }

  if (state.queue.length > 0) {
    const queuedIdx = state.queue[0];
    return {
      index: queuedIdx,
      tag: state.queue.length > 1 ? `Queued · +${state.queue.length - 1}` : "Queued",
    };
  }

  if (state.shuffle) {
    if (pool.length === 1) return { index: pool[0], tag: "Shuffle" };
    if (
      state.queuedShuffleNext === null ||
      !pool.includes(state.queuedShuffleNext) ||
      state.queuedShuffleNext === state.trackIndex
    ) {
      const candidates = pool.filter((i) => i !== state.trackIndex);
      state.queuedShuffleNext = candidates[Math.floor(Math.random() * candidates.length)];
    }
    return { index: state.queuedShuffleNext, tag: "Shuffle Queue" };
  }

  const pos = pool.indexOf(state.trackIndex);
  if (pos === -1) return { index: pool[0], tag: "Next Track" };
  if (pos + 1 < pool.length) {
    const nextIdx = pool[pos + 1];
    const t = TRACKS[nextIdx];
    const discLabel = t.disc === 1 ? "DISC I" : "DISC II";
    return { index: nextIdx, tag: `${discLabel} · ${String(t.trackNumber).padStart(2, "0")}` };
  }
  const wrapIdx = pool[0];
  return { index: wrapIdx, tag: state.repeat === "all" ? "Loop Queue" : "Restart" };
}

function renderUpNext() {
  if (!upNextCard) return;
  const { index, tag } = peekNextIndex();
  const nextTrack = TRACKS[index];
  if (!nextTrack) return;

  upNextCard.dataset.nextIndex = String(index);
  if (upNextTagEl) upNextTagEl.textContent = tag;
  if (upNextTitleEl) upNextTitleEl.textContent = nextTrack.title;
  if (upNextMetaEl) {
    const discName = nextTrack.disc === 1 ? "Souvlaki LP" : "Deluxe & 5 EP";
    upNextMetaEl.textContent = `Slowdive · ${discName}`;
  }
  if (upNextDurationEl) {
    const measured = state.measuredDurations.get(nextTrack.id);
    upNextDurationEl.textContent = Number.isFinite(measured) ? formatTime(measured) : nextTrack.duration;
  }
}

function renderLyricsDOM() {
  lyricsRoot.innerHTML = "";
  state.lastActiveLyricIndex = -99;
  state.lastPreludeState = null;

  if (state.lyricsStatus === "instrumental") {
    lyricsRoot.innerHTML = `
      <div class="lyrics-empty">
        <p class="lyrics-empty-title">Instrumental / Archival Session</p>
        <p class="lyrics-empty-sub">No synced lyrics are included for this track.</p>
      </div>
    `;
    updateStageMetaHint();
    return;
  }

  if (state.lyricsStatus === "missing") {
    lyricsRoot.innerHTML = `
      <div class="lyrics-empty">
        <p class="lyrics-empty-title">Synced Lyrics Unavailable</p>
        <p class="lyrics-empty-sub">Could not load lyrics online or from local assets.</p>
      </div>
    `;
    updateStageMetaHint();
    return;
  }

  if (state.lyricsStatus === "loading") {
    lyricsRoot.innerHTML = `
      <div class="lyrics-empty">
        <p class="lyrics-empty-sub">Loading synced lyrics…</p>
      </div>
    `;
    updateStageMetaHint();
    return;
  }

  const frag = document.createDocumentFragment();
  const prelude = document.createElement("div");
  prelude.className = "lyrics-prelude";
  prelude.setAttribute("aria-hidden", "true");
  prelude.innerHTML = "<span></span><span></span><span></span>";
  frag.appendChild(prelude);

  for (const cue of state.lyricsCues) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lyric-line";
    btn.dataset.cueIndex = String(cue.index);

    const textSpan = document.createElement("span");
    textSpan.className = "lyric-text";
    textSpan.textContent = cue.text;

    const tsSpan = document.createElement("span");
    tsSpan.className = "lyric-ts";
    tsSpan.textContent = formatTime(cue.start);

    btn.append(textSpan, tsSpan);
    btn.addEventListener("click", () => {
      audio.currentTime = cue.start;
      state.manualScrollUntil = 0;
      syncLyricsToTime(cue.start, { forceScroll: true });
      if (audio.paused) playCurrent();
    });

    frag.appendChild(btn);
  }

  lyricsRoot.appendChild(frag);
  updateStageMetaHint();
  syncLyricsToTime(audio.currentTime, { forceScroll: true });
}

function applyFloatingLyrics(stageEl, curEl, nextEl, visible, currentText, nextText) {
  if (!stageEl || !curEl || !nextEl) return;
  stageEl.hidden = !visible;
  if (!visible) return;

  if (curEl.textContent !== currentText) {
    curEl.textContent = currentText;
    if (!prefersReducedMotion && currentText) {
      curEl.classList.remove("is-entering");
      void curEl.offsetWidth;
      curEl.classList.add("is-entering");
    }
  }
  nextEl.textContent = nextText;
}

function updateOverlayLyrics(sync) {
  const { activeIndex, nextIndex, isPrelude, isInterlude } = sync;
  let currentText = "";
  let nextText = "";

  if (state.lyricsStatus === "ready") {
    if (activeIndex >= 0 && state.lyricsCues[activeIndex]) {
      currentText = state.lyricsCues[activeIndex].text;
      nextText = nextIndex >= 0 && state.lyricsCues[nextIndex] ? state.lyricsCues[nextIndex].text : "";
    } else if (isPrelude || isInterlude) {
      currentText = "· · ·";
      nextText = nextIndex >= 0 && state.lyricsCues[nextIndex] ? state.lyricsCues[nextIndex].text : "";
    }
  }

  const showFs = state.fullscreen && state.fsLyrics && state.lyricsStatus === "ready";
  applyFloatingLyrics(fsLyricsStage, fsLyricCurrentEl, fsLyricNextEl, showFs, currentText, nextText);

  const showPsy = state.page === 0 && !state.fullscreen && state.lyricsStatus === "ready" && Boolean(currentText || nextText);
  applyFloatingLyrics(psyLyricsStage, psyLyricCurrentEl, psyLyricNextEl, showPsy, currentText, nextText);
}

function syncLyricsToTime(timeSec, { forceScroll = false } = {}) {
  if (state.lyricsStatus !== "ready" || state.lyricsCues.length === 0) {
    updateOverlayLyrics({ activeIndex: -1, nextIndex: -1, isPrelude: false, isInterlude: false });
    return;
  }

  const sync = getSyncState(state.lyricsCues, timeSec);
  updateOverlayLyrics(sync);

  const preludeOrInterlude = sync.isPrelude || sync.isInterlude;
  if (!forceScroll && sync.activeIndex === state.lastActiveLyricIndex && preludeOrInterlude === state.lastPreludeState) {
    return;
  }

  state.lastActiveLyricIndex = sync.activeIndex;
  state.lastPreludeState = preludeOrInterlude;

  const preludeEl = lyricsRoot.querySelector(".lyrics-prelude");
  if (preludeEl) {
    preludeEl.classList.toggle("is-active", preludeOrInterlude);
  }

  const rows = lyricsRoot.querySelectorAll(".lyric-line");
  let activeRow = null;
  rows.forEach((row, i) => {
    const isActive = i === sync.activeIndex;
    const isPast = sync.activeIndex >= 0 ? i < sync.activeIndex : sync.nextIndex >= 0 ? i < sync.nextIndex : true;
    row.classList.toggle("is-active", isActive);
    row.classList.toggle("is-past", !isActive && isPast);
    row.setAttribute("aria-current", isActive ? "true" : "false");
    if (isActive) activeRow = row;
  });

  if (state.page === 2 && !state.fullscreen && activeRow && lyricsPanel && (forceScroll || performance.now() > state.manualScrollUntil)) {
    const targetTop = Math.max(0, activeRow.offsetTop - (lyricsPanel.clientHeight - activeRow.offsetHeight) / 2);
    lyricsPanel.scrollTo({
      top: targetTop,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }
}

async function fetchLyricsForCurrentTrack() {
  const track = TRACKS[state.trackIndex];
  const token = ++lyricLoadToken;
  state.lyricsStatus = "loading";
  state.lyricsSource = null;
  state.lyricsCues = [];
  updateOverlayLyrics({ activeIndex: -1, nextIndex: -1, isPrelude: false, isInterlude: false });
  renderLyricsDOM();

  const res = await loadLyricsForTrack(track);
  if (token !== lyricLoadToken) return;
  state.lyricsStatus = res.status;
  state.lyricsSource = res.source;
  state.lyricsCues = res.cues;
  renderLyricsDOM();
}

function renderNowPlaying({ animate = false } = {}) {
  const track = TRACKS[state.trackIndex];
  const discTotal = track.disc === 1 ? 10 : 9;
  const discLabel = track.disc === 1 ? "DISC I" : "DISC II";
  const stamp = `${discLabel} · ${String(track.trackNumber).padStart(2, "0")} / ${String(discTotal).padStart(2, "0")}`;

  nowStampEl.textContent = stamp;
  nowTitleEl.textContent = track.title;
  nowNoteEl.textContent = track.note;

  if (dockTitleEl) dockTitleEl.textContent = track.title;
  if (svTrackTitleEl) svTrackTitleEl.textContent = track.title;

  fsStampEl.textContent = stamp;
  fsTitleEl.textContent = track.title;
  fsNoteEl.textContent = track.note;

  if (track.badge) {
    nowBadgeEl.hidden = false;
    nowBadgeEl.textContent = track.badge;
  } else {
    nowBadgeEl.hidden = true;
    nowBadgeEl.textContent = "";
  }

  if (animate) triggerSwitchAnimation();

  updateTrackDurationReadout(track);
  syncDocumentTitle(track, !audio.paused);
  updateMediaSession(track);
  highlightCurrentTrackRow();
  renderUpNext();
}

function highlightCurrentTrackRow() {
  const currentId = TRACKS[state.trackIndex].id;
  const rows = tracklistRoot.querySelectorAll(".track-row");
  rows.forEach((row) => {
    const isMatch = row.dataset.trackId === currentId;
    row.classList.toggle("is-current", isMatch);
    const btn = row.querySelector(".track-btn");
    if (btn) btn.setAttribute("aria-current", isMatch ? "true" : "false");
  });
}

function renderTracklist() {
  const groups = [];
  if (state.filter === "all" || state.filter === "1") {
    groups.push({
      disc: 1,
      heading: "Disc I — Souvlaki",
      meta: "Original LP · 1993 · 10 tracks",
      tracks: TRACKS.map((track, idx) => ({ track, idx })).filter((x) => x.track.disc === 1),
    });
  }
  if (state.filter === "all" || state.filter === "2") {
    groups.push({
      disc: 2,
      heading: "Disc II — Singles, 5 EP & Remixes",
      meta: "Archival Sessions · 9 tracks",
      tracks: TRACKS.map((track, idx) => ({ track, idx })).filter((x) => x.track.disc === 2),
    });
  }

  tracklistRoot.innerHTML = "";
  const frag = document.createDocumentFragment();
  let rowIndex = 0;

  for (const group of groups) {
    const section = document.createElement("section");
    section.className = "disc-group";

    const heading = document.createElement("h2");
    heading.className = "disc-heading";
    const titleSpan = document.createElement("span");
    titleSpan.textContent = group.heading;
    const metaSpan = document.createElement("span");
    metaSpan.className = "disc-heading-meta";
    metaSpan.textContent = group.meta;
    heading.append(titleSpan, metaSpan);

    const ol = document.createElement("ol");
    ol.className = "track-rows";

    for (const { track, idx } of group.tracks) {
      const li = document.createElement("li");
      li.className = "track-row";
      li.dataset.trackId = track.id;
      li.style.setProperty("--i", String(rowIndex++));

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "track-btn";
      btn.addEventListener("click", () => {
        if (idx === state.trackIndex && state.hasStartedPlayback) {
          const willPlay = audio.paused;
          togglePlayPause();
          if (willPlay && !state.fullscreen) setPage(0);
        } else {
          selectTrack(idx, { autoplay: true, animate: true, cycleBackdrop: true, openPsychedelic: true });
        }
      });

      const numWrap = document.createElement("span");
      numWrap.className = "track-num-wrap";
      const num = document.createElement("span");
      num.className = "track-num";
      num.textContent = String(track.trackNumber).padStart(2, "0");

      const eq = document.createElement("span");
      eq.className = "eq-bars";
      eq.setAttribute("aria-hidden", "true");
      eq.innerHTML = "<span></span><span></span><span></span><span></span>";
      numWrap.append(num, eq);

      const main = document.createElement("span");
      main.className = "track-main";
      const title = document.createElement("span");
      title.className = "track-title";
      title.textContent = track.title;
      main.appendChild(title);

      if (track.badge) {
        const badge = document.createElement("span");
        badge.className = "track-badge";
        badge.textContent = track.badge;
        main.appendChild(badge);
      }

      const rightMeta = document.createElement("span");
      rightMeta.className = "track-right-meta";
      if (track.lrcName) {
        const syncDot = document.createElement("span");
        syncDot.className = "track-sync-dot";
        syncDot.title = "Time-synced lyrics available";
        syncDot.setAttribute("aria-label", "Time-synced lyrics available");
        rightMeta.appendChild(syncDot);
      }

      const dur = document.createElement("span");
      dur.className = "track-duration";
      dur.dataset.durationFor = track.id;
      const measured = state.measuredDurations.get(track.id);
      dur.textContent = Number.isFinite(measured) ? formatTime(measured) : track.duration;
      rightMeta.appendChild(dur);

      btn.append(numWrap, main, rightMeta);

      const qBtn = document.createElement("button");
      qBtn.type = "button";
      qBtn.className = "track-queue-btn";
      qBtn.setAttribute("aria-label", `Add ${track.title} to queue`);
      qBtn.title = "Add to queue";
      qBtn.innerHTML =
        `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
        `<line x1="5" y1="4.5" x2="5" y2="10.5"></line>` +
        `<line x1="2" y1="7.5" x2="8" y2="7.5"></line>` +
        `<path d="M11.5 5.5H18.2A2.1 2.1 0 0 1 18.2 9.7H10.8"></path>` +
        `<line x1="7.5" y1="14.2" x2="20.5" y2="14.2"></line>` +
        `<line x1="7.5" y1="18.8" x2="20.5" y2="18.8"></line>` +
        `</svg>`;
      qBtn.addEventListener("click", () => enqueueTrack(idx, qBtn));

      li.append(btn, qBtn);
      ol.appendChild(li);
    }

    section.append(heading, ol);
    frag.appendChild(section);
  }

  tracklistRoot.appendChild(frag);
  highlightCurrentTrackRow();
  updateStageMetaHint();
  renderQueueUI();
}

function triggerMuteBounce() {
  if (prefersReducedMotion) return;
  [muteBtn, dockMuteBtn, svMuteBtn].forEach((btn) => {
    if (!btn) return;
    btn.classList.remove("is-bouncing");
    void btn.offsetWidth;
    btn.classList.add("is-bouncing");
  });
}

function triggerVolumeReadoutPop() {
  if (prefersReducedMotion || !volumeReadout) return;
  volumeReadout.classList.add("is-popping");
  clearTimeout(volPopTimer);
  volPopTimer = setTimeout(() => volumeReadout.classList.remove("is-popping"), 220);
}

function updateVolumeUI({ pop = false } = {}) {
  const effectiveVol = state.muted ? 0 : state.volume;
  const pct = Math.round(effectiveVol * 100);
  audio.volume = state.volume;
  audio.muted = state.muted;

  volumeSlider.value = String(state.volume);
  volumeFill.style.width = `${pct}%`;
  if (volumeThumb) volumeThumb.style.left = `${pct}%`;

  if (dockVolumeSlider) dockVolumeSlider.value = String(state.volume);
  if (dockVolumeFill) dockVolumeFill.style.width = `${pct}%`;
  if (dockVolumeThumb) dockVolumeThumb.style.left = `${pct}%`;

  if (svVolumeSlider) svVolumeSlider.value = String(state.volume);
  if (svVolumeFill) svVolumeFill.style.width = `${pct}%`;
  if (svVolumeThumb) svVolumeThumb.style.left = `${pct}%`;

  volumeReadout.textContent = state.muted ? "MUTE" : `${pct}%`;

  const level = state.muted || state.volume === 0 ? "muted" : state.volume < 0.5 ? "low" : "high";
  [muteBtn, dockMuteBtn, svMuteBtn].forEach((btn) => {
    if (!btn) return;
    btn.setAttribute("aria-pressed", state.muted ? "true" : "false");
    btn.setAttribute("aria-label", state.muted ? "Unmute" : "Mute");
    btn.dataset.volLevel = level;
  });

  if (pop) triggerVolumeReadoutPop();
}

function updateTransportButtons() {
  const playing = !audio.paused && !audio.ended;
  document.body.classList.toggle("is-playing", playing);

  [playBtn, fsPlayBtn, svPlayBtn, dockPlayBtn].forEach((btn) => {
    if (btn) btn.setAttribute("aria-label", playing ? "Pause" : "Play");
  });

  if (albumPlayLabelEl) {
    albumPlayLabelEl.textContent = playing ? "Pause" : state.hasStartedPlayback ? "Resume" : "Play Album";
  }

  [shuffleBtn, dockShuffleBtn].forEach((btn) => {
    if (btn) btn.setAttribute("aria-pressed", state.shuffle ? "true" : "false");
  });

  const repeatLabels = {
    off: "Repeat: off",
    all: "Repeat: queue",
    one: "Repeat: 1",
  };
  const svRepeatTexts = {
    off: "Repeat Off",
    all: "Repeat Queue",
    one: "Repeat 1",
  };
  [repeatBtn, dockRepeatBtn, svRepeatBtn].forEach((btn) => {
    if (!btn) return;
    btn.dataset.repeat = state.repeat;
    btn.setAttribute("aria-label", repeatLabels[state.repeat]);
  });
  if (svRepeatLabelEl) {
    svRepeatLabelEl.textContent = svRepeatTexts[state.repeat];
  }

  discTabButtons.forEach((tab) => {
    const active = tab.dataset.filter === state.filter;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });

  fsLyricsBtn.setAttribute("aria-pressed", state.fsLyrics ? "true" : "false");

  if ("mediaSession" in navigator) {
    navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }

  syncDocumentTitle(TRACKS[state.trackIndex], playing);
  if (!playing && state.fullscreen) {
    fullscreenStage.classList.remove("is-idle");
    clearTimeout(fsIdleTimer);
  }
  if (songVisualStage) {
    songVisualStage.setPaused(false);
  }
  if (waveformController) {
    waveformController.drawOnce();
    waveformController.syncLoop();
  }
  if (playerCoverEngine) {
    playerCoverEngine.syncLoop();
  }
}

function selectTrack(index, { autoplay = false, animate = false, cycleBackdrop = false, openPsychedelic = false } = {}) {
  if (index < 0 || index >= TRACKS.length) return;
  const trackChanged = index !== state.trackIndex;
  state.trackIndex = index;
  state.queuedShuffleNext = null;
  const track = TRACKS[index];

  if (cycleBackdrop && trackChanged && backdropEngine) {
    backdropEngine.toggleScene();
  }

  setStatusError("");
  audio.src = getAudioSrc(track);
  audio.currentTime = 0;
  updateElapsedReadouts(0);
  updateProgressIndicators(0);

  renderNowPlaying({ animate });
  if (songVisualStage) songVisualStage.setTrack(track);
  fetchLyricsForCurrentTrack();
  savePersistedState();
  if (waveformController) waveformController.drawOnce();

  if (autoplay) {
    playCurrent();
    if (openPsychedelic && !state.fullscreen) setPage(0);
  } else {
    updateTransportButtons();
  }
}

async function playCurrent({ retried = false } = {}) {
  const track = TRACKS[state.trackIndex];
  if (audio.error || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || !audio.currentSrc) {
    if (track) {
      audio.src = getAudioSrc(track);
      audio.load();
    }
  }

  ensureAudioGraph();
  if (audioCtx && audioCtx.state === "suspended") {
    try {
      await audioCtx.resume();
    } catch {
      // Proceed if AudioContext resume is restricted.
    }
  }

  try {
    setStatusError("");
    state.hasStartedPlayback = true;
    updateDockVisibility();
    await audio.play();
    updateTransportButtons();
    if (state.fullscreen) scheduleFsHudHide();
    else if (state.page === 0) schedulePsyIdle();
  } catch (err) {
    if (err && err.name === "NotAllowedError") {
      setStatusError("Playback paused by browser policy — press Play to listen.");
    } else if (!retried && track) {
      audio.src = getAudioSrc(track);
      audio.load();
      return playCurrent({ retried: true });
    } else {
      console.error("Audio playback failed:", err, audio.error, audio.currentSrc);
      setStatusError(`Unable to play "${track.title}". Verify audio asset availability.`);
    }
    updateTransportButtons();
  }
}

function togglePlayPause() {
  triggerPlayRipple();
  if (audio.paused) {
    playCurrent();
  } else {
    audio.pause();
    updateTransportButtons();
  }
}

function pickNextIndex({ fromEnd = false } = {}) {
  if (state.queue.length > 0) {
    const nextIdx = state.queue.shift();
    state.shuffleHistory.push(state.trackIndex);
    if (state.shuffleHistory.length > 40) state.shuffleHistory.shift();
    renderQueueUI();
    return nextIdx;
  }

  const pool = getVisibleTrackIndices();
  if (pool.length === 0) return state.trackIndex;

  if (state.shuffle) {
    if (pool.length === 1) return pool[0];
    let chosen = state.queuedShuffleNext;
    state.queuedShuffleNext = null;
    if (chosen === null || !pool.includes(chosen) || chosen === state.trackIndex) {
      const candidates = pool.filter((i) => i !== state.trackIndex);
      chosen = candidates[Math.floor(Math.random() * candidates.length)];
    }
    state.shuffleHistory.push(state.trackIndex);
    if (state.shuffleHistory.length > 40) state.shuffleHistory.shift();
    return chosen;
  }

  const pos = pool.indexOf(state.trackIndex);
  if (pos === -1) return pool[0];
  if (pos + 1 < pool.length) return pool[pos + 1];
  if (!fromEnd || state.repeat === "all") return pool[0];
  return -1;
}

function playNext({ fromEnd = false } = {}) {
  if (fromEnd && state.repeat === "one") {
    if (backdropEngine) {
      backdropEngine.toggleScene();
    }
    audio.currentTime = 0;
    playCurrent();
    return;
  }
  const nextIdx = pickNextIndex({ fromEnd });
  if (nextIdx < 0) {
    audio.pause();
    audio.currentTime = 0;
    updateElapsedReadouts(0);
    updateProgressIndicators(0);
    syncLyricsToTime(0);
    updateTransportButtons();
    renderUpNext();
    return;
  }
  selectTrack(nextIdx, { autoplay: true, animate: true, cycleBackdrop: true });
}

function playPrevious() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    updateElapsedReadouts(0);
    syncLyricsToTime(0, { forceScroll: true });
    return;
  }

  const pool = getVisibleTrackIndices();
  if (pool.length === 0) return;

  if (state.shuffle && state.shuffleHistory.length > 0) {
    const prevIdx = state.shuffleHistory.pop();
    if (pool.includes(prevIdx)) {
      selectTrack(prevIdx, { autoplay: true, animate: true, cycleBackdrop: true });
      return;
    }
  }

  const pos = pool.indexOf(state.trackIndex);
  if (pos <= 0) {
    selectTrack(pool[pool.length - 1], { autoplay: true, animate: true, cycleBackdrop: true });
  } else {
    selectTrack(pool[pos - 1], { autoplay: true, animate: true, cycleBackdrop: true });
  }
}

function setFilter(nextFilter) {
  if (!["all", "1", "2"].includes(nextFilter)) return;
  state.filter = nextFilter;
  state.queuedShuffleNext = null;
  renderTracklist();
  renderUpNext();
  updateTransportButtons();
  savePersistedState();
}

function setVisualMode(nextMode) {
  if (!["drift", "strip"].includes(nextMode)) return;
  state.visualMode = nextMode;
  if (visualEngine) visualEngine.setMode(nextMode);
  fsModeButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.visual === nextMode);
  });
  savePersistedState();
}

function cycleVisualMode() {
  const order = ["drift", "strip"];
  const next = order[(order.indexOf(state.visualMode) + 1) % order.length];
  setVisualMode(next);
}

function toggleFullscreenLyrics() {
  state.fsLyrics = !state.fsLyrics;
  updateTransportButtons();
  syncLyricsToTime(audio.currentTime);
  savePersistedState();
}

function scheduleFsHudHide() {
  clearTimeout(fsIdleTimer);
  fullscreenStage.classList.remove("is-idle");
  if (!audio.paused && state.fullscreen) {
    fsIdleTimer = setTimeout(() => {
      if (state.fullscreen && !audio.paused) {
        fullscreenStage.classList.add("is-idle");
      }
    }, 3200);
  }
}

function clearPsyIdle() {
  clearTimeout(psyIdleTimer);
  if (svStageShell) svStageShell.classList.remove("is-idle");
}

function schedulePsyIdle() {
  if (!svStageShell) return;
  clearTimeout(psyIdleTimer);
  svStageShell.classList.remove("is-idle");
  if (state.page === 0 && !state.fullscreen && !state.isSeeking) {
    psyIdleTimer = setTimeout(() => {
      if (state.page === 0 && !state.fullscreen && !state.isSeeking) {
        svStageShell.classList.add("is-idle");
      }
    }, 1000);
  }
}

function setPage(pageIdx, { immediate = false } = {}) {
  const prevPage = state.page;
  const next = Math.max(0, Math.min(2, Number(pageIdx)));
  state.page = next;
  document.documentElement.classList.toggle("is-psychedelic-pane", next === 0);
  document.body.classList.toggle("is-psychedelic-pane", next === 0);

  if (swipeViewport && swipeViewport.scrollLeft !== 0) {
    swipeViewport.scrollLeft = 0;
  }
  if (swipeTrack) {
    Array.from(swipeTrack.children).forEach((pane, idx) => {
      pane.classList.toggle("is-active-pane", idx === next);
    });
    swipeTrack.classList.toggle("is-dragging", immediate);
    swipeTrack.style.transform = `translate3d(${-next * 100}%, 0, 0)`;
    if (immediate) {
      void swipeTrack.offsetWidth;
      swipeTrack.classList.remove("is-dragging");
    }
  }
  if (window.innerWidth < 960 && prevPage !== next && window.scrollY > 0) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  pageTabButtons.forEach((btn) => {
    const active = Number(btn.dataset.page) === next;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });

  if (songVisualStage) {
    songVisualStage.setActive(next === 0 && !state.fullscreen);
  }
  if (backdropEngine) {
    if (next === 0 || state.fullscreen || document.hidden) backdropEngine.pause();
    else backdropEngine.resume();
  }
  if (playerCoverEngine) {
    if (next === 2 && !state.fullscreen) {
      playerCoverEngine.resize();
      playerCoverEngine.drawOnce();
    }
    playerCoverEngine.syncLoop();
  }
  if (waveformController) {
    if (next === 2 && !state.fullscreen) {
      waveformController.resize();
      waveformController.drawOnce();
    }
    waveformController.syncLoop();
  }

  updateDockVisibility();

  if (next === 0) {
    syncLyricsToTime(audio.currentTime);
    schedulePsyIdle();
  } else if (next === 2) {
    clearPsyIdle();
    syncLyricsToTime(audio.currentTime, { forceScroll: true });
  } else {
    clearPsyIdle();
    updateOverlayLyrics({ activeIndex: -1, nextIndex: -1, isPrelude: false, isInterlude: false });
  }
}

function setupSwipeGestures() {
  if (!swipeViewport || !swipeTrack) return;

  const isMouseInteractiveTarget = (target) =>
    Boolean(
      target &&
        target.closest &&
        target.closest(
          "input, button, a, .scrubber-wrap, .volume-track-wrap, .dock-track-wrap, .psy-track-wrap, .tracklist-scroll, .lyrics-scroll, .dock-player, .psy-bottom-fade, .up-next-card, dialog"
        )
    );

  const isTouchBlockedTarget = (target) =>
    Boolean(
      target &&
        target.closest &&
        target.closest(
          "input, .scrubber-wrap, .volume-track-wrap, .dock-track-wrap, .psy-track-wrap, .dock-player, .psy-bottom-fade, .disc-tabs, .page-tabs, dialog"
        )
    );

  let dragMode = null;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let startTime = 0;
  let axisLocked = null;
  let suppressClickUntil = 0;

  swipeViewport.addEventListener(
    "click",
    (e) => {
      if (performance.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );

  const finishDrag = (dx) => {
    swipeTrack.classList.remove("is-dragging");
    if (axisLocked !== "h") {
      dragMode = null;
      axisLocked = null;
      return;
    }
    suppressClickUntil = performance.now() + 280;
    const width = Math.max(300, swipeViewport.clientWidth);
    const dt = Math.max(1, performance.now() - startTime);
    const velocity = Math.abs(dx) / dt;
    let targetPage = state.page;
    if (dx < -width * 0.18 || (dx < -32 && velocity > 0.32)) {
      targetPage = Math.min(2, state.page + 1);
    } else if (dx > width * 0.18 || (dx > 32 && velocity > 0.32)) {
      targetPage = Math.max(0, state.page - 1);
    }
    dragMode = null;
    axisLocked = null;
    setPage(targetPage);
  };

  const applyDragTransform = (dx) => {
    let adjusted = dx;
    if ((state.page === 0 && dx > 0) || (state.page === 2 && dx < 0)) {
      adjusted = dx * 0.28;
    }
    swipeTrack.style.transform = `translate3d(calc(${-state.page * 100}% + ${adjusted}px), 0, 0)`;
  };

  swipeViewport.addEventListener(
    "touchstart",
    (e) => {
      if (state.fullscreen || e.touches.length !== 1 || isTouchBlockedTarget(e.target)) return;
      const t = e.touches[0];
      dragMode = "touch";
      startX = lastX = t.clientX;
      startY = t.clientY;
      startTime = performance.now();
      axisLocked = null;
    },
    { passive: true }
  );

  swipeViewport.addEventListener(
    "touchmove",
    (e) => {
      if (dragMode !== "touch" || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (!axisLocked) {
        if (Math.hypot(dx, dy) < 10) return;
        axisLocked = Math.abs(dx) > Math.abs(dy) * 1.15 ? "h" : "v";
        if (axisLocked === "h") swipeTrack.classList.add("is-dragging");
      }
      if (axisLocked === "h") {
        lastX = t.clientX;
        e.preventDefault();
        applyDragTransform(dx);
      }
    },
    { passive: false }
  );

  swipeViewport.addEventListener("touchend", () => {
    if (dragMode === "touch") finishDrag(lastX - startX);
  });
  swipeViewport.addEventListener("touchcancel", () => {
    if (dragMode === "touch") finishDrag(0);
  });

  swipeViewport.addEventListener("pointerdown", (e) => {
    if (state.fullscreen || e.pointerType !== "mouse" || e.button !== 0 || isMouseInteractiveTarget(e.target)) return;
    dragMode = "mouse";
    startX = lastX = e.clientX;
    startY = e.clientY;
    startTime = performance.now();
    axisLocked = null;
  });

  window.addEventListener("pointermove", (e) => {
    if (dragMode !== "mouse") return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!axisLocked) {
      if (Math.hypot(dx, dy) < 14) return;
      axisLocked = Math.abs(dx) > Math.abs(dy) * 1.2 ? "h" : "v";
      if (axisLocked === "h") swipeTrack.classList.add("is-dragging");
    }
    if (axisLocked === "h") {
      lastX = e.clientX;
      applyDragTransform(dx);
    }
  });

  window.addEventListener("pointerup", () => {
    if (dragMode === "mouse") finishDrag(lastX - startX);
  });
  window.addEventListener("pointercancel", () => {
    if (dragMode === "mouse") finishDrag(0);
  });

  let wheelLockUntil = 0;
  swipeViewport.addEventListener(
    "wheel",
    (e) => {
      if (state.fullscreen || performance.now() < wheelLockUntil) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.35 && Math.abs(e.deltaX) > 24) {
        if (e.target && e.target.closest && e.target.closest(".volume-track-wrap, .scrubber-wrap, .dock-track-wrap, .psy-track-wrap")) return;
        e.preventDefault();
        wheelLockUntil = performance.now() + 420;
        if (e.deltaX > 0) setPage(state.page + 1);
        else setPage(state.page - 1);
      }
    },
    { passive: false }
  );
}

async function enterFullscreen() {
  if (state.fullscreen) return;
  clearTimeout(fsCloseTimer);
  clearPsyIdle();
  state.fullscreen = true;
  updateDockVisibility();
  if (backdropEngine) backdropEngine.pause();
  if (songVisualStage) songVisualStage.setActive(false);
  if (playerCoverEngine) playerCoverEngine.syncLoop();

  fullscreenBtn.setAttribute("aria-expanded", "true");
  setVisualMode(state.visualMode);
  updateTransportButtons();
  syncLyricsToTime(audio.currentTime);
  if (waveformController) waveformController.syncLoop();

  fullscreenStage.hidden = false;
  if (visualEngine) visualEngine.start();

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (!state.fullscreen) return;
      document.body.classList.add("is-fullscreen");
      fullscreenStage.classList.add("is-open");
    });
  });

  scheduleFsHudHide();

  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
  } catch {
    // Overlay works seamlessly if native fullscreen API is blocked.
  }
}

async function exitFullscreen({ fromNativeEvent = false } = {}) {
  if (!state.fullscreen) return;
  state.fullscreen = false;
  clearTimeout(fsIdleTimer);
  clearTimeout(fsCloseTimer);
  fullscreenStage.classList.remove("is-idle");
  fullscreenStage.classList.remove("is-open");
  document.body.classList.remove("is-fullscreen");
  fullscreenBtn.setAttribute("aria-expanded", "false");
  fsLyricsStage.hidden = true;

  if (backdropEngine && !document.hidden && state.page !== 0) backdropEngine.resume();
  if (songVisualStage) songVisualStage.setActive(state.page === 0 && !document.hidden);
  if (playerCoverEngine) playerCoverEngine.syncLoop();
  if (waveformController) {
    waveformController.drawOnce();
    waveformController.syncLoop();
  }
  updateDockVisibility();
  if (state.page === 0) schedulePsyIdle();
  syncLyricsToTime(audio.currentTime, { forceScroll: state.page === 2 });

  const hideAfterFade = () => {
    if (state.fullscreen) return;
    fullscreenStage.hidden = true;
    if (visualEngine) visualEngine.stop();
  };

  if (prefersReducedMotion) {
    hideAfterFade();
  } else {
    fsCloseTimer = setTimeout(hideAfterFade, 440);
  }

  if (!fromNativeEvent && document.fullscreenElement && document.exitFullscreen) {
    try {
      await document.exitFullscreen();
    } catch {
      // Ignore native exit errors.
    }
  }
}

function toggleFullscreen() {
  if (state.fullscreen) exitFullscreen();
  else enterFullscreen();
}

function attachTiltTarget(frameEl) {
  if (prefersReducedMotion || !frameEl) return;
  frameEl.addEventListener("pointermove", (e) => {
    const rect = frameEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const tiltY = (nx - 0.5) * 9;
    const tiltX = (0.5 - ny) * 9;
    frameEl.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
    frameEl.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
    frameEl.style.setProperty("--sheen-x", `${(nx * 100).toFixed(1)}%`);
    frameEl.style.setProperty("--sheen-y", `${(ny * 100).toFixed(1)}%`);
  });

  frameEl.addEventListener("pointerleave", () => {
    frameEl.style.setProperty("--tilt-x", "0deg");
    frameEl.style.setProperty("--tilt-y", "0deg");
    frameEl.style.setProperty("--sheen-x", "50%");
    frameEl.style.setProperty("--sheen-y", "50%");
  });
}

function setupSleeveTilt() {
  attachTiltTarget(coverFrame);
  attachTiltTarget(coverShowcaseFrame);
}

function bindSeekSlider(slider) {
  if (!slider) return;
  slider.addEventListener("input", () => {
    state.isSeeking = true;
    const ratio = Number(slider.value) / 1000;
    updateProgressIndicators(ratio);
    const dur = audio.duration;
    if (Number.isFinite(dur) && dur > 0) {
      const targetSec = ratio * dur;
      updateElapsedReadouts(targetSec);
      syncLyricsToTime(targetSec, { forceScroll: true });
    }
    if (waveformController) waveformController.drawOnce();
  });

  slider.addEventListener("change", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      const targetSec = (Number(slider.value) / 1000) * audio.duration;
      audio.currentTime = targetSec;
      updateElapsedReadouts(targetSec);
      syncLyricsToTime(targetSec, { forceScroll: true });
    }
    state.isSeeking = false;
    if (waveformController) waveformController.drawOnce();
    if (state.page === 0 && !state.fullscreen) schedulePsyIdle();
  });
}

function createPlayerCoverEngine(canvas, imgEl, getMetrics) {
  if (!canvas) {
    return { drawOnce() {}, syncLoop() {}, resize() {} };
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { drawOnce() {}, syncLoop() {}, resize() {} };
  }

  const INTERVAL = 1000 / 24;
  let w = 320;
  let h = 240;
  let rafId = 0;
  let lastTs = 0;
  let t = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = canvas.getBoundingClientRect();
    w = Math.max(200, Math.round(rect.width || 340));
    h = Math.max(160, Math.round(rect.height || 240));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawOnce() {
    ctx.clearRect(0, 0, w, h);
    const metrics = getMetrics();
    const energy = metrics.playing ? metrics.energy : 0.08;
    const bass = metrics.playing ? metrics.bass : 0.05;

    const cx = w * 0.5;
    const cy = h * 0.5;
    const baseSize = Math.min(w * 0.72, h * 0.9);

    // Warm golden radial ambience reacting subtly to playback energy
    const glow = ctx.createRadialGradient(cx, cy, baseSize * 0.25, cx, cy, Math.max(w, h) * 0.65);
    glow.addColorStop(0, `rgba(216, 184, 120, ${(0.18 + bass * 0.22).toFixed(3)})`);
    glow.addColorStop(0.55, `rgba(158, 75, 54, ${(0.08 + energy * 0.1).toFixed(3)})`);
    glow.addColorStop(1, "rgba(10, 11, 13, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      // Three slowly expanding Roland Space Echo ghost sleeves behind center cover
      for (let k = 0; k < 3; k++) {
        const phase = (t * 0.16 + k / 3) % 1;
        const scale = 1.0 + phase * (0.48 + bass * 0.14);
        const alpha = Math.sin(phase * Math.PI) * (0.14 + energy * 0.12);
        const rot = Math.sin(t * 0.5 + k * 2.1) * 0.035;
        const drawSz = baseSize * scale;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.drawImage(imgEl, -drawSz * 0.5, -drawSz * 0.5, drawSz, drawSz);
        ctx.restore();
      }
    }

    // Orbiting warm dust motes
    ctx.save();
    for (let m = 0; m < 14; m++) {
      const a = t * (0.18 + (m % 3) * 0.06) + m * 1.7;
      const rad = baseSize * (0.56 + (m % 5) * 0.08) + Math.sin(t + m) * 8;
      const mx = cx + Math.cos(a) * rad * 1.15;
      const my = cy + Math.sin(a * 0.85) * rad * 0.72;
      const r = 1 + (m % 3) * 0.55;
      ctx.fillStyle = `rgba(241, 236, 226, ${(0.14 + (m % 4) * 0.05 + energy * 0.15).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function tick(ts) {
    const shouldRun = state.page === 2 && !state.fullscreen && !document.hidden && !prefersReducedMotion;
    if (!shouldRun) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(tick);
    if (lastTs && ts - lastTs < INTERVAL) return;
    lastTs = ts;
    t += audio.paused ? 0.016 : 0.038;
    drawOnce();
  }

  function syncLoop() {
    const shouldRun = state.page === 2 && !state.fullscreen && !document.hidden && !prefersReducedMotion;
    if (shouldRun && !rafId) {
      lastTs = 0;
      drawOnce();
      rafId = requestAnimationFrame(tick);
    } else if (!shouldRun && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  resize();
  return { drawOnce, syncLoop, resize };
}

function createWaveformController() {
  const horizonCtx = horizonCanvas.getContext("2d");
  if (!horizonCtx) {
    return { drawOnce() {}, syncLoop() {}, resize() {} };
  }

  const WAVE_INTERVAL = 1000 / 24;
  let hWidth = 120;
  let hHeight = 36;
  let rafId = 0;
  let lastDrawTs = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = horizonCanvas.getBoundingClientRect();
    hWidth = Math.max(120, Math.floor(rect.width || 300));
    hHeight = Math.max(28, Math.floor(rect.height || 36));
    horizonCanvas.width = Math.floor(hWidth * dpr);
    horizonCanvas.height = Math.floor(hHeight * dpr);
    horizonCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawOnce() {
    const metrics = getAudioMetrics();
    const playing = metrics.playing;

    if (playing && !state.isSeeking) {
      syncLyricsToTime(audio.currentTime);
    }

    horizonCtx.clearRect(0, 0, hWidth, hHeight);
    const track = TRACKS[state.trackIndex];
    const silhouette = waveformCache.get(track.id) || [];
    const bars = 64;
    const step = hWidth / bars;
    const barW = Math.max(1.5, Math.min(3, step * 0.5));
    const midY = hHeight / 2;

    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    const progress = state.isSeeking
      ? Number(seekSlider.value) / 1000
      : dur > 0
      ? Math.min(1, Math.max(0, audio.currentTime / dur))
      : 0;
    const playX = progress * hWidth;

    for (let i = 0; i < bars; i++) {
      const ratio = i / (bars - 1);
      const base = silhouette[i] || 0.35;
      const binVal = playing && metrics.bins ? metrics.bins[i % metrics.bins.length] / 255 : 0;
      const amp = playing ? Math.min(1, base * 0.68 + binVal * 0.52) : base * 0.82;
      const barH = Math.max(3, amp * (hHeight * 0.82));
      const x = i * step + (step - barW) / 2;

      const isPlayed = ratio <= progress;
      const isHoverPreview = state.hoverRatio !== null && ratio <= state.hoverRatio && !isPlayed;

      if (isPlayed) {
        horizonCtx.fillStyle = "#d8b878";
      } else if (isHoverPreview) {
        horizonCtx.fillStyle = "rgba(216, 184, 120, 0.48)";
      } else {
        horizonCtx.fillStyle = "rgba(241, 236, 226, 0.2)";
      }
      horizonCtx.fillRect(x, midY - barH / 2, barW, barH);
    }

    horizonCtx.fillStyle = "#f1ece2";
    horizonCtx.fillRect(Math.max(0, Math.min(hWidth - 1.5, playX - 0.75)), 3, 1.5, hHeight - 6);
  }

  function tick(ts) {
    if (audio.paused || audio.ended || state.page !== 2 || state.fullscreen || document.hidden || prefersReducedMotion) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(tick);
    if (lastDrawTs && ts - lastDrawTs < WAVE_INTERVAL) return;
    lastDrawTs = ts;
    drawOnce();
  }

  function syncLoop() {
    const shouldRun =
      !audio.paused && !audio.ended && state.page === 2 && !state.fullscreen && !document.hidden && !prefersReducedMotion;
    if (shouldRun && !rafId) {
      lastDrawTs = 0;
      rafId = requestAnimationFrame(tick);
    } else if (!shouldRun && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  resize();
  drawOnce();
  return { drawOnce, syncLoop, resize };
}

function bindEvents() {
  [playBtn, fsPlayBtn, svPlayBtn, dockPlayBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", togglePlayPause);
  });
  if (albumPlayBtn) {
    albumPlayBtn.addEventListener("click", () => {
      const willPlay = audio.paused;
      togglePlayPause();
      if (willPlay && !state.fullscreen) setPage(0);
    });
  }

  [prevBtn, fsPrevBtn, svPrevBtn, dockPrevBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", playPrevious);
  });

  [nextBtn, fsNextBtn, svNextBtn, dockNextBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", () => playNext({ fromEnd: false }));
  });

  if (dockOpenPlayerBtn) {
    dockOpenPlayerBtn.addEventListener("click", () => setPage(2));
  }

  if (upNextCard) {
    upNextCard.addEventListener("click", () => {
      const idx = Number(upNextCard.dataset.nextIndex);
      if (Number.isInteger(idx) && idx >= 0 && idx < TRACKS.length) {
        if (state.queue.length > 0 && state.queue[0] === idx && state.repeat !== "one") {
          state.queue.shift();
          renderQueueUI();
        }
        selectTrack(idx, { autoplay: true, animate: true, cycleBackdrop: true, openPsychedelic: true });
      }
    });
  }

  if (dockQueueBtn) {
    dockQueueBtn.addEventListener("click", () => {
      state.queueExpanded = !state.queueExpanded;
      if (state.queueExpanded) hideQueueToast();
      renderQueueUI();
    });
  }
  if (queueClearBtn) {
    queueClearBtn.addEventListener("click", clearQueue);
  }
  document.addEventListener("click", (e) => {
    if (!state.queueExpanded || !dockQueuePopover || !dockQueueBtn) return;
    const target = e.target;
    if (
      target instanceof Element &&
      !dockQueuePopover.contains(target) &&
      !dockQueueBtn.contains(target) &&
      !target.closest(".track-queue-btn")
    ) {
      state.queueExpanded = false;
      renderQueueUI();
    }
  });

  pageTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => setPage(Number(btn.dataset.page)));
  });
  goPageButtons.forEach((btn) => {
    btn.addEventListener("click", () => setPage(Number(btn.dataset.goPage)));
  });

  const handleShuffleToggle = () => {
    state.shuffle = !state.shuffle;
    state.queuedShuffleNext = null;
    renderUpNext();
    updateTransportButtons();
    savePersistedState();
  };
  shuffleBtn.addEventListener("click", handleShuffleToggle);
  if (dockShuffleBtn) dockShuffleBtn.addEventListener("click", handleShuffleToggle);

  const handleRepeatToggle = () => {
    const order = ["off", "all", "one"];
    state.repeat = order[(order.indexOf(state.repeat) + 1) % order.length];
    renderUpNext();
    updateTransportButtons();
    savePersistedState();
  };
  repeatBtn.addEventListener("click", handleRepeatToggle);
  if (dockRepeatBtn) dockRepeatBtn.addEventListener("click", handleRepeatToggle);
  if (svRepeatBtn) svRepeatBtn.addEventListener("click", handleRepeatToggle);

  const handleMuteToggle = () => {
    state.muted = !state.muted;
    triggerMuteBounce();
    updateVolumeUI({ pop: true });
    savePersistedState();
  };
  muteBtn.addEventListener("click", handleMuteToggle);
  if (dockMuteBtn) dockMuteBtn.addEventListener("click", handleMuteToggle);
  if (svMuteBtn) svMuteBtn.addEventListener("click", handleMuteToggle);

  const handleVolumeInput = (sliderEl) => {
    state.volume = Number(sliderEl.value);
    if (state.volume > 0 && state.muted) state.muted = false;
    updateVolumeUI({ pop: true });
    savePersistedState();
  };
  volumeSlider.addEventListener("input", () => handleVolumeInput(volumeSlider));
  if (dockVolumeSlider) dockVolumeSlider.addEventListener("input", () => handleVolumeInput(dockVolumeSlider));
  if (svVolumeSlider) svVolumeSlider.addEventListener("input", () => handleVolumeInput(svVolumeSlider));

  bindSeekSlider(seekSlider);
  bindSeekSlider(fsSeekSlider);
  bindSeekSlider(dockSeekSlider);
  bindSeekSlider(psySeekSlider);

  scrubberWrap.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const rect = scrubberWrap.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    state.hoverRatio = ratio;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    if (dur > 0) {
      seekTooltip.hidden = false;
      seekTooltip.style.left = `${(ratio * 100).toFixed(2)}%`;
      seekTooltip.textContent = formatTime(ratio * dur);
    }
    if (waveformController) waveformController.drawOnce();
  });

  const hideSeekTooltip = () => {
    state.hoverRatio = null;
    seekTooltip.hidden = true;
    if (waveformController) waveformController.drawOnce();
  };
  scrubberWrap.addEventListener("pointerleave", hideSeekTooltip);
  scrubberWrap.addEventListener("pointercancel", hideSeekTooltip);

  const pauseAutoScroll = () => {
    state.manualScrollUntil = performance.now() + 4000;
  };
  lyricsPanel.addEventListener("wheel", pauseAutoScroll, { passive: true });
  lyricsPanel.addEventListener("touchstart", pauseAutoScroll, { passive: true });

  audio.addEventListener("loadedmetadata", () => {
    const track = TRACKS[state.trackIndex];
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      state.measuredDurations.set(track.id, audio.duration);
      updateTrackDurationReadout(track);
      renderUpNext();
      const rowDur = tracklistRoot.querySelector(`[data-duration-for="${track.id}"]`);
      if (rowDur) rowDur.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener("timeupdate", () => {
    if (state.isSeeking) return;
    const dur = audio.duration;
    const cur = audio.currentTime;
    updateElapsedReadouts(cur);

    if (Number.isFinite(dur) && dur > 0) {
      updateProgressIndicators(cur / dur);
    }
    syncLyricsToTime(cur);
  });

  audio.addEventListener("play", updateTransportButtons);
  audio.addEventListener("pause", updateTransportButtons);
  audio.addEventListener("ended", () => playNext({ fromEnd: true }));
  audio.addEventListener("error", () => {
    setStatusError(`Could not load "${TRACKS[state.trackIndex].file}".`);
    updateTransportButtons();
  });

  discTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => setFilter(btn.dataset.filter));
  });

  fullscreenBtn.addEventListener("click", toggleFullscreen);
  if (dockFsBtn) dockFsBtn.addEventListener("click", toggleFullscreen);
  fsExitBtn.addEventListener("click", () => exitFullscreen());
  fsLyricsBtn.addEventListener("click", toggleFullscreenLyrics);
  fsModeButtons.forEach((btn) => {
    btn.addEventListener("click", () => setVisualMode(btn.dataset.visual));
  });

  fullscreenStage.addEventListener("pointermove", scheduleFsHudHide);
  fullscreenStage.addEventListener("pointerdown", scheduleFsHudHide);

  const onPsyUserActivity = () => {
    if (state.page === 0 && !state.fullscreen) schedulePsyIdle();
  };
  if (svStageShell) {
    svStageShell.addEventListener("pointermove", onPsyUserActivity);
    svStageShell.addEventListener("pointerdown", onPsyUserActivity);
    svStageShell.addEventListener("touchstart", onPsyUserActivity, { passive: true });
    svStageShell.addEventListener("wheel", onPsyUserActivity, { passive: true });
  }
  window.addEventListener("pointermove", onPsyUserActivity, { passive: true });

  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && state.fullscreen) {
      exitFullscreen({ fromNativeEvent: true });
    }
    if (visualEngine && state.fullscreen) visualEngine.resize();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (backdropEngine) backdropEngine.pause();
      if (visualEngine) visualEngine.stop();
      if (songVisualStage) songVisualStage.syncVisibility();
      if (playerCoverEngine) playerCoverEngine.syncLoop();
      if (waveformController) waveformController.syncLoop();
    } else {
      if (state.fullscreen) {
        if (visualEngine) visualEngine.start();
      } else {
        if (backdropEngine && state.page !== 0) backdropEngine.resume();
        if (songVisualStage) songVisualStage.syncVisibility();
        if (playerCoverEngine) playerCoverEngine.syncLoop();
        if (waveformController) {
          waveformController.drawOnce();
          waveformController.syncLoop();
        }
      }
    }
  });

  window.addEventListener("resize", () => {
    if (waveformController) {
      waveformController.resize();
      waveformController.drawOnce();
    }
    if (playerCoverEngine && state.page === 2) {
      playerCoverEngine.resize();
      playerCoverEngine.drawOnce();
    }
    if (backdropEngine && !state.fullscreen && state.page !== 0) backdropEngine.resize();
    if (visualEngine && state.fullscreen) visualEngine.resize();
    if (songVisualStage && state.page === 0) songVisualStage.resize();
  });

  shortcutsBtn.addEventListener("click", () => {
    if (typeof shortcutsDialog.showModal === "function") {
      shortcutsDialog.showModal();
    }
  });

  shortcutsClose.addEventListener("click", () => shortcutsDialog.close());
  shortcutsDialog.addEventListener("click", (e) => {
    if (e.target === shortcutsDialog) shortcutsDialog.close();
  });

  document.addEventListener("click", (e) => {
    if (e.detail > 0 && document.activeElement && typeof document.activeElement.blur === "function") {
      const ae = document.activeElement;
      if (ae.tagName === "BUTTON" || (ae.tagName === "INPUT" && ae.type === "range")) {
        ae.blur();
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" && document.activeElement.type !== "range") return;

    if (state.fullscreen) scheduleFsHudHide();
    else if (state.page === 0) schedulePsyIdle();

    if (e.key === "Escape") {
      if (state.queueExpanded) {
        state.queueExpanded = false;
        renderQueueUI();
        return;
      }
      if (shortcutsDialog.open) {
        shortcutsDialog.close();
        return;
      }
      if (state.fullscreen) {
        exitFullscreen();
      }
      return;
    }

    if (e.key === "?" || (e.shiftKey && e.key === "/")) {
      e.preventDefault();
      if (shortcutsDialog.open) shortcutsDialog.close();
      else shortcutsDialog.showModal();
      return;
    }

    if (shortcutsDialog.open) return;

    switch (e.key) {
      case " ":
        e.preventDefault();
        togglePlayPause();
        break;
      case "ArrowRight":
        if (tag === "INPUT") return;
        e.preventDefault();
        if (Number.isFinite(audio.duration)) {
          audio.currentTime = Math.min(audio.duration, audio.currentTime + (e.shiftKey ? 15 : 5));
          updateElapsedReadouts(audio.currentTime);
          syncLyricsToTime(audio.currentTime, { forceScroll: true });
        }
        break;
      case "ArrowLeft":
        if (tag === "INPUT") return;
        e.preventDefault();
        audio.currentTime = Math.max(0, audio.currentTime - (e.shiftKey ? 15 : 5));
        updateElapsedReadouts(audio.currentTime);
        syncLyricsToTime(audio.currentTime, { forceScroll: true });
        break;
      case "ArrowUp":
        if (tag === "INPUT") return;
        e.preventDefault();
        state.volume = Math.min(1, Math.round((state.volume + 0.05) * 100) / 100);
        state.muted = false;
        updateVolumeUI({ pop: true });
        savePersistedState();
        break;
      case "ArrowDown":
        if (tag === "INPUT") return;
        e.preventDefault();
        state.volume = Math.max(0, Math.round((state.volume - 0.05) * 100) / 100);
        updateVolumeUI({ pop: true });
        savePersistedState();
        break;
      case "n":
      case "N":
        e.preventDefault();
        playNext({ fromEnd: false });
        break;
      case "p":
      case "P":
        e.preventDefault();
        playPrevious();
        break;
      case "m":
      case "M":
        e.preventDefault();
        state.muted = !state.muted;
        triggerMuteBounce();
        updateVolumeUI({ pop: true });
        savePersistedState();
        break;
      case "s":
      case "S":
        e.preventDefault();
        handleShuffleToggle();
        break;
      case "r":
      case "R":
        e.preventDefault();
        handleRepeatToggle();
        break;
      case "l":
      case "L":
        e.preventDefault();
        if (state.fullscreen) {
          toggleFullscreenLyrics();
        } else {
          setPage(2);
        }
        break;
      case "f":
      case "F":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "v":
      case "V":
        if (state.fullscreen) {
          e.preventDefault();
          cycleVisualMode();
        }
        break;
      case "[":
        e.preventDefault();
        setPage(state.page - 1);
        break;
      case "]":
        e.preventDefault();
        setPage(state.page + 1);
        break;
      default:
        break;
    }
  });

  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.setActionHandler("play", () => playCurrent());
      navigator.mediaSession.setActionHandler("pause", () => {
        audio.pause();
        updateTransportButtons();
      });
      navigator.mediaSession.setActionHandler("previoustrack", () => playPrevious());
      navigator.mediaSession.setActionHandler("nexttrack", () => playNext({ fromEnd: false }));
      navigator.mediaSession.setActionHandler("seekto", (details) => {
        if (typeof details.seekTime === "number" && Number.isFinite(audio.duration)) {
          audio.currentTime = details.seekTime;
          updateElapsedReadouts(details.seekTime);
          syncLyricsToTime(details.seekTime, { forceScroll: true });
        }
      });
    } catch {
      // Ignore unsupported MediaSession handlers.
    }
  }
}

function init() {
  loadPersistedState();
  renderTracklist();
  updateVolumeUI();
  setupSleeveTilt();

  backdropEngine = createBackdropEngine(hazeCanvas, driftCanvas, getAudioMetrics);
  backdropEngine.start();

  visualEngine = createVisualEngine(fsCanvas, coverImage, getAudioMetrics, () => {
    if (!audio.paused && !state.isSeeking) {
      syncLyricsToTime(audio.currentTime);
    }
  });

  songVisualStage = createSongVisualStage({
    stageShell: svStageShell,
    mediaWrap: psyMediaWrap,
    glCanvas: svWebgl,
    hudCanvas: svHud,
    kissCanvas: svLiebespaar,
    videoEl: svVideo,
    emptyEl: svEmpty,
    emptyTitleEl: svEmptyTitleEl,
    onFrame: () => {
      if (!audio.paused && !state.isSeeking) {
        syncLyricsToTime(audio.currentTime);
      }
    },
  });

  playerCoverEngine = createPlayerCoverEngine(playerCoverCanvas, coverImage, getAudioMetrics);
  waveformController = createWaveformController();
  setupSwipeGestures();
  bindEvents();
  selectTrack(state.trackIndex, { autoplay: false });
  setPage(1, { immediate: true });
  updateDockVisibility();
}

init();
