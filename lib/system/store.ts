// Server-only: reads and writes system_items (migration 011) with the service-role
// client. Used by the dashboard (app/system) and by the agents' command line
// (scripts/system/sys.mjs, through /api/system/agent). Never import from client code.
import { createServerClient } from '../supabase'
import { ALLOWED_STATUS, DEFAULT_STATUS, type ItemType } from './agents'

export interface SystemItem {
  id: string
  type: ItemType
  agent: string
  to_agent: string | null
  title: string
  summary: string | null
  body: string | null
  data: Record<string, unknown> | null
  status: string
  priority: string
  parent_id: string | null
  owner_note: string | null
  decided_at: string | null
  created_at: string
  updated_at: string
}

const LIST_COLUMNS =
  'id, type, agent, to_agent, title, summary, data, status, priority, parent_id, owner_note, decided_at, created_at, updated_at'
const ALL_COLUMNS = `${LIST_COLUMNS}, body`

/** Thrown when migration 011 has not been run yet */
export class SystemNotReadyError extends Error {
  constructor() {
    super('The system_items table does not exist yet: run supabase/migrations/011_system.sql in the Supabase SQL editor.')
    this.name = 'SystemNotReadyError'
  }
}

function fail(error: { code?: string; message: string }): never {
  // 42P01: Postgres "undefined table"; PGRST205: PostgREST does not know the table
  if (error.code === '42P01' || error.code === 'PGRST205' || /system_items/.test(error.message) && /not exist|not find/i.test(error.message)) {
    throw new SystemNotReadyError()
  }
  throw new Error(`Supabase: ${error.message}`)
}

/** Rows of this type are the system's own settings, not something an agent wrote */
const SETTING_TYPE = 'setting'

export interface ListFilter {
  types?: ItemType[]
  statuses?: string[]
  agent?: string
  /** Items addressed to this agent (or to the owner) */
  to?: string
  parentId?: string
  /** ISO timestamp: only items created at or after it */
  since?: string
  /** ISO timestamp: only items updated at or after it */
  updatedSince?: string
  limit?: number
  /** Include the Markdown body (lists leave it out by default) */
  withBody?: boolean
}

export async function listItems(filter: ListFilter = {}): Promise<SystemItem[]> {
  const supabase = createServerClient()
  let query = supabase
    .from('system_items')
    .select(filter.withBody ? ALL_COLUMNS : LIST_COLUMNS)
    .order('created_at', { ascending: false })
    .limit(filter.limit ?? 100)

  if (filter.types?.length) query = query.in('type', filter.types)
  // Settings (below) live in the same table and are never part of a list
  else query = query.neq('type', SETTING_TYPE)
  if (filter.statuses?.length) query = query.in('status', filter.statuses)
  if (filter.agent) query = query.eq('agent', filter.agent)
  if (filter.to) query = query.eq('to_agent', filter.to)
  if (filter.parentId) query = query.eq('parent_id', filter.parentId)
  if (filter.since) query = query.gte('created_at', filter.since)
  if (filter.updatedSince) query = query.gte('updated_at', filter.updatedSince)

  const { data, error } = await query
  if (error) fail(error)
  return ((data ?? []) as unknown as SystemItem[]).map((row) => ({ ...row, body: row.body ?? null }))
}

export async function getItem(id: string): Promise<SystemItem | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase.from('system_items').select(ALL_COLUMNS).eq('id', id).maybeSingle()
  if (error) fail(error)
  return (data as unknown as SystemItem | null) ?? null
}

export interface NewItem {
  type: ItemType
  agent: string
  to_agent?: string | null
  title: string
  summary?: string | null
  body?: string | null
  data?: Record<string, unknown> | null
  status?: string
  priority?: string
  parent_id?: string | null
}

