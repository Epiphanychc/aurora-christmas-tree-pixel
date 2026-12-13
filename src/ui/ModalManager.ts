import { PERSONAL_CONFIG, type MemoryItem } from '../config/personal';
import { getPlaceholderPhotoDataUrl } from '../utils/placeholderPhoto';

export class ModalManager {
  private readonly memoryModal = document.getElementById('memory-modal')!;
  private readonly orbOpenBurst = document.getElementById('orb-open-burst')!;
  private readonly polaroidCard = document.getElementById('polaroid-card')!;
  private readonly memoryImg = document.getElementById('memory-img') as HTMLImageElement;
  private readonly memoryIndex = document.getElementById('memory-index')!;
  private readonly memoryDate = document.getElementById('memory-date')!;
  private readonly memoryTitle = document.getElementById('memory-title')!;
  private readonly memoryCaption = document.getElementById('memory-caption')!;
  private readonly memoryCloseBtn = document.getElementById('memory-close-btn')!;

  private readonly envelopeModal = document.getElementById('envelope-modal')!;
  private readonly mountainRevealModal = document.getElementById('mountain-reveal-modal')!;
  private readonly mountainRevealCard = document.getElementById('mountain-reveal-card')!;
  private readonly mountainRevealMessage = document.getElementById('mountain-reveal-message')!;
  private readonly mountainRevealSub = document.getElementById('mountain-reveal-sub')!;
  private readonly mountainRevealCloseBtn = document.getElementById('mountain-reveal-close-btn')!;
  private readonly mountainOpenLetterBtn = document.getElementById('mountain-open-letter-btn')!;
  private readonly envelopeStage = document.getElementById('envelope-stage')!;
  private readonly waxEnvelopeBtn = document.getElementById('wax-envelope-btn')!;
  private readonly envelopeTo = document.getElementById('envelope-to')!;
  private readonly letterPaper = document.getElementById('letter-paper')!;
  private readonly letterHeading = document.getElementById('letter-heading')!;
  private readonly letterDateLine = document.getElementById('letter-date-line')!;
  private readonly letterContent = document.getElementById('letter-content')!;
  private readonly letterFooter = document.querySelector('.letter-footer') as HTMLElement;
  private readonly letterSignature = document.getElementById('letter-signature')!;
  private readonly letterCloseBtn = document.getElementById('letter-close-btn')!;

  private readonly toastEl = document.getElementById('toast')!;
  private toastTimer: number | null = null;
  private typewriterTimer: number | null = null;

  private onMemoryClosedCb: (() => void) | null = null;
  private onLetterClosedCb: (() => void) | null = null;
  private onEnvelopeOpenedCb: (() => void) | null = null;
  private onMountainClosedCb: (() => void) | null = null;
  private onMountainOpenLetterCb: (() => void) | null = null;

