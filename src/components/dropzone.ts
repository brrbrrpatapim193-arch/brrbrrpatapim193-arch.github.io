export interface DropzoneController {
  setDisabled(disabled: boolean): void;
  reset(): void;
}

/**
 * Bind drag-and-drop and file-picker behaviour to a labelled drop zone.
 * The input stays keyboard-focusable; focus styling is shown on the zone.
 */
export function bindDropzone(
  zone: HTMLElement,
  input: HTMLInputElement,
  onFile: (file: File) => void,
  options: { disabled?: boolean } = {},
): DropzoneController {
  let disabled = Boolean(options.disabled);
  let dragDepth = 0;

  const setDisabled = (next: boolean) => {
    disabled = next;
    input.disabled = next;
    zone.classList.toggle('is-disabled', next);
    zone.setAttribute('aria-disabled', String(next));
    if (next) zone.classList.remove('is-dragover');
  };

  const acceptFiles = (files: FileList | null) => {
    if (disabled || !files || files.length === 0) return;
    const file = files[0];
    if (file) onFile(file);
  };

  input.addEventListener('change', () => {
    if (disabled) return;
    const file = input.files?.[0];
    if (file) onFile(file);
    // Clear the input so choosing the same file again still fires "change".
    input.value = '';
  });

  zone.addEventListener('dragenter', (event) => {
    event.preventDefault();
    if (disabled) return;
    dragDepth += 1;
    zone.classList.add('is-dragover');
  });

  zone.addEventListener('dragover', (event) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
  });

  zone.addEventListener('dragleave', (event) => {
    event.preventDefault();
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) zone.classList.remove('is-dragover');
  });

  zone.addEventListener('drop', (event) => {
    event.preventDefault();
    dragDepth = 0;
    zone.classList.remove('is-dragover');
    acceptFiles(event.dataTransfer?.files ?? null);
  });

  setDisabled(disabled);

  return {
    setDisabled,
    reset() {
      input.value = '';
    },
  };
}
