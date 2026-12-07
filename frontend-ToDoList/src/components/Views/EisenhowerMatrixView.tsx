/**
 * ============================================================================
 * TAMPILAN MATRIKS PRIORITAS EISENHOWER & ANALITIK (MATRIX VIEW)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Views/EisenhowerMatrixView.tsx
 * Fungsi Utama:
 * Mengelompokkan seluruh tugas yang belum selesai ke dalam 4 kuadran prioritas:
 * - Q1: Urgent & Penting (Kerjakan sekarang)
 * - Q2: Penting, Belum Urgent (Jadwalkan di kalender)
 * - Q3: Urgent, Rutinitas (Delegasikan / ringankan)
 * - Q4: Rendah / Opsional (Tunda atau hapus)
 * Dilengkapi widget grafik mingguan `MyActivityWidget` di kiri atas.
 * ============================================================================
 */
import React from 'react'
import {
  AlertCircle,
  Calendar,
  Users,
  Archive,
  Check,
  Play,
  TrendingUp,
  Sparkles,
  Layers,
  CircleDashed,
  Clock,
  CheckCircle2,
} from 'lucide-react'
import type { TaskGroupData, TodoItemData, AppTheme } from '../../types'
import { MyActivityWidget } from '../Analytics/MyActivityWidget'
import { TaskCurveChart } from '../Analytics/TaskCurveChart'
import { getTaskStatusSummary } from '../../utils/taskAnalytics'

interface EisenhowerMatrixViewProps {
  groups: TaskGroupData[]
  theme: AppTheme
  onToggleTodo: (groupId: string, todoId: string) => void
  onSelectTask: (task: TodoItemData) => void
  onStartFocus: (task: TodoItemData) => void
  isNewUser?: boolean
}

