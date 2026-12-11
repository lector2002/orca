import { GIT_NETWORK_RPC_METHODS } from '../../git/remotes/git-remote-rpc-timeout'

export function isBackgroundRuntimeMethod(method: string): boolean {
  return (
    method === 'hostedReview.forBranch' ||
    method === 'github.prForBranch' ||
    method === 'github.listWorkItems' ||
    method === 'github.countWorkItems' ||
    method === 'git.status' ||
    method === 'git.history' ||
    method === 'git.conflictOperation' ||
    method === 'git.branchCompare' ||
    method === 'git.upstreamStatus' ||
    method === 'worktree.prefetchCreateBase'
  )
}

export function isTimedPRRead(method: string, params: unknown): boolean {
  return (
    method === 'github.prForBranch' &&
    typeof params === 'object' &&
    params !== null &&
    'reason' in params &&
    params.reason === 'swr' &&
    !('userRefresh' in params && params.userRefresh === true)
  )
}

// Slow worktree removal, git network sync, model listing, usage and session-history scans get a
// separate lane so foreground refresh/send slots remain free; background slots belong to status.
export function isLongWaitRuntimeMethod(method: string): boolean {
  return (
    method === 'worktree.rm' ||
    method === 'agentSession.modelCatalog' ||
    method === 'usage.call' ||
    method === 'aiVault.listSessions' ||
    GIT_NETWORK_RPC_METHODS.has(method)
  )
}

// Byte-range reads (media, paged files, downloads) are bulk: a playing video must not hold terminal or workspace slots.
export function isBulkReadRuntimeMethod(method: string): boolean {
  return (
    method === 'files.readChunk' ||
    method === 'files.readDocPreviewChunk' ||
    method === 'files.readTerminalArtifactChunk' ||
    method === 'agentSessionAttachment.readTextChunk' ||
    method === 'agentSession.readVisualImage'
  )
}

// A streamed page's frame acks pace its frames: slow calls must not hold them and starve the stream.
export function isStreamControlRuntimeMethod(method: string): boolean {
  return method === 'browser.screencast.ack'
}

const INTERACTIVE_BROWSER_INPUT_RPC_METHODS = new Set([
  'browser.mouseMove',
  'browser.mouseDown',
  'browser.mouseUp',
  'browser.mouseClick',
  'browser.mouseWheel',
  'browser.keypress',
  'browser.keyboardInsertText',
  'browser.type'
])

// Interactive browser input gets its own lane so slow workspace/page RPCs do not stall clicks or typing.
export function isInteractiveBrowserInputRuntimeMethod(method: string): boolean {
  return INTERACTIVE_BROWSER_INPUT_RPC_METHODS.has(method)
}
