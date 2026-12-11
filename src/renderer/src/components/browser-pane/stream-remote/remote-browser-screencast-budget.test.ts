import { describe, expect, it } from 'vitest'
import {
  resolveRemoteScreencastDeviceScaleFactor,
  resolveRemoteScreencastMaxDimensions
} from './remote-browser-screencast-budget'

describe('remote-browser-screencast-budget', () => {
  it('caps non-preset desktop DPR to 1x while preserving explicit viewport preset DPR', () => {
    expect(resolveRemoteScreencastDeviceScaleFactor({ width: 1280, height: 800 }, 2)).toBe(1)
    expect(resolveRemoteScreencastDeviceScaleFactor(null, 3)).toBe(1)
    expect(
      resolveRemoteScreencastDeviceScaleFactor(
        { width: 390, height: 844, device: { deviceScaleFactor: 3, mobile: true } },
        2
      )
    ).toBe(3)
    expect(
      resolveRemoteScreencastDeviceScaleFactor(
        { width: 390, height: 844, device: { deviceScaleFactor: 6, mobile: true } },
        2
      )
    ).toBe(4)
  })

  it('bounds screencast max dimensions to pane CSS size within safe limits', () => {
    expect(resolveRemoteScreencastMaxDimensions(null)).toEqual({
      maxWidth: 1440,
      maxHeight: 1200
    })
    expect(resolveRemoteScreencastMaxDimensions({ width: 1024, height: 768 })).toEqual({
      maxWidth: 1024,
      maxHeight: 768
    })
    expect(resolveRemoteScreencastMaxDimensions({ width: 3840, height: 2160 })).toEqual({
      maxWidth: 1920,
      maxHeight: 1200
    })
    expect(resolveRemoteScreencastMaxDimensions({ width: 100, height: 100 })).toEqual({
      maxWidth: 320,
      maxHeight: 240
    })
  })
})