export async function createItems(items: NewItem[]): Promise<SystemItem[]> {
  if (items.length === 0) return []
  const supabase = createServerClient()
  const rows = items.map((item) => ({
    type: item.type,
    agent: item.agent,
    to_agent: item.to_agent ?? null,
    title: item.title,
    summary: item.summary ?? null,
    body: item.body ?? null,
    data: item.data ?? null,
    status: item.status ?? DEFAULT_STATUS[item.type],
    priority: item.priority ?? 'normal',
    parent_id: item.parent_id ?? null,
  }))
  const { data, error } = await supabase.from('system_items').insert(rows).select(ALL_COLUMNS)
  if (error) fail(error)
  return (data ?? []) as unknown as SystemItem[]
}

/** Change an item's status. `ownerNote` and the decision time are only set when given. */
export async function setItemStatus(
  id: string,
  status: string,
  opts: { ownerNote?: string | null; decided?: boolean } = {},
): Promise<SystemItem> {
  const current = await getItem(id)
  if (!current) throw new Error(`No item with id ${id}`)
  if (!ALLOWED_STATUS[current.type]?.includes(status)) {
    throw new Error(`A ${current.type} cannot be "${status}" (allowed: ${ALLOWED_STATUS[current.type].join(', ')})`)
  }

  const patch: Record<string, unknown> = { status }
  if (opts.ownerNote !== undefined) patch.owner_note = opts.ownerNote
  if (opts.decided) patch.decided_at = new Date().toISOString()

  const supabase = createServerClient()
  const { data, error } = await supabase.from('system_items').update(patch).eq('id', id).select(ALL_COLUMNS).single()
  if (error) fail(error)
  return data as unknown as SystemItem
}

/** When each agent last wrote something, newest first; agents that never wrote are absent */
export async function lastActivityByAgent(): Promise<Record<string, string>> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('system_items')
    .select('agent, created_at')
    .neq('type', SETTING_TYPE)
    .order('created_at', { ascending: false })
    .limit(1000)
  if (error) fail(error)

  const last: Record<string, string> = {}
  for (const row of (data ?? []) as { agent: string; created_at: string }[]) {
    if (!last[row.agent]) last[row.agent] = row.created_at
  }
  return last
}

export async function countItems(type: ItemType, status: string): Promise<number> {
  const supabase = createServerClient()
  const { count, error } = await supabase
    .from('system_items')
    .select('id', { count: 'exact', head: true })
    .eq('type', type)
    .eq('status', status)
  if (error) fail(error)
  return count ?? 0
}

/** Merge keys into an item's `data` (for example the time its email went out) */
export async function mergeItemData(id: string, patch: Record<string, unknown>): Promise<SystemItem> {
  const current = await getItem(id)
  if (!current) throw new Error(`No item with id ${id}`)
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('system_items')
    .update({ data: { ...(current.data ?? {}), ...patch } })
    .eq('id', id)
    .select(ALL_COLUMNS)
    .single()
  if (error) fail(error)
  return data as unknown as SystemItem
}

// ── Settings ───────────────────────────────────────────────────────────────
// A value the system needs and that belongs neither in the code nor in every
// environment's variables (the owner's address for the meeting email). One row
// per key: type 'setting', title = the key, data = { value }.

export async function getSetting(key: string): Promise<string | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('system_items')
    .select('data')
    .eq('type', SETTING_TYPE)
    .eq('title', key)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) fail(error)
  const value = (data as { data: Record<string, unknown> | null } | null)?.data?.value
  return typeof value === 'string' && value ? value : null
}

export async function setSetting(key: string, value: string): Promise<void> {
  const supabase = createServerClient()
  const { error: deleteError } = await supabase.from('system_items').delete().eq('type', SETTING_TYPE).eq('title', key)
  if (deleteError) fail(deleteError)
  const { error } = await supabase
    .from('system_items')
    .insert({ type: SETTING_TYPE, agent: 'owner', title: key, data: { value }, status: 'active' })
  if (error) fail(error)
}
