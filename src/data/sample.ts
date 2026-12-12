export type Status = 'active' | 'pending' | 'error'

export interface Item {
  id: number
  name: string
  owner: string
  status: Status
  updatedAt: string
}

const owners = ['Alex', 'Jordan', 'Sam', 'Riley', 'Casey', 'Morgan']
const statuses: Status[] = ['active', 'pending', 'error']

export const sampleItems: Item[] = Array.from({ length: 48 }, (_, i) => ({
  id: i + 1,
  name: `Item ${String(i + 1).padStart(3, '0')}`,
  owner: owners[i % owners.length],
  status: statuses[(i * 7) % statuses.length],
  updatedAt: new Date(Date.UTC(2026, 11, 1 + (i % 28))).toISOString().slice(0, 10),
}))
