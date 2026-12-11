import { describe, expect, it } from 'vitest'
import { RuntimeRpcCallQueuePool } from './runtime-rpc-call-queue'

function deferred(): { promise: Promise<void>; resolve: () => void } {
  let resolve!: () => void
  const promise = new Promise<void>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

describe('RuntimeRpcCallQueuePool', () => {
  it('keeps foreground RPCs unblocked while attachment uploadAppend calls saturate the selector', async () => {
    const pool = new RuntimeRpcCallQueuePool()
    const gates = Array.from({ length: 9 }, deferred)
    const appends = gates.map((gate) =>
      pool.enqueue('env-1', 'agentSessionAttachment.uploadAppend', () => gate.promise)
    )

    await expect(pool.enqueue('env-1', 'session.tabs.list', async () => 'ok')).resolves.toBe('ok')

    for (const gate of gates) {
      gate.resolve()
    }
    await Promise.all(appends)
  })

  it('keeps foreground RPCs unblocked while slow git network calls saturate their lane', async () => {
    const pool = new RuntimeRpcCallQueuePool()
    const gates = Array.from({ length: 9 }, deferred)
    const pushes = gates.map((gate) => pool.enqueue('env-1', 'git.push', () => gate.promise))

    await expect(pool.enqueue('env-1', 'session.tabs.list', async () => 'ok')).resolves.toBe('ok')

    for (const gate of gates) {
      gate.resolve()
    }
    await Promise.all(pushes)
  })

  it('keeps browser input and screencast ack RPCs unblocked while general selector calls saturate the default lane', async () => {
    const pool = new RuntimeRpcCallQueuePool()
    const gates = Array.from({ length: 9 }, deferred)
    const busyCalls = gates.map((gate) =>
      pool.enqueue('env-1', 'session.tabs.list', () => gate.promise)
    )

    await expect(pool.enqueue('env-1', 'browser.mouseDown', async () => 'click')).resolves.toBe(
      'click'
    )
    await expect(pool.enqueue('env-1', 'browser.keypress', async () => 'key')).resolves.toBe('key')
    await expect(pool.enqueue('env-1', 'browser.screencast.ack', async () => 'ack')).resolves.toBe(
      'ack'
    )

    for (const gate of gates) {
      gate.resolve()
    }
    await Promise.all(busyCalls)
  })
})
