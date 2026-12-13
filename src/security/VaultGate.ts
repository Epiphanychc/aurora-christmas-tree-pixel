import { PERSONAL_CONFIG } from '../config/personal';

interface DecryptedVaultPayload {
  recipientName: string;
  senderName: string;
  mountainReveal: {
    message: string;
    subtitle: string;
  };
  memories: Array<{
    id: number;
    title: string;
    date: string;
    caption: string;
  }>;
  loveLetter: {
    heading: string;
    dateLine: string;
    paragraphs: string[];
    signature: string;
  };
  photos: Record<string, string>;
}

const SESSION_PASS_KEY = 'aurora_vault_pass_v1';

async function decryptVaultBuffer(buf: ArrayBuffer, passphrase: string): Promise<DecryptedVaultPayload> {
  const bytes = new Uint8Array(buf);
  if (bytes.byteLength < 44) {
    throw new Error('Invalid vault');
  }
  const salt = bytes.slice(0, 16);
  const iv = bytes.slice(16, 28);
  const ciphertext = bytes.slice(28);

  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const aesKey = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 120000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const plainBuf = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    ciphertext
  );

  const jsonStr = new TextDecoder().decode(plainBuf);
  return JSON.parse(jsonStr) as DecryptedVaultPayload;
}

function base64ToBlobUrl(b64: string, mime = 'image/jpeg'): string {
  const bin = window.atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    arr[i] = bin.charCodeAt(i);
  }
  const blob = new Blob([arr], { type: mime });
  return URL.createObjectURL(blob);
}

function applyVaultPayload(data: DecryptedVaultPayload): void {
  PERSONAL_CONFIG.recipientName = data.recipientName;
  PERSONAL_CONFIG.senderName = data.senderName;
  PERSONAL_CONFIG.mountainReveal.message = data.mountainReveal.message;
  PERSONAL_CONFIG.mountainReveal.subtitle = data.mountainReveal.subtitle;
  PERSONAL_CONFIG.loveLetter.heading = data.loveLetter.heading;
  PERSONAL_CONFIG.loveLetter.dateLine = data.loveLetter.dateLine;
  PERSONAL_CONFIG.loveLetter.paragraphs = [...data.loveLetter.paragraphs];
  PERSONAL_CONFIG.loveLetter.signature = data.loveLetter.signature;

  for (const m of data.memories) {
    const target = PERSONAL_CONFIG.memories.find((item) => item.id === m.id);
    if (target) {
      target.title = m.title;
      target.date = m.date;
      target.caption = m.caption;
      const b64 = data.photos[String(m.id)];
      if (b64) {
        target.photo = base64ToBlobUrl(b64);
      }
    }
  }
}

export class VaultGate {
  private readonly gateEl = document.getElementById('vault-gate')!;
  private readonly formEl = document.getElementById('vault-form') as HTMLFormElement;
  private readonly inputEl = document.getElementById('vault-input') as HTMLInputElement;
  private readonly submitBtn = document.getElementById('vault-submit-btn') as HTMLButtonElement;
  private readonly errorEl = document.getElementById('vault-error')!;

  private cachedVaultBuf: ArrayBuffer | null = null;
  private unlocked = false;

  constructor(private readonly onUnlocked: () => void) {
    this.formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      void this.tryUnlock(this.inputEl.value.trim());
    });

    // If unlocked earlier in the same browser tab session, auto-unlock silently
    const saved = window.sessionStorage.getItem(SESSION_PASS_KEY);
    if (saved) {
      void this.tryUnlock(saved, true);
    } else {
      window.setTimeout(() => this.inputEl.focus(), 250);
    }
  }

  public isLocked(): boolean {
    return !this.unlocked;
  }

  private async loadVaultBuffer(): Promise<ArrayBuffer> {
    if (this.cachedVaultBuf) return this.cachedVaultBuf;
    const resp = await fetch('./vault.enc');
    if (!resp.ok) throw new Error('Failed to load encrypted vault');
    this.cachedVaultBuf = await resp.arrayBuffer();
    return this.cachedVaultBuf;
  }

  private async tryUnlock(passphrase: string, silent = false): Promise<void> {
    if (!passphrase || this.unlocked) return;

    this.submitBtn.disabled = true;
    this.errorEl.textContent = silent ? '' : '正在解锁星光记忆…';
    this.errorEl.classList.remove('is-error');

    try {
      const buf = await this.loadVaultBuffer();
      const payload = await decryptVaultBuffer(buf, passphrase);
      applyVaultPayload(payload);
      this.unlocked = true;
      window.sessionStorage.setItem(SESSION_PASS_KEY, passphrase);

      this.gateEl.classList.add('unlocked');
      this.gateEl.setAttribute('aria-hidden', 'true');
      this.onUnlocked();
    } catch {
      this.submitBtn.disabled = false;
      if (!silent) {
        this.errorEl.textContent = '暗号不对哦，再想想我们的专属暗号 ✦';
        this.errorEl.classList.add('is-error');
        this.inputEl.classList.remove('shake');
        void this.inputEl.offsetWidth;
        this.inputEl.classList.add('shake');
        this.inputEl.select();
      } else {
        window.sessionStorage.removeItem(SESSION_PASS_KEY);
      }
    }
  }
}