export const EisenhowerMatrixView: React.FC<EisenhowerMatrixViewProps> = ({
  groups,
  theme,
  onToggleTodo,
  onSelectTask,
  onStartFocus,
}) => {
  const isDark = theme === 'dark'
  const allTasks = groups.flatMap((g) => g.items)
  // Hitung rekap jumlah status tugas secara real-time sesuai papan Kanban / Dashboard
  const taskSummary = getTaskStatusSummary(allTasks)

  // Data 4 kotak rekap status dashboard (warna selaras dengan Diagram Kurva: Merah To Do, Biru In Progress, Hijau Done)
  const recapCards = [
    {
      id: 'total',
      label: 'Total Tasks',
      count: taskSummary.total,
      sublabel: `${taskSummary.averageProgressPct}% rata-rata progres`,
      pct: taskSummary.averageProgressPct,
      icon: Layers,
      barClass: isDark ? 'bg-white' : 'bg-zinc-900',
      iconColorClass: isDark ? 'text-zinc-200' : 'text-zinc-700',
    },
    {
      id: 'todo',
      label: 'To Do',
      count: taskSummary.todo,
      sublabel: 'Menunggu dikerjakan',
      pct: taskSummary.total > 0 ? Math.round((taskSummary.todo / taskSummary.total) * 100) : 0,
      icon: CircleDashed,
      barClass: 'bg-red-500',
      iconColorClass: 'text-red-500',
    },
    {
      id: 'in_progress',
      label: 'In Progress',
      count: taskSummary.inProgress,
      sublabel: 'Sedang dikerjakan',
      pct: taskSummary.total > 0 ? Math.round((taskSummary.inProgress / taskSummary.total) * 100) : 0,
      icon: Clock,
      barClass: 'bg-blue-500',
      iconColorClass: 'text-blue-500',
    },
    {
      id: 'done',
      label: 'Done',
      count: taskSummary.done,
      sublabel: `${taskSummary.total > 0 ? Math.round((taskSummary.done / taskSummary.total) * 100) : 0}% tugas selesai`,
      pct: taskSummary.total > 0 ? Math.round((taskSummary.done / taskSummary.total) * 100) : 0,
      icon: CheckCircle2,
      barClass: 'bg-emerald-500',
      iconColorClass: 'text-emerald-500',
    },
  ]

  const q1Tasks = allTasks.filter(
    (t) =>
      !t.completed &&
      (t.priority === 'urgent' ||
        t.dueDate?.includes('Hari Ini') ||
        t.matrixQuadrant === 'q1_urgent_important')
  )

  const q2Tasks = allTasks.filter(
    (t) =>
      !t.completed &&
      !q1Tasks.includes(t) &&
      (t.priority === 'high' ||
        t.tag === 'Skripsi' ||
        t.matrixQuadrant === 'q2_not_urgent_important')
  )

  const q3Tasks = allTasks.filter(
    (t) =>
      !t.completed &&
      !q1Tasks.includes(t) &&
      !q2Tasks.includes(t) &&
      (t.priority === 'medium' ||
        t.tag === 'Organisasi' ||
        t.matrixQuadrant === 'q3_urgent_not_important')
  )

  const q4Tasks = allTasks.filter(
    (t) =>
      !t.completed &&
      !q1Tasks.includes(t) &&
      !q2Tasks.includes(t) &&
      !q3Tasks.includes(t)
  )

  const quadrants = [
    {
      id: 'q1',
      title: 'Urgent & Penting',
      subtitle: 'Kerjakan sekarang',
      tasks: q1Tasks,
      badgeColor: 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-bold',
      icon: AlertCircle,
      accentBorder: 'border-l-[3.5px] border-l-zinc-950 dark:border-l-zinc-100',
    },
    {
      id: 'q2',
      title: 'Penting, Belum Urgent',
      subtitle: 'Jadwalkan di kalender',
      tasks: q2Tasks,
      badgeColor: 'bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 font-bold',
      icon: Calendar,
      accentBorder: 'border-l-[3.5px] border-l-zinc-600 dark:border-l-zinc-400',
    },
    {
      id: 'q3',
      title: 'Urgent, Rutinitas',
      subtitle: 'Delegasikan / ringankan',
      tasks: q3Tasks,
      badgeColor: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300 font-bold',
      icon: Users,
      accentBorder: 'border-l-[3.5px] border-l-zinc-400 dark:border-l-zinc-500',
    },
    {
      id: 'q4',
      title: 'Rendah / Opsional',
      subtitle: 'Tunda atau hapus',
      tasks: q4Tasks,
      badgeColor: 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800/40 dark:text-zinc-400 font-bold',
      icon: Archive,
      accentBorder: 'border-l-[3.5px] border-l-zinc-300 dark:border-l-zinc-600',
    },
  ]

  const findGroupIdForTask = (taskId: string): string => {
    for (const g of groups) {
      if (g.items.some((i) => i.id === taskId)) return g.id
    }
    return groups[0]?.id || 'minggu-ini'
  }

  return (
    <div
      className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-8 select-none transition-colors ${
        isDark ? 'bg-[#151518] text-white' : 'bg-white text-gray-900'
      }`}
    >
      <div className="max-w-6xl mx-auto flex flex-col space-y-5 sm:space-y-6">
        {/* KATA KUNCI: REKAP STATUS TUGAS DASHBOARD - 4 kotak ringkasan jumlah tugas sesuai papan Kanban user */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {recapCards.map((card) => {
            const CardIcon = card.icon
            return (
              <div
                key={card.id}
                className={`rounded-2xl p-4 border transition-all flex flex-col justify-between ${
                  isDark
                    ? 'bg-[#18181B] border-white/10 shadow-sm'
                    : 'bg-white border-zinc-200/80 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    {card.label}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      isDark ? 'bg-white/5' : 'bg-zinc-100'
                    } ${card.iconColorClass}`}
                  >
                    <CardIcon size={14} />
                  </div>
                </div>

                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className={`text-2xl font-bold tabular-nums tracking-tight ${
                    isDark ? 'text-white' : 'text-zinc-900'
                  }`}>
                    {card.count}
                  </span>
                  <span className="text-[11px] text-zinc-400 font-medium">
                    tugas
                  </span>
                </div>

                <div className="mt-2.5">
                  <div className="w-full h-1.5 bg-zinc-200 dark:bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${card.barClass}`}
                      style={{ width: `${Math.min(100, card.pct)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1.5 truncate">
                    {card.sublabel}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* KATA KUNCI: DIAGRAM KURVA AKTIVITAS - Grafik kurva Mingguan, Bulanan, & Tahunan dari tugas user */}
        <TaskCurveChart tasks={allTasks} theme={theme} />

        {/* Baris Tengah: MyActivityWidget Bar Chart + Ringkasan Kuadran Eisenhower */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Activity Bar Chart Card (MyActivityWidget) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <MyActivityWidget theme={theme} tasks={allTasks} />
          </div>

          {/* Right: Matrix Productivity Summary Card */}
          <div
            className={`lg:col-span-7 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border transition-all h-full flex flex-col justify-between ${
              isDark
                ? 'bg-[#18181B] border-white/10 shadow-sm'
                : 'bg-white border-gray-100 shadow-sm'
            }`}
          >
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-100 dark:border-white/5">
                <div>
                  <h3 className={`text-[15px] sm:text-[17px] font-bold tracking-tight flex items-center gap-2 ${
                    isDark ? 'text-white' : 'text-zinc-900'
                  }`}>
                    <TrendingUp size={16} className={isDark ? 'text-white' : 'text-zinc-900'} />
                    <span>Prioritas & Beban Kerja (Eisenhower Matrix)</span>
                  </h3>
                  <p className="text-[11px] sm:text-[12px] font-normal text-zinc-400 mt-0.5">
                    Distribusi tugas berdasarkan urgensi dan dampak terhadap produktivitas
                  </p>
                </div>
                <span className={`self-start sm:self-auto shrink-0 text-[11px] font-semibold tabular-nums px-3 py-1 rounded-full ${
                  isDark ? 'bg-zinc-800 text-zinc-200 border border-zinc-700' : 'bg-zinc-100 text-zinc-800'
                }`}>
                  {taskSummary.total === 0
                    ? 'Belum Ada Tugas: 0%'
                    : `${taskSummary.averageProgressPct}% Rata-rata Progres`}
                </span>
              </div>

              {/* 4 Quadrant Quick Stat Bars with Strict Monochrome Hierarchy */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 mt-4 sm:mt-5">
                <div className={`p-3.5 rounded-2xl border ${
                  isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-zinc-50 border-zinc-100'
                }`}>
                  <div className="flex items-center justify-between text-[12px] font-semibold mb-1">
                    <span className={`font-bold ${isDark ? 'text-white' : 'text-zinc-950'}`}>Q1 Urgent & Penting</span>
                    <span className={`font-bold tabular-nums ${isDark ? 'text-white' : 'text-zinc-900'}`}>{q1Tasks.length} tugas</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-200 dark:bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-zinc-950 dark:bg-zinc-100 rounded-full" style={{ width: `${Math.min(100, q1Tasks.length * 25)}%` }} />
                  </div>
                </div>

                <div className={`p-3.5 rounded-2xl border ${
                  isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-zinc-50 border-zinc-100'
                }`}>
                  <div className="flex items-center justify-between text-[12px] font-semibold mb-1">
                    <span className={`font-semibold ${isDark ? 'text-zinc-200' : 'text-zinc-700'}`}>Q2 Penting, Belum Urgent</span>
                    <span className={`font-bold tabular-nums ${isDark ? 'text-white' : 'text-zinc-900'}`}>{q2Tasks.length} tugas</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-200 dark:bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-zinc-600 dark:bg-zinc-400 rounded-full" style={{ width: `${Math.min(100, q2Tasks.length * 20)}%` }} />
                  </div>
                </div>

                <div className={`p-3.5 rounded-2xl border ${
                  isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-zinc-50 border-zinc-100'
                }`}>
                  <div className="flex items-center justify-between text-[12px] font-semibold mb-1">
                    <span className={`font-normal ${isDark ? 'text-zinc-300' : 'text-zinc-600'}`}>Q3 Urgent, Rutinitas</span>
                    <span className={`font-bold tabular-nums ${isDark ? 'text-white' : 'text-zinc-900'}`}>{q3Tasks.length} tugas</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-200 dark:bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-zinc-400 dark:bg-zinc-600 rounded-full" style={{ width: `${Math.min(100, q3Tasks.length * 25)}%` }} />
                  </div>
                </div>

                <div className={`p-3.5 rounded-2xl border ${
                  isDark ? 'bg-zinc-900/60 border-zinc-800' : 'bg-zinc-50 border-zinc-100'
                }`}>
                  <div className="flex items-center justify-between text-[12px] font-semibold mb-1">
                    <span className={`font-normal ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Q4 Rendah / Opsional</span>
                    <span className={`font-bold tabular-nums ${isDark ? 'text-white' : 'text-zinc-900'}`}>{q4Tasks.length} tugas</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-200 dark:bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-zinc-300 dark:bg-zinc-700 rounded-full" style={{ width: `${Math.min(100, q4Tasks.length * 30)}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] sm:text-[12px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Sparkles size={13} className="text-zinc-400 shrink-0" /> Selesai {taskSummary.done} dari {taskSummary.total} tugas
              </span>
              <span className={`font-medium tabular-nums ${isDark ? 'text-zinc-200' : 'text-zinc-600'}`}>
                Total {allTasks.length} tugas ({taskSummary.todo} To Do • {taskSummary.inProgress} In Progress)
              </span>
            </div>
          </div>
        </div>

        {/* Clean 2x2 Matrix Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 flex-1">
          {quadrants.map((q) => {
            const Icon = q.icon

            return (
              <div
                key={q.id}
                className={`rounded-2xl p-4 sm:p-5 border flex flex-col min-h-[200px] sm:min-h-[260px] shadow-[0_2px_8px_rgba(0,0,0,0.03)] ${
                  isDark
                    ? 'bg-[#18181B] border-white/[0.08]'
                    : 'bg-white border-zinc-200/80'
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-zinc-100 dark:border-white/5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-white/10 flex items-center justify-center text-zinc-600 dark:text-zinc-300">
                      <Icon size={14} />
                    </div>
                    <div>
                      <h3 className={`text-[14px] font-semibold leading-snug ${
                        isDark ? 'text-white' : 'text-zinc-900'
                      }`}>
                        {q.title}
                      </h3>
                      <p className={`text-[12px] font-normal ${
                        isDark ? 'text-zinc-400' : 'text-zinc-500'
                      }`}>
                        {q.subtitle}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[11px] font-semibold tabular-nums px-2.5 py-0.5 rounded-full ${q.badgeColor}`}
                  >
                    {q.tasks.length}
                  </span>
                </div>

                {/* Task list */}
                <div className="space-y-2.5 overflow-y-auto custom-scrollbar flex-1 pr-1">
                  {q.tasks.length === 0 ? (
                    <div className={`py-10 text-center text-[12px] border border-dashed rounded-xl ${
                      isDark ? 'border-zinc-800 text-zinc-500' : 'border-zinc-200 text-zinc-400'
                    }`}>
                      Tidak ada tugas di kuadran ini
                    </div>
                  ) : (
                    q.tasks.map((task) => (
                      <div
                        key={task.id}
                        onClick={() => onSelectTask(task)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer group hover:scale-[1.005] flex items-center justify-between gap-3 shadow-[0_1px_4px_rgba(0,0,0,0.02)] ${
                          isDark
                            ? 'bg-[#202024] hover:bg-[#27272D] border-white/[0.08] hover:border-white/20'
                            : 'bg-zinc-50/70 hover:bg-zinc-100/70 border-zinc-200/70 hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {/* KATA KUNCI: BUTTON CHECKLIST MATRIX - Centang tugas selesai langsung di kuadran Eisenhower Matrix */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              const groupId = findGroupIdForTask(task.id)
                              onToggleTodo(groupId, task.id)
                            }}
                            className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-all ${
                              task.completed
                                ? isDark
                                  ? 'bg-white border-white text-zinc-900'
                                  : 'bg-zinc-900 border-zinc-900 text-white'
                                : isDark
                                ? 'border-zinc-600 hover:border-zinc-400'
                                : 'border-zinc-300 hover:border-zinc-500'
                            }`}
                          >
                            {task.completed && (
                              <Check size={11} strokeWidth={3} className={isDark ? 'text-zinc-900' : 'text-white'} />
                            )}
                          </button>

                          <div className="flex flex-col min-w-0">
                            <span
                              className={`text-[13px] font-semibold leading-snug truncate ${
                                task.completed
                                  ? 'line-through text-zinc-400'
                                  : isDark
                                  ? 'text-zinc-100 group-hover:text-white'
                                  : 'text-zinc-900'
                              }`}
                            >
                              {task.text}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                              {task.dueDate && (
                                <span className="text-[11px] text-zinc-400 font-normal tabular-nums">
                                  {task.dueDate}
                                </span>
                              )}
                              {task.tag && (
                                <span className="text-[11px] text-zinc-400 font-normal">
                                  • {task.tag}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* KATA KUNCI: BUTTON FOKUS MATRIX - Ikon Play di kuadran untuk mulai Focus Timer 25 menit */}
                        <button
                          type="button"
                          title="Fokus"
                          onClick={(e) => {
                            e.stopPropagation()
                            onStartFocus(task)
                          }}
                          className="w-6 h-6 rounded-md hover:bg-zinc-200/80 dark:hover:bg-white/10 text-zinc-400 hover:text-zinc-700 dark:hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                        >
                          <Play size={10} className="fill-current" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
