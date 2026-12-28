export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  durationMs: number;
}

type ToastListener = (toasts: ToastItem[]) => void;

let toasts: ToastItem[] = [];
const listeners = new Set<ToastListener>();

function emit(): void {
  listeners.forEach(fn => fn([...toasts]));
}

export function subscribeToasts(listener: ToastListener): () => void {
  listeners.add(listener);
  listener([...toasts]);
  return () => listeners.delete(listener);
}

export function dismissToast(id: string): void {
  toasts = toasts.filter(t => t.id !== id);
  emit();
}

export function showToast(
  message: string,
  type: ToastType = 'info',
  durationMs = 3500
): string {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const item: ToastItem = { id, message, type, durationMs };
  toasts = [...toasts.slice(-4), item];
  emit();

  if (durationMs > 0) {
    window.setTimeout(() => dismissToast(id), durationMs);
  }
  return id;
}

export const toast = {
  success: (msg: string, ms?: number) => showToast(msg, 'success', ms),
  info: (msg: string, ms?: number) => showToast(msg, 'info', ms),
  warning: (msg: string, ms?: number) => showToast(msg, 'warning', ms),
  error: (msg: string, ms?: number) => showToast(msg, 'error', ms ?? 5000),
};
