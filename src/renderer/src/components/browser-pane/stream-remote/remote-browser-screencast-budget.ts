import type { RemoteBrowserViewportSize } from './remote-browser-stream-tokens'

export const REMOTE_SCREENCAST_MIN_WIDTH = 320
export const REMOTE_SCREENCAST_MIN_HEIGHT = 240
export const REMOTE_SCREENCAST_MAX_WIDTH = 1920
export const REMOTE_SCREENCAST_MAX_HEIGHT = 1200
export const REMOTE_SCREENCAST_DEFAULT_MAX_WIDTH = 1440
export const REMOTE_SCREENCAST_DEFAULT_MAX_HEIGHT = 1200
// Cap non-preset desktop streams to 1x DPR so Retina clients do not request 4x pixel area over remote links.
export const REMOTE_SCREENCAST_MAX_DPR = 1
// Cap remote screencast pacing to ~30fps to halve bandwidth and encode/decode load vs 60fps.
export const REMOTE_SCREENCAST_MIN_FRAME_INTERVAL_MS = 33

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min
  }
  return Math.min(max, Math.max(min, Math.round(value)))
}

export function resolveRemoteScreencastDeviceScaleFactor(
  viewportSize: RemoteBrowserViewportSize | null,
  displayDeviceScaleFactor: number
): number {
  const presetDsf = viewportSize?.device?.deviceScaleFactor
  if (presetDsf !== undefined) {
    return Math.min(4, Math.max(1, Number.isFinite(presetDsf) ? presetDsf : 1))
  }
  const safeDisplayDsf = Number.isFinite(displayDeviceScaleFactor) ? displayDeviceScaleFactor : 1
  return Math.min(REMOTE_SCREENCAST_MAX_DPR, Math.max(1, safeDisplayDsf))
}

export function resolveRemoteScreencastMaxDimensions(
  viewportSize: RemoteBrowserViewportSize | null
): { maxWidth: number; maxHeight: number } {
  if (!viewportSize) {
    return {
      maxWidth: REMOTE_SCREENCAST_DEFAULT_MAX_WIDTH,
      maxHeight: REMOTE_SCREENCAST_DEFAULT_MAX_HEIGHT
    }
  }
  return {
    maxWidth: clampInt(
      viewportSize.width,
      REMOTE_SCREENCAST_MIN_WIDTH,
      REMOTE_SCREENCAST_MAX_WIDTH
    ),
    maxHeight: clampInt(
      viewportSize.height,
      REMOTE_SCREENCAST_MIN_HEIGHT,
      REMOTE_SCREENCAST_MAX_HEIGHT
    )
  }
}
