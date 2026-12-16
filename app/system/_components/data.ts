import { SystemNotReadyError } from '@/lib/system/store'

/**
 * Runs a read of system_items. Until migration 011 has been run the table does not
 * exist: the page then shows a notice instead of failing. Any other error is real
 * and is thrown.
 */
export async function trySystem<T>(load: () => Promise<T>): Promise<{ ready: true; value: T } | { ready: false }> {
  try {
    return { ready: true, value: await load() }
  } catch (err) {
    if (err instanceof SystemNotReadyError) return { ready: false }
    throw err
  }
}
