import './styles.css';
import { PERSONAL_CONFIG, type MemoryItem } from './config/personal';
import { AudioEngine } from './audio/AudioEngine';
import { SceneManager, type MorphStage } from './scene/SceneManager';
import { ModalManager } from './ui/ModalManager';
import { VaultGate } from './security/VaultGate';

const preloader = document.getElementById('preloader')!;
const canvas = document.getElementById('webgl-canvas') as HTMLCanvasElement;
const stargateUI = document.getElementById('stargate-ui')!;
const stargateEnterBtn = document.getElementById('stargate-enter-btn') as HTMLButtonElement;
const hud = document.getElementById('hud')!;
const orbCounter = document.getElementById('orb-counter')!;
const orbCountText = document.getElementById('orb-count-text')!;
const orbTooltip = document.getElementById('orb-tooltip')!;
const orbTooltipNum = document.getElementById('orb-tooltip-num')!;
const orbTooltipTitle = document.getElementById('orb-tooltip-title')!;
const mountainTooltip = document.getElementById('mountain-tooltip')!;
const audioToggleBtn = document.getElementById('audio-toggle-btn')!;
const audioBars = document.getElementById('audio-bars')!;
const audioLabel = document.getElementById('audio-label')!;
const hudTip = document.getElementById('hud-tip')!;
const hudWhisperBar = document.getElementById('hud-whisper-bar')!;
const resetViewBtn = document.getElementById('reset-view-btn')!;
const merryChristmasBanner = document.getElementById('merry-christmas-banner')!;

const isTouchMobile =
  window.matchMedia('(pointer: coarse)').matches ||
  /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

if (isTouchMobile) {
  hudWhisperBar.classList.add('is-mobile-action');
  hudTip.textContent = '单指旋转 · 点水晶球与礼盒 · 点此或北极星启封大礼盒';
}

const audioEngine = new AudioEngine(PERSONAL_CONFIG.bgmPath);
const modalManager = new ModalManager();
const vaultGate = new VaultGate(() => {
  modalManager.syncFromConfig();
});

let finaleUnlocked = false;
let pendingFinaleTrigger = false;
let isExploreReady = false;
let mcBannerTimer: number | null = null;

async function ensureAudioStarted(): Promise<void> {
  const { mode } = await audioEngine.unlockAndStart();
  audioLabel.textContent = mode === 'file' ? '圣诞旋律' : '星夜八音盒';
}

function showMerryChristmasBanner(durationMs = 4600): void {
  merryChristmasBanner.classList.remove('hidden', 'dissolving');
  merryChristmasBanner.setAttribute('aria-hidden', 'false');
  void merryChristmasBanner.offsetWidth;
  merryChristmasBanner.classList.add('showing');

  if (mcBannerTimer !== null) window.clearTimeout(mcBannerTimer);
  mcBannerTimer = window.setTimeout(() => {
    merryChristmasBanner.classList.remove('showing');
    merryChristmasBanner.classList.add('dissolving');
    window.setTimeout(() => {
      merryChristmasBanner.classList.add('hidden');
      merryChristmasBanner.classList.remove('dissolving');
      merryChristmasBanner.setAttribute('aria-hidden', 'true');
    }, 1050);
  }, durationMs);
}

function updateWhisperText(text: string): void {
  hudTip.classList.add('fading');
  window.setTimeout(() => {
    hudTip.textContent = text;
    hudTip.classList.remove('fading');
  }, 200);
}

function updateMorphStageUI(stage: MorphStage): void {
  if (isTouchMobile) {
    if (stage === 'giftbox') {
      updateWhisperText('轻点眼前大礼盒或点此 · 解开缎带，唤醒心底炽热');
    } else if (stage === 'heart') {
      updateWhisperText('单指旋赏极光之心 · 轻点爱心或点此重聚星树');
    } else {
      updateWhisperText('单指旋转 · 点水晶球与礼盒 · 点此或北极星启封大礼盒');
    }
    return;
  }
  if (stage === 'giftbox') {
    updateWhisperText('轻触眼前礼盒或按空格 · 解开缎带，唤醒心底炽热');
  } else if (stage === 'heart') {
    updateWhisperText('旋赏跃动极光之心 · 轻触爱心或按空格重聚星树');
  } else {
    updateWhisperText('旋镜赏星芒 · 拾枝间九枚水晶 · 轻触北极星或空格启封冬夜礼盒');
  }
}