  constructor() {
    this.syncFromConfig();

    this.memoryCloseBtn.addEventListener('click', () => this.closeMemoryModal());
    this.memoryModal.addEventListener('click', (e) => {
      if (e.target === this.memoryModal) this.closeMemoryModal();
    });

    this.waxEnvelopeBtn.addEventListener('click', () => this.openLetterFromEnvelope());
    this.letterCloseBtn.addEventListener('click', () => this.closeLetterModal());
    this.envelopeModal.addEventListener('click', (e) => {
      if (e.target === this.envelopeModal && !this.letterPaper.classList.contains('hidden')) {
        this.closeLetterModal();
      }
    });

    this.mountainRevealCloseBtn.addEventListener('click', () => this.closeMountainReveal());
    this.mountainRevealModal.addEventListener('click', (e) => {
      if (e.target === this.mountainRevealModal) this.closeMountainReveal();
    });
    this.mountainOpenLetterBtn.addEventListener('click', () => {
      const openLetter = this.onMountainOpenLetterCb;
      this.onMountainClosedCb = null;
      this.onMountainOpenLetterCb = null;
      this.mountainRevealModal.classList.add('hidden');
      this.mountainRevealModal.setAttribute('aria-hidden', 'true');
      if (openLetter) openLetter();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!this.memoryModal.classList.contains('hidden')) {
          this.closeMemoryModal();
        } else if (!this.mountainRevealModal.classList.contains('hidden')) {
          this.closeMountainReveal();
        } else if (!this.envelopeModal.classList.contains('hidden') && !this.letterPaper.classList.contains('hidden')) {
          this.closeLetterModal();
        }
      }
    });
  }

  public syncFromConfig(): void {
    this.mountainRevealMessage.textContent = PERSONAL_CONFIG.mountainReveal.message;
    this.mountainRevealSub.textContent = PERSONAL_CONFIG.mountainReveal.subtitle;
    this.envelopeTo.textContent = `致 ${PERSONAL_CONFIG.recipientName}`;
    this.letterHeading.textContent = PERSONAL_CONFIG.loveLetter.heading;
    this.letterDateLine.textContent = PERSONAL_CONFIG.loveLetter.dateLine;
    this.letterSignature.textContent = PERSONAL_CONFIG.loveLetter.signature;
  }

  public showToast(message: string, durationMs = 3400): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.remove('hidden');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, durationMs);
  }

  public openMemoryModal(item: MemoryItem, onClose: () => void): void {
    this.onMemoryClosedCb = onClose;

    const paddedId = String(item.id).padStart(2, '0');
    this.memoryIndex.textContent = `NO. ${paddedId} / 09`;
    this.memoryDate.textContent = item.date;
    this.memoryTitle.textContent = item.title;
    this.memoryCaption.textContent = item.caption;

    // Reset adaptive aspect-ratio classes & inline width before loading new photo
    this.polaroidCard.classList.remove('is-landscape', 'is-portrait', 'is-tall');
    this.polaroidCard.style.width = '';

    const applyAdaptiveLayout = () => {
      const nw = this.memoryImg.naturalWidth;
      const nh = this.memoryImg.naturalHeight;
      if (!nw || !nh) return;
      const ratio = nw / nh;
      const vh = window.innerHeight;
      const vw = window.innerWidth;

      this.polaroidCard.classList.remove('is-landscape', 'is-portrait', 'is-tall');

      if (ratio < 0.64 && vw >= 540) {
        // Ultra-tall phone screenshot (e.g. 9:20 video call): side-by-side archival book spread -> 100% uncropped!
        this.polaroidCard.classList.add('is-tall');
        this.polaroidCard.style.width = '';
      } else if (ratio < 1.12) {
        // Standard portrait / square photo (e.g. 3:4, 4:5, 1:1): vertical archival print hugging exact ratio!
        this.polaroidCard.classList.add('is-portrait');
        const maxPhotoH = Math.min(vh * 0.54, 450);
        const idealPhotoW = Math.min(372, Math.max(250, Math.round(maxPhotoH * ratio)));
        const maxCardW = Math.floor(vw * 0.9);
        this.polaroidCard.style.width = `${Math.min(idealPhotoW + 36, maxCardW)}px`;
      } else {
        // Landscape photo (e.g. 3:2, 4:3, 16:9): horizontal archival gallery print hugging exact ratio!
        this.polaroidCard.classList.add('is-landscape');
        const maxPhotoH = Math.min(vh * 0.54, 390);
        const idealPhotoW = Math.min(520, Math.max(320, Math.round(maxPhotoH * ratio)));
        const maxCardW = Math.floor(vw * 0.9);
        this.polaroidCard.style.width = `${Math.min(idealPhotoW + 36, maxCardW)}px`;
      }
    };

    // Try loading user's real photo; gracefully fall back to aesthetic darkroom placeholder
    const fallbackUrl = getPlaceholderPhotoDataUrl(item);
    this.memoryImg.onload = applyAdaptiveLayout;
    this.memoryImg.onerror = () => {
      this.memoryImg.onerror = null;
      this.memoryImg.src = fallbackUrl;
    };
    this.memoryImg.src = item.photo;
    if (this.memoryImg.complete && this.memoryImg.naturalWidth > 0) {
      applyAdaptiveLayout();
    }

    this.memoryModal.classList.remove('hidden');
    this.memoryModal.setAttribute('aria-hidden', 'false');

    // Restart the crystal-orb bloom & 3D Polaroid unfold animation crisply on every open!
    this.orbOpenBurst.classList.remove('active');
    this.polaroidCard.classList.remove('orb-opening');
    void this.polaroidCard.offsetWidth;
    this.orbOpenBurst.classList.add('active');
    this.polaroidCard.classList.add('orb-opening');
  }

  public closeMemoryModal(): void {
    if (this.memoryModal.classList.contains('hidden')) return;
    this.orbOpenBurst.classList.remove('active');
    this.polaroidCard.classList.remove('orb-opening');
    this.memoryModal.classList.add('hidden');
    this.memoryModal.setAttribute('aria-hidden', 'true');
    const cb = this.onMemoryClosedCb;
    this.onMemoryClosedCb = null;
    if (cb) cb();
  }

  public openMountainReveal(onOpenLetter: () => void, onClose: () => void): void {
    this.onMountainOpenLetterCb = onOpenLetter;
    this.onMountainClosedCb = onClose;
    this.mountainRevealModal.classList.remove('hidden');
    this.mountainRevealModal.setAttribute('aria-hidden', 'false');
    this.mountainRevealCard.classList.remove('revealing');
    void this.mountainRevealCard.offsetWidth;
    this.mountainRevealCard.classList.add('revealing');
  }

  public closeMountainReveal(): void {
    if (this.mountainRevealModal.classList.contains('hidden')) return;
    this.mountainRevealModal.classList.add('hidden');
    this.mountainRevealModal.setAttribute('aria-hidden', 'true');
    this.mountainRevealCard.classList.remove('revealing');
    const cb = this.onMountainClosedCb;
    this.onMountainClosedCb = null;
    this.onMountainOpenLetterCb = null;
    if (cb) cb();
  }

  public openFinaleEnvelope(onEnvelopeOpen: () => void, onClose: () => void): void {
    this.onEnvelopeOpenedCb = onEnvelopeOpen;
    this.onLetterClosedCb = onClose;

    this.envelopeStage.classList.remove('hidden');
    this.letterPaper.classList.add('hidden');
    this.envelopeModal.classList.remove('hidden');
    this.envelopeModal.setAttribute('aria-hidden', 'false');
  }

  public reopenLetterDirectly(onClose: () => void): void {
    this.onLetterClosedCb = onClose;
    this.envelopeStage.classList.add('hidden');
    this.letterPaper.classList.remove('hidden');
    this.envelopeModal.classList.remove('hidden');
    this.envelopeModal.setAttribute('aria-hidden', 'false');
    this.renderLetterImmediately();
  }

  private openLetterFromEnvelope(): void {
    if (this.onEnvelopeOpenedCb) {
      this.onEnvelopeOpenedCb();
      this.onEnvelopeOpenedCb = null;
    }
    this.envelopeStage.classList.add('hidden');
    this.letterPaper.classList.remove('hidden');
    this.startTypewriter();
  }

  private startTypewriter(): void {
    if (this.typewriterTimer !== null) {
      window.clearInterval(this.typewriterTimer);
    }
    this.letterContent.innerHTML = '';
    this.letterFooter.classList.remove('visible');

    const paragraphs = PERSONAL_CONFIG.loveLetter.paragraphs;
    let pIdx = 0;
    let charIdx = 0;
    let currentP = document.createElement('p');
    this.letterContent.appendChild(currentP);

    this.typewriterTimer = window.setInterval(() => {
      if (pIdx >= paragraphs.length) {
        if (this.typewriterTimer !== null) {
          window.clearInterval(this.typewriterTimer);
          this.typewriterTimer = null;
        }
        this.letterFooter.classList.add('visible');
        return;
      }

      const text = paragraphs[pIdx];
      charIdx++;
      currentP.textContent = text.slice(0, charIdx);

      if (charIdx >= text.length) {
        pIdx++;
        charIdx = 0;
        if (pIdx < paragraphs.length) {
          currentP = document.createElement('p');
          this.letterContent.appendChild(currentP);
        }
      }
    }, 46);
  }

  private renderLetterImmediately(): void {
    if (this.typewriterTimer !== null) {
      window.clearInterval(this.typewriterTimer);
      this.typewriterTimer = null;
    }
    this.letterContent.innerHTML = '';
    PERSONAL_CONFIG.loveLetter.paragraphs.forEach((line) => {
      const p = document.createElement('p');
      p.textContent = line;
      this.letterContent.appendChild(p);
    });
    this.letterFooter.classList.add('visible');
  }

  public closeLetterModal(): void {
    if (this.typewriterTimer !== null) {
      window.clearInterval(this.typewriterTimer);
      this.typewriterTimer = null;
    }
    this.envelopeModal.classList.add('hidden');
    this.envelopeModal.setAttribute('aria-hidden', 'true');
    const cb = this.onLetterClosedCb;
    this.onLetterClosedCb = null;
    if (cb) cb();
  }

  public isAnyModalOpen(): boolean {
    return (
      !this.memoryModal.classList.contains('hidden') ||
      !this.mountainRevealModal.classList.contains('hidden') ||
      !this.envelopeModal.classList.contains('hidden')
    );
  }
}
