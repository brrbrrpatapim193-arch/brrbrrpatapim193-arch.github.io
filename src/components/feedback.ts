import { $optional, setHidden, setText } from '../utilities/dom';

export interface ProgressOptions {
  label: string;
  note?: string;
  indeterminate?: boolean;
  value?: number;
}

/** Shared error, status and progress controller for converter workspaces. */
export class Feedback {
  readonly root: HTMLElement;
  private errorBox: HTMLElement | null;
  private errorTitle: HTMLElement | null;
  private errorMessage: HTMLElement | null;
  private progressBox: HTMLElement | null;
  private progressLabel: HTMLElement | null;
  private progressPercent: HTMLElement | null;
  private progressTrack: HTMLElement | null;
  private progressBar: HTMLElement | null;
  private progressNote: HTMLElement | null;
  private statusBox: HTMLElement | null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.errorBox = $optional('[data-error]', root);
    this.errorTitle = $optional('[data-error-title]', root);
    this.errorMessage = $optional('[data-error-message]', root);
    this.progressBox = $optional('[data-progress]', root);
    this.progressLabel = $optional('[data-progress-label]', root);
    this.progressPercent = $optional('[data-progress-percent]', root);
    this.progressTrack = $optional('[data-progress-track]', root);
    this.progressBar = $optional('[data-progress-bar]', root);
    this.progressNote = $optional('[data-progress-note]', root);
    this.statusBox = $optional('[data-status]', root);
  }

  clearError(): void {
    if (!this.errorBox) return;
    setHidden(this.errorBox, true);
    setText(this.errorMessage, '');
  }

  showError(title: string, message: string): void {
    this.hideProgress();
    if (!this.errorBox) return;
    setText(this.errorTitle, title);
    setText(this.errorMessage, message);
    setHidden(this.errorBox, false);
  }

  clearStatus(): void {
    if (!this.statusBox) return;
    setHidden(this.statusBox, true);
    setText(this.statusBox, '');
  }

  showStatus(message: string, tone: 'info' | 'success' = 'info'): void {
    if (!this.statusBox) return;
    this.statusBox.classList.remove('notice-info', 'notice-success');
    this.statusBox.classList.add(tone === 'success' ? 'notice-success' : 'notice-info');
    setText(this.statusBox, message);
    setHidden(this.statusBox, false);
  }

  startProgress(options: ProgressOptions): void {
    this.clearError();
    this.clearStatus();
    if (!this.progressBox) return;
    setHidden(this.progressBox, false);
    this.progressBox.classList.toggle('is-indeterminate', Boolean(options.indeterminate));
    setText(this.progressLabel, options.label);
    setText(this.progressNote, options.note || 'Keep this tab open while the conversion runs.');
    if (options.indeterminate) {
      if (this.progressPercent) setText(this.progressPercent, '');
      if (this.progressBar) this.progressBar.style.width = '35%';
      if (this.progressTrack) {
        this.progressTrack.removeAttribute('aria-valuenow');
        this.progressTrack.setAttribute('aria-valuetext', options.label);
        this.progressTrack.setAttribute('aria-busy', 'true');
      }
    } else {
      this.updateProgress(options.value ?? 0, options.label);
    }
  }

  updateProgress(value: number, label?: string, note?: string): void {
    if (!this.progressBox) return;
    const percent = Math.min(100, Math.max(0, Math.round(value)));
    this.progressBox.classList.remove('is-indeterminate');
    if (this.progressBar) this.progressBar.style.width = `${percent}%`;
    if (this.progressPercent) setText(this.progressPercent, `${percent}%`);
    if (this.progressTrack) {
      this.progressTrack.setAttribute('aria-valuenow', String(percent));
      this.progressTrack.setAttribute('aria-valuetext', `${label || 'Conversion progress'}: ${percent}%`);
      this.progressTrack.removeAttribute('aria-busy');
    }
    if (label) setText(this.progressLabel, label);
    if (note) setText(this.progressNote, note);
  }

  hideProgress(): void {
    if (!this.progressBox) return;
    setHidden(this.progressBox, true);
    this.progressBox.classList.remove('is-indeterminate');
  }
}

/** Update the shared screen-reader live region with a short announcement. */
export function announce(message: string): void {
  const region = document.getElementById('sr-announcer');
  if (!region) return;
  region.textContent = '';
  window.setTimeout(() => {
    region.textContent = message;
  }, 40);
}

/** Move keyboard focus to a result heading without causing an abrupt jump. */
export function focusResultHeading(heading: HTMLElement | null): void {
  if (!heading) return;
  heading.focus({ preventScroll: false });
}