function handleToggleMorph(): void {
  if (!isExploreReady || modalManager.isAnyModalOpen()) return;
  const prevStage = sceneManager.getMorphStage();
  const nextStage = sceneManager.advanceMorphStage();
  if (nextStage === prevStage) return;

  audioEngine.playChime(nextStage === 'heart' ? 1.28 : 1.12);
  updateMorphStageUI(nextStage);
  if (nextStage === 'heart') {
    modalManager.showToast('♥ 丝带轻解，跃动的极光之心为你而出 ♥', 3400);
  } else if (nextStage === 'tree') {
    modalManager.showToast('❄ 万千星尘回旋，重聚在你的极光树下 ❄', 2800);
  }
}

function triggerCollectorFinale(): void {
  finaleUnlocked = true;
  pendingFinaleTrigger = false;

  audioEngine.playChime(1.22);
  modalManager.showToast('✦ 九枚星光已尽数珍藏 · 与他共望极光夜空 ✦', 3200);
  // Smoothly glides behind the couple's backs first -> THEN meteors fall & Boy points -> THEN distant mountain ignites!
  sceneManager.playFinalePanorama();
}

function handleMountainBeaconHover(screenPos: { x: number; y: number } | null): void {
  if (!screenPos) {
    mountainTooltip.classList.add('hidden');
    return;
  }
  mountainTooltip.style.left = `${screenPos.x.toFixed(1)}px`;
  mountainTooltip.style.top = `${screenPos.y.toFixed(1)}px`;
  mountainTooltip.classList.remove('hidden');
}

function handleMountainBeaconClick(): void {
  if (modalManager.isAnyModalOpen()) return;
  mountainTooltip.classList.add('hidden');
  audioEngine.playChime(1.38);
  sceneManager.setModalOpen(true);
  sceneManager.meteorShower.triggerGrandShower(14, true);

  modalManager.openMountainReveal(
    () => {
      modalManager.openFinaleEnvelope(
        () => {
          audioEngine.playChime(1.0);
          sceneManager.meteorShower.triggerGrandShower(14, true);
        },
        () => {
          sceneManager.setModalOpen(false);
          modalManager.showToast('✦ 轻触远处山巅微光，可随时重温星光告白与信笺 ✦', 3400);
        }
      );
    },
    () => {
      sceneManager.setModalOpen(false);
    }
  );
}

function handleMemoryOrbClick(item: MemoryItem): void {
  if (modalManager.isAnyModalOpen()) return;
  audioEngine.playChime(0.95 + item.id * 0.04);

  const { newlyVisited, visitedCount } = sceneManager.memoryOrbs.markVisited(item.id);
  orbCountText.textContent = `${visitedCount} / ${PERSONAL_CONFIG.memories.length}`;
  if (newlyVisited) {
    orbCounter.classList.remove('orb-pulse');
    void orbCounter.offsetWidth;
    orbCounter.classList.add('orb-pulse');
  }

  if (newlyVisited && visitedCount === PERSONAL_CONFIG.memories.length && !finaleUnlocked) {
    pendingFinaleTrigger = true;
  }

  sceneManager.flyToMemoryOrb(item.id, () => {
    audioEngine.playChime(1.34);
    modalManager.openMemoryModal(item, () => {
      if (pendingFinaleTrigger) {
        triggerCollectorFinale();
      } else {
        sceneManager.returnFromMemoryOrb();
      }
    });
  });
}

function handleMemoryOrbHover(item: MemoryItem | null, screenPos: { x: number; y: number } | null): void {
  if (!item || !screenPos) {
    orbTooltip.classList.add('hidden');
    return;
  }
  orbTooltipNum.textContent = `✦ ${String(item.id).padStart(2, '0')}`;
  orbTooltipTitle.textContent = item.title;
  orbTooltip.style.left = `${screenPos.x.toFixed(1)}px`;
  orbTooltip.style.top = `${screenPos.y.toFixed(1)}px`;
  orbTooltip.classList.remove('hidden');
}

