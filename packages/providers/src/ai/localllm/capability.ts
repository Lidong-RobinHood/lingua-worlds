// ADR-0095: what this device can tell about running a model (before anything is offered). Browser reads only.
import type { DeviceProfile } from '@lw/core';

interface GpuAdapterLike {
  features?: { has(f: string): boolean };
  limits?: { maxBufferSize?: number; maxStorageBufferBindingSize?: number };
}
interface NavigatorLike {
  gpu?: { requestAdapter(): Promise<GpuAdapterLike | null> };
  deviceMemory?: number;
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  storage?: { estimate?(): Promise<{ quota?: number; usage?: number }> };
}

export function mobileOsOf(n: NavigatorLike): DeviceProfile['mobileOs'] {
  const ua = n.userAgent ?? '';
  // iPadOS reports itself as a Mac with a touch screen
  if (/iPhone|iPad|iPod/.test(ua) || (n.platform === 'MacIntel' && (n.maxTouchPoints ?? 0) > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return undefined;
}

export async function detectDevice(nav: NavigatorLike | undefined = typeof navigator === 'undefined' ? undefined : (navigator as unknown as NavigatorLike)): Promise<DeviceProfile> {
  const profile: DeviceProfile = { webgpu: { available: false, shaderF16: false, maxBufferMb: 0 }, wasm: typeof WebAssembly === 'object' && typeof Worker !== 'undefined' };
  if (!nav) return profile;
  try {
    const a = await nav.gpu?.requestAdapter();
    if (a) {
      const lim = a.limits ?? {};
      profile.webgpu = { available: true, shaderF16: !!a.features?.has('shader-f16'), maxBufferMb: Math.floor(Math.min(lim.maxBufferSize ?? 0, lim.maxStorageBufferBindingSize ?? Infinity) / 1_000_000) };
    }
  } catch {
    /* no adapter */
  }
  if (typeof nav.deviceMemory === 'number') profile.deviceMemoryGb = nav.deviceMemory;
  const os = mobileOsOf(nav);
  if (os) profile.mobileOs = os;
  try {
    const e = await nav.storage?.estimate?.();
    if (e?.quota !== undefined && e.usage !== undefined) profile.freeStorageMb = Math.floor((e.quota - e.usage) / 1_000_000);
  } catch {
    /* unknown */
  }
  return profile;
}
