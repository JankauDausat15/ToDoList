import React from 'react'
import { Activity } from 'lucide-react'
import type { TaskGroupData } from '../../types'

interface WorkloadIndicatorProps {
  groups: TaskGroupData[]
}

export const WorkloadIndicator: React.FC<WorkloadIndicatorProps> = ({ groups }) => {
  const allItems = groups.flatMap((g) => g.items).filter((i) => !i.completed)

  let totalMinutes = 0
  let workloadPoints = 0

  allItems.forEach((item) => {
    totalMinutes += item.estimateMinutes || 45
    if (item.priority === 'urgent') workloadPoints += 3
    else if (item.priority === 'high') workloadPoints += 2
    else workloadPoints += 1
  })

  let label = 'Beban Ideal'
  let colorClass = 'text-sky-400 bg-sky-500/15 border-sky-500/30'

  if (workloadPoints <= 3 && totalMinutes <= 120) {
    label = 'Beban Ringan'
    colorClass = 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30'
  } else if (workloadPoints > 8 || totalMinutes > 300) {
    label = 'Beban Padat'
    colorClass = 'text-rose-400 bg-rose-500/15 border-rose-500/30'
  }

  const hours = (totalMinutes / 60).toFixed(1)

  return (
    <div
      title={`Estimasi total: ${hours} jam (${allItems.length} tugas aktif)`}
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${colorClass}`}
    >
      <Activity size={10} />
      <span>{label}</span>
      <span className="opacity-60 font-mono">({hours}j)</span>
    </div>
  )
}
