import type { ActivityPort } from '../domain/ports'

export async function track<T>(activity: ActivityPort, work: () => Promise<T>): Promise<T> {
  activity.begin()
  try {
    return await work()
  } finally {
    activity.end()
  }
}
