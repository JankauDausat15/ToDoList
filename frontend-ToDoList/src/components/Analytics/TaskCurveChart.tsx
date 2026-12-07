/**
 * ============================================================================
 * DIAGRAM KURVA PRODUKTIVITAS (MINGGUAN, BULANAN, & TAHUNAN)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Analytics/TaskCurveChart.tsx
 * Fungsi Utama:
 * Menampilkan grafik kurva mulus (Smooth SVG Curve Chart) yang datanya
 * diambil langsung dari tugas-tugas yang dibuat pengguna di Dashboard/Kanban.
 * Menampilkan garis kurva berbeda warna sesuai status tugas:
 * - Merah : To Do (belum dikerjakan)
 * - Biru  : In Progress (sedang dikerjakan)
 * - Hijau : Done (selesai)
 * - Abu   : Total Tugas (garis referensi putus-putus)
 * ============================================================================
 */
import React, { useState } from 'react'
import { TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react'
import type { AppTheme, TodoItemData } from '../../types'
import {
  buildTaskCurveSeries,
  buildSmoothCurvePath,
  buildSmoothAreaPath,
  type AnalyticsPeriod,
} from '../../utils/taskAnalytics'

interface TaskCurveChartProps {
  tasks: TodoItemData[]
  theme?: AppTheme
  compact?: boolean
  syncedDate?: Date
}

type SeriesKey = 'todo' | 'inProgress' | 'done' | 'total'

const PERIOD_OPTIONS: { id: AnalyticsPeriod; label: string }[] = [
  { id: 'weekly', label: 'Mingguan' },
  { id: 'monthly', label: 'Bulanan' },
  { id: 'yearly', label: 'Tahunan' },
]

export const TaskCurveChart: React.FC<TaskCurveChartProps> = ({
  tasks,
  theme = 'light',
  compact = false,
  syncedDate,
}) => {
  const isDark = theme === 'dark'
  // State mode rentang kurva: 'weekly' | 'monthly' | 'yearly'
  const [period, setPeriod] = useState<AnalyticsPeriod>('weekly')
  // Tahun aktif untuk mode Bulanan (tersinkronisasi otomatis ke tahun kalender bila tersedia)
  const [manualYear, setManualYear] = useState<number>(() => new Date().getFullYear())
  const selectedYear = syncedDate ? syncedDate.getFullYear() : manualYear
  // Indeks titik kurva yang sedang di-hover untuk tooltip detail
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  // State visibilitas tiap garis kurva (bisa diklik pada legenda untuk filter)
  const [visibleSeries, setVisibleSeries] = useState<Record<SeriesKey, boolean>>({
    todo: true,
    inProgress: true,
    done: true,
    total: true,
  })

  const toggleSeries = (key: SeriesKey) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      // Pastikan minimal 1 garis tetap aktif agar grafik tidak kosong
      if (!next.todo && !next.inProgress && !next.done && !next.total) {
        return prev
      }
      return next
    })
  }

  const series = buildTaskCurveSeries(tasks, period, selectedYear, syncedDate)

  // KATA KUNCI: KONFIGURASI WARNA KURVA STATUS - Merah (To Do), Biru (In Progress), Hijau (Done), & Total
  const colors = {
    todo: isDark ? '#F87171' : '#EF4444', // Merah
    inProgress: isDark ? '#60A5FA' : '#3B82F6', // Biru
    done: isDark ? '#34D399' : '#10B981', // Hijau
    total: isDark ? '#A1A1AA' : '#52525B', // Monokrom referensi total
  }

  // Hitung batas maksimal sumbu Y sebagai bilangan genap agar skala grid selalu bulat (0, 1, 2 atau 0, 2, 4)
  const rawMax = Math.max(
    1,
    ...series.flatMap((item) => {
      const vals: number[] = []
      if (visibleSeries.todo) vals.push(item.todo)
      if (visibleSeries.inProgress) vals.push(item.inProgress)
      if (visibleSeries.done) vals.push(item.done)
      if (visibleSeries.total) vals.push(item.total)
      return vals
    })
  )
  const maxVal = Math.max(2, Math.ceil(rawMax / 2) * 2)
  const midVal = maxVal / 2

  // Geometri SVG responsif (koordinat tetap 760 x 225)
  const SVG_W = 760
  const SVG_H = 225
  const PAD_LEFT = 36
  const PAD_RIGHT = 24
  const PAD_TOP = 26
  const PAD_BOTTOM = 34
  const PLOT_W = SVG_W - PAD_LEFT - PAD_RIGHT
  const PLOT_H = SVG_H - PAD_TOP - PAD_BOTTOM
  const BASELINE_Y = PAD_TOP + PLOT_H

  const stepX = series.length > 1 ? PLOT_W / (series.length - 1) : 0
  const getX = (idx: number) =>
    series.length === 1 ? PAD_LEFT + PLOT_W / 2 : PAD_LEFT + idx * stepX

  const getBaseY = (value: number) => BASELINE_Y - (value / maxVal) * PLOT_H

  // Penyesuaian posisi Y tipis (-3.5px / 0 / +3.5px) hanya ketika beberapa status punya nilai > 0 yang sama persis,
  // supaya garis Merah, Biru, dan Hijau tetap terlihat jelas berdampingan dan tidak saling menimpa.
  const statusKeys: ('todo' | 'inProgress' | 'done')[] = ['todo', 'inProgress', 'done']
  const getStatusPointY = (idx: number, key: 'todo' | 'inProgress' | 'done') => {
    const item = series[idx]
    const val = item[key]
    const baseY = getBaseY(val)
    if (val <= 0) return baseY

    const collided = statusKeys.filter((k) => visibleSeries[k] && item[k] === val)
    if (collided.length <= 1) return baseY

    const posIndex = collided.indexOf(key)
    const offset = (posIndex - (collided.length - 1) / 2) * 5
    return Math.max(PAD_TOP + 2, Math.min(BASELINE_Y - 2, baseY + offset))
  }

  // Titik koordinat masing-masing kurva
  const totalPoints = series.map((item, idx) => ({ x: getX(idx), y: getBaseY(item.total) }))
  const todoPoints = series.map((_, idx) => ({ x: getX(idx), y: getStatusPointY(idx, 'todo') }))
  const inProgressPoints = series.map((_, idx) => ({
    x: getX(idx),
    y: getStatusPointY(idx, 'inProgress'),
  }))
  const donePoints = series.map((_, idx) => ({ x: getX(idx), y: getStatusPointY(idx, 'done') }))

  const totalLinePath = buildSmoothCurvePath(totalPoints)
  const totalAreaPath = buildSmoothAreaPath(totalPoints, BASELINE_Y)
  const todoLinePath = buildSmoothCurvePath(todoPoints)
  const todoAreaPath = buildSmoothAreaPath(todoPoints, BASELINE_Y)
  const inProgressLinePath = buildSmoothCurvePath(inProgressPoints)
  const inProgressAreaPath = buildSmoothAreaPath(inProgressPoints, BASELINE_Y)
  const doneLinePath = buildSmoothCurvePath(donePoints)
  const doneAreaPath = buildSmoothAreaPath(donePoints, BASELINE_Y)

  // Ringkasan angka keseluruhan periode terpilih
  const periodTotals = series.reduce(
    (acc, item) => ({
      total: acc.total + item.total,
      todo: acc.todo + item.todo,
      inProgress: acc.inProgress + item.inProgress,
      done: acc.done + item.done,
    }),
    { total: 0, todo: 0, inProgress: 0, done: 0 }
  )
  const hoveredPoint = hoveredIdx !== null ? series[hoveredIdx] : null

  return (
    <div
      className={`border transition-all select-none ${
        compact ? 'rounded-2xl p-4 sm:p-5' : 'rounded-2xl sm:rounded-3xl p-4 sm:p-6'
      } ${
        isDark
          ? 'bg-[#18181B] border-white/10 text-white shadow-sm'
          : 'bg-white border-gray-100 text-zinc-900 shadow-sm'
      }`}
    >
      {/* Header Diagram Kurva + Tombol Pilihan Mingguan / Bulanan / Tahunan */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-zinc-100 dark:border-white/5">
        <div>
          <h3
            className={`font-bold tracking-tight flex items-center gap-2 ${
              compact ? 'text-[15px]' : 'text-[17px]'
            } ${isDark ? 'text-white' : 'text-zinc-900'}`}
          >
            <TrendingUp size={compact ? 15 : 16} />
            <span>{compact ? 'Rekapan Tugas' : 'Diagram Kurva Rekap Tugas'}</span>
          </h3>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            {period === 'weekly'
              ? syncedDate
                ? `Minggu dari tanggal ${syncedDate.getDate()} (Sen – Min)`
                : 'Distribusi To Do (Merah), In Progress (Biru), & Done (Hijau) minggu ini'
              : period === 'monthly'
              ? `Rekapan To Do, In Progress, & Done bulanan sepanjang ${selectedYear}`
              : 'Rekapan tren To Do, In Progress, & Done lintas tahun'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Pemilih Tahun (khusus saat mode Bulanan & tidak dikontrol kalender luar) */}
          {period === 'monthly' && !syncedDate && (
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-semibold ${
                isDark ? 'bg-zinc-900 border-zinc-700 text-zinc-200' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
              }`}
            >
              {/* KATA KUNCI: BUTTON TAHUN KURVA PREV - Mundur 1 tahun pada kurva bulanan */}
              <button
                type="button"
                onClick={() => setManualYear((y) => y - 1)}
                className="p-0.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                title="Tahun sebelumnya"
              >
                <ChevronLeft size={13} />
              </button>
              <span className="px-1.5 tabular-nums">{selectedYear}</span>
              {/* KATA KUNCI: BUTTON TAHUN KURVA NEXT - Maju 1 tahun pada kurva bulanan */}
              <button
                type="button"
                onClick={() => setManualYear((y) => y + 1)}
                className="p-0.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                title="Tahun berikutnya"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          )}

          {/* Tab Switcher: Mingguan / Bulanan / Tahunan */}
          <div
            className={`p-1 rounded-full grid grid-cols-3 w-full sm:w-auto ${
              compact ? 'text-[11px]' : 'text-xs'
            } ${isDark ? 'bg-zinc-900 border border-zinc-800' : 'bg-zinc-100'}`}
          >
            {PERIOD_OPTIONS.map((opt) => {
              const isActive = period === opt.id
              return (
                /* KATA KUNCI: BUTTON PERIODE KURVA - Ganti mode kurva Mingguan, Bulanan, atau Tahunan */
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPeriod(opt.id)
                    setHoveredIdx(null)
                  }}
                  className={`${compact ? 'px-2.5 py-0.5' : 'px-3 py-1'} rounded-full font-semibold transition-all cursor-pointer ${
                    isActive
                      ? isDark
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'bg-white text-zinc-900 shadow-xs'
                      : isDark
                      ? 'text-zinc-400 hover:text-white'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Area Grafik SVG Kurva + Tooltip Hover */}
      <div className="relative mt-3.5">
        {/* Tooltip Informasi Detail Titik yang Di-Hover */}
        {hoveredPoint && (
          <div
            className={`mb-2 px-3 py-1.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 animate-in fade-in duration-100 ${
              isDark
                ? 'bg-zinc-900/90 border-white/10 text-zinc-100'
                : 'bg-zinc-50 border-zinc-200 text-zinc-800'
            }`}
          >
            <span className="font-bold">{hoveredPoint.fullLabel}</span>
            <div className="flex flex-wrap items-center gap-3 text-[11px] tabular-nums">
              <span>Total: <b>{hoveredPoint.total}</b></span>
              <span className="flex items-center gap-1 font-semibold text-red-500">
                <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                To Do: {hoveredPoint.todo}
              </span>
              <span className="flex items-center gap-1 font-semibold text-blue-500">
                <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                In Progress: {hoveredPoint.inProgress}
              </span>
              <span className="flex items-center gap-1 font-semibold text-emerald-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                Done: {hoveredPoint.done}
              </span>
              <span className="text-zinc-400">({hoveredPoint.avgProgress}% progres)</span>
            </div>
          </div>
        )}

        <div className="w-full overflow-x-auto no-scrollbar">
          {/* KATA KUNCI: DIAGRAM KURVA SVG - Grafik kurva warna Merah (To Do), Biru (In Progress), Hijau (Done) */}
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className={`w-full overflow-visible ${
              compact ? 'h-[165px]' : 'min-w-[460px] sm:min-w-[560px] h-[200px] sm:h-[225px]'
            }`}
            role="img"
            aria-label="Diagram Kurva Rekap Tugas"
          >
            <defs>
              <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.total} stopOpacity={isDark ? '0.12' : '0.08'} />
                <stop offset="100%" stopColor={colors.total} stopOpacity="0" />
              </linearGradient>
              <linearGradient id="gradTodo" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.todo} stopOpacity="0.16" />
                <stop offset="100%" stopColor={colors.todo} stopOpacity="0" />
              </linearGradient>
              <linearGradient id="gradInProgress" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.inProgress} stopOpacity="0.16" />
                <stop offset="100%" stopColor={colors.inProgress} stopOpacity="0" />
              </linearGradient>
              <linearGradient id="gradDone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.done} stopOpacity="0.16" />
                <stop offset="100%" stopColor={colors.done} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Garis Grid Horizontal (0, Tengah, Maksimal - seluruhnya bilangan bulat) */}
            {[
              { y: BASELINE_Y, label: '0' },
              { y: PAD_TOP + PLOT_H / 2, label: String(midVal) },
              { y: PAD_TOP, label: String(maxVal) },
            ].map((grid, idx) => (
              <g key={idx}>
                <line
                  x1={PAD_LEFT}
                  y1={grid.y}
                  x2={SVG_W - PAD_RIGHT}
                  y2={grid.y}
                  stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(24,24,27,0.08)'}
                  strokeDasharray="4 4"
                />
                <text
                  x={PAD_LEFT - 10}
                  y={grid.y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill={isDark ? '#71717A' : '#A1A1AA'}
                >
                  {grid.label}
                </text>
              </g>
            ))}

            {/* 1. Kurva Referensi Total Tugas (abu-abu tipis putus-putus) */}
            {visibleSeries.total && (
              <>
                <path d={totalAreaPath} fill="url(#gradTotal)" />
                <path
                  d={totalLinePath}
                  fill="none"
                  stroke={colors.total}
                  strokeOpacity="0.55"
                  strokeWidth="1.75"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                />
              </>
            )}

            {/* 2. KATA KUNCI: KURVA WARNA MERAH TODO - Garis kurva tugas berstatus To Do */}
            {visibleSeries.todo && (
              <>
                <path d={todoAreaPath} fill="url(#gradTodo)" />
                <path
                  d={todoLinePath}
                  fill="none"
                  stroke={colors.todo}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </>
            )}

            {/* 3. KATA KUNCI: KURVA WARNA BIRU INPROGRESS - Garis kurva tugas berstatus In Progress */}
            {visibleSeries.inProgress && (
              <>
                <path d={inProgressAreaPath} fill="url(#gradInProgress)" />
                <path
                  d={inProgressLinePath}
                  fill="none"
                  stroke={colors.inProgress}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </>
            )}

            {/* 4. KATA KUNCI: KURVA WARNA HIJAU DONE - Garis kurva tugas berstatus Done */}
            {visibleSeries.done && (
              <>
                <path d={doneAreaPath} fill="url(#gradDone)" />
                <path
                  d={doneLinePath}
                  fill="none"
                  stroke={colors.done}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </>
            )}

            {/* Garis Vertikal Penunjuk Saat Hover */}
            {hoveredIdx !== null && totalPoints[hoveredIdx] && (
              <line
                x1={totalPoints[hoveredIdx].x}
                y1={PAD_TOP}
                x2={totalPoints[hoveredIdx].x}
                y2={BASELINE_Y}
                stroke={isDark ? 'rgba(255,255,255,0.22)' : 'rgba(24,24,27,0.18)'}
                strokeWidth="1"
              />
            )}

            {/* Titik Data Tiap Kurva, Label Sumbu X, & Area Hover */}
            {series.map((item, idx) => {
              const x = getX(idx)
              const ptTotal = totalPoints[idx]
              const ptTodo = todoPoints[idx]
              const ptProg = inProgressPoints[idx]
              const ptDone = donePoints[idx]
              const isHovered = hoveredIdx === idx
              const hitWidth = series.length > 1 ? PLOT_W / series.length : PLOT_W

              return (
                <g
                  key={item.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x - hitWidth / 2}
                    y={PAD_TOP - 8}
                    width={hitWidth}
                    height={PLOT_H + 34}
                    fill="transparent"
                  />

                  {/* Titik Kurva Total */}
                  {visibleSeries.total && (item.total > 0 || isHovered) && (
                    <circle
                      cx={ptTotal.x}
                      cy={ptTotal.y}
                      r={isHovered ? 4 : 2.8}
                      fill={isDark ? '#18181B' : '#FFFFFF'}
                      stroke={colors.total}
                      strokeWidth="1.8"
                    />
                  )}

                  {/* Titik Kurva Merah (To Do) */}
                  {visibleSeries.todo && (item.todo > 0 || isHovered) && (
                    <circle
                      cx={ptTodo.x}
                      cy={ptTodo.y}
                      r={isHovered ? 5 : 3.6}
                      fill={colors.todo}
                      stroke={isDark ? '#18181B' : '#FFFFFF'}
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Titik Kurva Biru (In Progress) */}
                  {visibleSeries.inProgress && (item.inProgress > 0 || isHovered) && (
                    <circle
                      cx={ptProg.x}
                      cy={ptProg.y}
                      r={isHovered ? 5 : 3.6}
                      fill={colors.inProgress}
                      stroke={isDark ? '#18181B' : '#FFFFFF'}
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Titik Kurva Hijau (Done) */}
                  {visibleSeries.done && (item.done > 0 || isHovered) && (
                    <circle
                      cx={ptDone.x}
                      cy={ptDone.y}
                      r={isHovered ? 5 : 3.6}
                      fill={colors.done}
                      stroke={isDark ? '#18181B' : '#FFFFFF'}
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Angka total di atas puncak titik bila ada aktivitas */}
                  {item.total > 0 && (
                    <text
                      x={x}
                      y={
                        Math.min(
                          visibleSeries.total ? ptTotal.y : BASELINE_Y,
                          visibleSeries.todo ? ptTodo.y : BASELINE_Y,
                          visibleSeries.inProgress ? ptProg.y : BASELINE_Y,
                          visibleSeries.done ? ptDone.y : BASELINE_Y
                        ) - 10
                      }
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={isDark ? '#F4F4F5' : '#18181B'}
                    >
                      {item.total}
                    </text>
                  )}

                  {/* Label Sumbu X */}
                  <text
                    x={x}
                    y={BASELINE_Y + 20}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isHovered || item.total > 0 ? '600' : '400'}
                    fill={
                      isHovered
                        ? isDark ? '#FFFFFF' : '#18181B'
                        : isDark ? '#A1A1AA' : '#71717A'
                    }
                  >
                    {item.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>

      {/* Footer Legenda Interaktif (Klik untuk tampil/sembunyikan garis) & Ringkasan Periode */}
      <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-3 text-[11px]">
        <div className="flex flex-wrap items-center gap-2">
          {/* KATA KUNCI: BUTTON FILTER KURVA TODO - Klik untuk tampil/sembunyikan garis Merah To Do */}
          <button
            type="button"
            onClick={() => toggleSeries('todo')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
              visibleSeries.todo
                ? isDark
                  ? 'border-red-500/40 bg-red-500/10 text-red-400 font-semibold'
                  : 'border-red-200 bg-red-50 text-red-600 font-semibold'
                : 'border-transparent text-zinc-400 opacity-50'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
            <span>To Do ({periodTotals.todo})</span>
          </button>

          {/* KATA KUNCI: BUTTON FILTER KURVA INPROGRESS - Klik untuk tampil/sembunyikan garis Biru In Progress */}
          <button
            type="button"
            onClick={() => toggleSeries('inProgress')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
              visibleSeries.inProgress
                ? isDark
                  ? 'border-blue-500/40 bg-blue-500/10 text-blue-400 font-semibold'
                  : 'border-blue-200 bg-blue-50 text-blue-600 font-semibold'
                : 'border-transparent text-zinc-400 opacity-50'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
            <span>In Progress ({periodTotals.inProgress})</span>
          </button>

          {/* KATA KUNCI: BUTTON FILTER KURVA DONE - Klik untuk tampil/sembunyikan garis Hijau Done */}
          <button
            type="button"
            onClick={() => toggleSeries('done')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
              visibleSeries.done
                ? isDark
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 font-semibold'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-600 font-semibold'
                : 'border-transparent text-zinc-400 opacity-50'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            <span>Done ({periodTotals.done})</span>
          </button>

          {/* KATA KUNCI: BUTTON FILTER KURVA TOTAL - Klik untuk tampil/sembunyikan garis referensi Total */}
          <button
            type="button"
            onClick={() => toggleSeries('total')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
              visibleSeries.total
                ? isDark
                  ? 'border-white/15 bg-white/5 text-zinc-300 font-medium'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-600 font-medium'
                : 'border-transparent text-zinc-400 opacity-50'
            }`}
          >
            <span className="w-3 h-0 border-t-2 border-dashed border-zinc-400 inline-block" />
            <span>Total ({periodTotals.total})</span>
          </button>
        </div>

        <span className="text-zinc-400">
          Klik legenda untuk tampil/sembunyikan garis
        </span>
      </div>
    </div>
  )
}