const sceneManager = new SceneManager(canvas, PERSONAL_CONFIG.memories, audioEngine, {
  onStargateActivate: () => {
    void ensureAudioStarted();
    audioEngine.playChime(0.92);
    stargateUI.classList.add('hidden');
  },
  onStargateAlign: () => {
    audioEngine.playChime(1.26);
  },
  onWormholeLaunch: () => {
    audioEngine.playChime(1.48);
  },
  onGrowthStarIgnite: () => {
    audioEngine.playChime(1.32);
  },
  onExploreReady: () => {
    isExploreReady = true;
    hud.classList.remove('hidden');
    if (new URLSearchParams(window.location.search).get('previewFinale') === '1') {
      PERSONAL_CONFIG.memories.forEach((m) => sceneManager.memoryOrbs.markVisited(m.id));
      orbCountText.textContent = `${PERSONAL_CONFIG.memories.length} / ${PERSONAL_CONFIG.memories.length}`;
      showMerryChristmasBanner(2400);
      window.setTimeout(() => triggerCollectorFinale(), 650);
    } else {
      showMerryChristmasBanner(4800);
    }
  },
  onParcelOpen: (index, name, repeat) => {
    const notes = [1, 1.125, 1.25, 1.375, 1.5];
    audioEngine.playChime(notes[index % notes.length] * (repeat ? 1.06 : 1));
    modalManager.showToast(
      repeat ? `✦ 「${name}」又为你转了一圈 ✦` : `✦ 拆开圣诞礼盒 · 获得「${name}」 ✦`,
      repeat ? 1700 : 2800
    );
  },
  onGiftFormed: () => {
    audioEngine.playChime(1.18);
  },
  onHeartFormed: () => {
    audioEngine.playChime(1.32);
  },
  onCoupleArrived: () => {
    audioEngine.playChime(1.22);
    modalManager.showToast('✦ 星雪落下，树下多了一对牵手看极光的身影 · 点一颗水晶球听他吹口哨召唤小鹿吧 ✦', 5200);
  },
  onBoyWhistle: () => {
    audioEngine.playWhistle();
  },
  onCourierPluck: () => {
    audioEngine.playChime(1.42);
  },
  onCourierDeliver: () => {
    audioEngine.playChime(1.18);
  },
  onFinaleMeteorsStart: () => {
    audioEngine.playChime(1.35);
    modalManager.showToast('✦ 极光流星雨正悄然划落天际，顺着他指的方向看去… ✦', 3200);
  },
  onFinaleMountainIgnite: () => {
    audioEngine.playChime(1.44);
    updateWhisperText('顺着流星坠落的远方 · 轻触山巅点点微光');
    modalManager.showToast('✦ 远处山巅亮起了点点微光 · 轻触那束星光看看吧 ✦', 5200);
  },
  onMountainBeaconHover: handleMountainBeaconHover,
  onMountainBeaconClick: handleMountainBeaconClick,
  onNorthStarClick: handleToggleMorph,
  onGiftBoxClick: handleToggleMorph,
  onMemoryOrbClick: handleMemoryOrbClick,
  onMemoryOrbHover: handleMemoryOrbHover,
});

// Clicking the bottom gilded button triggers the one-take Stargate alignment & transit
stargateEnterBtn.addEventListener('click', () => {
  if (vaultGate.isLocked()) return;
  sceneManager.activateStargateOneTake();
});

// Pure 3D scene has already compiled all shaders -> smoothly lift preloader after 2 rendered frames!
window.requestAnimationFrame(() => {
  window.requestAnimationFrame(() => {
    preloader.classList.add('hidden');
  });
});

// HUD Controls
hudWhisperBar.addEventListener('click', () => {
  if (isTouchMobile) {
    handleToggleMorph();
  }
});

audioToggleBtn.addEventListener('click', () => {
  void ensureAudioStarted().then(() => {
    const muted = audioEngine.toggleMute();
    audioBars.classList.toggle('muted', muted);
    audioLabel.textContent = muted ? '音乐已静音' : audioEngine.getModeLabel();
  });
});

resetViewBtn.addEventListener('click', () => {
  if (!isExploreReady || modalManager.isAnyModalOpen()) return;
  if (sceneManager.resetViewAndCouple()) {
    resetViewBtn.classList.remove('spinning');
    void resetViewBtn.offsetWidth;
    resetViewBtn.classList.add('spinning');
    audioEngine.playChime(1.15);
    modalManager.showToast('✦ 视角与牵手身影已轻柔归位 ✦', 2400);
  }
});

window.addEventListener('keydown', (e) => {
  if (vaultGate.isLocked()) return;
  if (e.code === 'Space' && isExploreReady && !modalManager.isAnyModalOpen()) {
    e.preventDefault();
    handleToggleMorph();
  }
});

window.addEventListener('pagehide', () => {
  audioEngine.dispose();
  sceneManager.dispose();
});
