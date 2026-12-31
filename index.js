/**
 * Host half of Anchored follow-ups.
 *
 * Owns durable anchor metadata and a small authenticated HTTP surface on the
 * shared /api channel. Branch histories themselves stay in native DSH sessions.
 */
import { randomUUID } from 'node:crypto'

const STRING_FIELDS = {
  id: 100,
  mainSessionId: 200,
  nodeKey: 600,
  messageId: 600,
  quote: 8000,
  prefix: 300,
  suffix: 300,
  branchSessionId: 200,
  branchTitle: 300,
  question: 8000,
  parentAnchorId: 100,
  sourceSessionId: 200,
}

const CREATE_FIELDS = new Set([
  'mainSessionId', 'nodeKey', 'turn', 'forkSeq', 'messageId', 'messageSeq',
  'quote', 'prefix', 'suffix', 'branchSessionId', 'branchTitle', 'question',
  'parentAnchorId', 'sourceSessionId',
])

function validateString(value, name, allowEmpty = false) {
  if (typeof value !== 'string') throw new TypeError(`${name} must be a string`)
  if (!allowEmpty && value.length === 0) throw new TypeError(`${name} must not be empty`)
  if (value.length > STRING_FIELDS[name]) throw new TypeError(`${name} is too long`)
  return value
}

function validateInteger(value, name, minimum, maximum = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new TypeError(`${name} must be an integer between ${minimum} and ${maximum}`)
  }
  return value
}

/**
 * The storage domain only requires `valueSchema.parse(value)`. A small local
 * validator keeps this bundle dependency-free while preserving the same
 * durable-boundary checks on every read and write.
 */
function validateAnchor(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError('anchor must be an object')
  }
  const allowed = new Set([...CREATE_FIELDS, 'id', 'number', 'createdAt'])
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) throw new TypeError(`unknown anchor field: ${key}`)
  }
  const mainSessionId = validateString(value.mainSessionId, 'mainSessionId')
  const anchor = {
    id: validateString(value.id, 'id'),
    mainSessionId,
    number: validateInteger(value.number, 'number', 1, 100000),
    nodeKey: validateString(value.nodeKey, 'nodeKey'),
    turn: validateInteger(value.turn, 'turn', -1),
    forkSeq: validateInteger(value.forkSeq, 'forkSeq', 0),
    messageId: validateString(value.messageId, 'messageId'),
    messageSeq: validateInteger(value.messageSeq, 'messageSeq', 0),
    quote: validateString(value.quote, 'quote'),
    prefix: validateString(value.prefix, 'prefix', true),
    suffix: validateString(value.suffix, 'suffix', true),
    branchSessionId: validateString(value.branchSessionId, 'branchSessionId'),
    branchTitle: validateString(value.branchTitle, 'branchTitle'),
    question: validateString(value.question, 'question'),
    createdAt: validateInteger(value.createdAt, 'createdAt', 0),
    parentAnchorId: value.parentAnchorId === undefined || value.parentAnchorId === null
      ? null
      : validateString(value.parentAnchorId, 'parentAnchorId'),
    sourceSessionId: value.sourceSessionId === undefined
      ? mainSessionId
      : validateString(value.sourceSessionId, 'sourceSessionId'),
  }
  return anchor
}

function parseCreateInput(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError('request body must be an object')
  }
  for (const key of Object.keys(value)) {
    if (!CREATE_FIELDS.has(key)) throw new TypeError(`unknown anchor input field: ${key}`)
  }
  const mainSessionId = validateString(value.mainSessionId, 'mainSessionId')
  return {
    mainSessionId,
    nodeKey: validateString(value.nodeKey, 'nodeKey'),
    turn: validateInteger(value.turn, 'turn', -1),
    forkSeq: validateInteger(value.forkSeq, 'forkSeq', 0),
    messageId: validateString(value.messageId, 'messageId'),
    messageSeq: validateInteger(value.messageSeq, 'messageSeq', 0),
    quote: validateString(value.quote, 'quote'),
    prefix: validateString(value.prefix, 'prefix', true),
    suffix: validateString(value.suffix, 'suffix', true),
    branchSessionId: validateString(value.branchSessionId, 'branchSessionId'),
    branchTitle: validateString(value.branchTitle, 'branchTitle'),
    question: validateString(value.question, 'question'),
    parentAnchorId: value.parentAnchorId === undefined || value.parentAnchorId === null
      ? null
      : validateString(value.parentAnchorId, 'parentAnchorId'),
    sourceSessionId: value.sourceSessionId === undefined
      ? mainSessionId
      : validateString(value.sourceSessionId, 'sourceSessionId'),
  }
}

const PREPARE_FIELDS = new Set([...CREATE_FIELDS].filter(field => field !== 'branchSessionId' && field !== 'branchTitle'))

function parsePrepareInput(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError('request body must be an object')
  }
  for (const key of Object.keys(value)) {
    if (!PREPARE_FIELDS.has(key)) throw new TypeError(`unknown prepare field: ${key}`)
  }
  const checked = parseCreateInput({ ...value, branchSessionId: 'prepare', branchTitle: 'prepare' })
  const { branchSessionId: _branch, branchTitle: _title, ...prepared } = checked
  return prepared
}

const domainSpec = {
  name: 'anchored_followups',
  version: 1,
  layout: 'per-record',
  tables: {
    anchors: {
      valueSchema: { parse: validateAnchor },
    },
  },
}

export const inject = ['connection', 'storageDomain', 'sessionController']

function json(value, status = 200) {
  return Response.json(value, {
    status,
    headers: { 'cache-control': 'no-store' },
  })
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

async function readJson(request) {
  try {
    return await request.json()
  } catch {
    throw new TypeError('request body must be valid JSON')
  }
}

/**
 * Open the plugin domain and register the three authenticated routes.
 * @param ctx - Host context carrying connection and storageDomain.
 */
export async function apply(ctx) {
  const domain = await ctx.storageDomain.open(domainSpec)
  ctx.effect(() => () => domain.close(), 'anchored-followups: close domain')
  const table = domain.table('anchors')

  const listAnchors = (request) => {
    const sessionId = new URL(request.url).searchParams.get('sessionId')
    if (sessionId === null || sessionId === '') {
      return json({ ok: false, error: 'sessionId is required' }, 400)
    }
    const anchors = [...table.entries()]
      .map(([, anchor]) => anchor)
      .filter(anchor => anchor.mainSessionId === sessionId)
      .sort((left, right) => left.number - right.number)
    return json({ ok: true, anchors })
  }

  const branchOwner = (request) => {
    const sessionId = new URL(request.url).searchParams.get('sessionId')
    if (sessionId === null || sessionId === '') {
      return json({ ok: false, error: 'sessionId is required' }, 400)
    }
    const owner = [...table.entries()]
      .map(([, anchor]) => anchor)
      .find(anchor => anchor.branchSessionId === sessionId)
    return json({
      ok: true,
      owner: owner === undefined
        ? null
        : { mainSessionId: owner.mainSessionId, parentAnchorId: owner.id },
    })
  }

  const nestedBranchIds = () => json({
    ok: true,
    branchSessionIds: [...table.entries()]
      .map(([, anchor]) => anchor)
      .filter(anchor => anchor.parentAnchorId !== null && anchor.parentAnchorId !== undefined)
      .map(anchor => anchor.branchSessionId),
  })

  const prepareAnchor = async (request) => {
    try {
      const input = parsePrepareInput(await readJson(request))
      const siblings = [...table.entries()]
        .map(([, anchor]) => anchor)
        .filter(anchor => anchor.mainSessionId === input.mainSessionId)
      if (siblings.length >= 500) {
        return json({ ok: false, error: 'this conversation has reached the 500-anchor limit' }, 400)
      }
      return json({
        ok: true,
        number: siblings.reduce((highest, item) => Math.max(highest, item.number), 0) + 1,
      })
    } catch (error) {
      return json({ ok: false, error: errorMessage(error) }, 400)
    }
  }

  const createAnchorInner = async (request) => {
    try {
      const input = parseCreateInput(await readJson(request))
      const existing = [...table.entries()].find(([, anchor]) => anchor.branchSessionId === input.branchSessionId)?.[1]
      if (existing !== undefined) return json({ ok: true, anchor: existing })
      if (input.parentAnchorId !== null) {
        const parent = table.get(input.parentAnchorId)
        if (parent === undefined || parent.mainSessionId !== input.mainSessionId) {
          return json({ ok: false, error: 'parent anchor does not exist in this conversation' }, 400)
        }
        if (input.sourceSessionId !== parent.branchSessionId) {
          return json({ ok: false, error: 'a nested anchor must be created inside its parent branch' }, 400)
        }
      } else if (input.sourceSessionId !== input.mainSessionId) {
        return json({ ok: false, error: 'a root anchor must be created inside the main conversation' }, 400)
      }
      const siblings = [...table.entries()].map(([, anchor]) => anchor).filter(anchor => anchor.mainSessionId === input.mainSessionId)
      if (siblings.length >= 500) return json({ ok: false, error: 'this conversation has reached the 500-anchor limit' }, 400)
      const anchor = {
        ...input,
        id: randomUUID(),
        number: siblings.reduce((highest, item) => Math.max(highest, item.number), 0) + 1,
        createdAt: Date.now(),
      }
      const checked = validateAnchor(anchor)
      await table.put(anchor.id, checked)
      return json({ ok: true, anchor: checked })
    } catch (error) {
      return json({ ok: false, error: errorMessage(error) }, 400)
    }
  }

  // Serialize idempotency lookup, number allocation and put. Without this a
  // pair of concurrent creates can both observe the same maximum number.
  let creationTail = Promise.resolve()
  const createAnchor = (request) => {
    const task = creationTail.then(() => createAnchorInner(request))
    creationTail = task.catch(() => {})
    return task
  }

  const removeAnchor = async (request) => {
    try {
      const input = await readJson(request)
      if (typeof input !== 'object' || input === null || typeof input.id !== 'string'
        || input.id.length === 0 || input.id.length > 100) {
        return json({ ok: false, error: 'a valid anchor id is required' }, 400)
      }
      await table.delete(input.id)
      return json({ ok: true })
    } catch (error) {
      return json({ ok: false, error: errorMessage(error) }, 400)
    }
  }

  /**
   * Create a top-level branch as a side conversation through the Host fork
   * API. This preserves the exact completed-turn cut chosen by the Client and
   * records the side origin that Client-side session.fork no longer accepts.
   */
  const forkTopLevelBranch = async (request) => {
    try {
      const input = await readJson(request)
      if (typeof input !== 'object' || input === null || Array.isArray(input)) {
        throw new TypeError('request body must be an object')
      }
      for (const key of Object.keys(input)) {
        if (key !== 'sourceSessionId' && key !== 'atSeq') {
          throw new TypeError(`unknown fork input field: ${key}`)
        }
      }
      const sourceSessionId = validateString(input.sourceSessionId, 'sourceSessionId')
      const atSeq = validateInteger(input.atSeq, 'atSeq', 0)
      const { sessionId } = await ctx.sessionController.forkSession(sourceSessionId, () => ({
        cut: { kind: 'exact', seq: atSeq },
        meta: { origin: 'side', parentSession: sourceSessionId },
      }))
      return json({ ok: true, sessionId })
    } catch (error) {
      return json({ ok: false, error: errorMessage(error) }, 400)
    }
  }

  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/anchored-followups.fork',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: forkTopLevelBranch,
  }), 'anchored-followups: fork route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/anchored-followups.list',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async request => listAnchors(request),
  }), 'anchored-followups: list route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/anchored-followups.owner',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async request => branchOwner(request),
  }), 'anchored-followups: owner route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/anchored-followups.branches',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async () => nestedBranchIds(),
  }), 'anchored-followups: nested branch index route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/anchored-followups.create',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: createAnchor,
  }), 'anchored-followups: create route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/anchored-followups.prepare',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: prepareAnchor,
  }), 'anchored-followups: prepare route')

  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/anchored-followups.delete',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: removeAnchor,
  }), 'anchored-followups: delete route')
}
