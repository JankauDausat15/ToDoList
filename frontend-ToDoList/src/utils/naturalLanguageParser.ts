import type { TaskPriority } from '../types'

export interface ParsedTaskInput {
  rawText: string
  title: string
  tag?: string
  priority?: TaskPriority
  estimateMinutes?: number
  dueDate?: string
}

export function parseNaturalLanguageInput(input: string): ParsedTaskInput {
  if (!input.trim()) {
    return { rawText: input, title: '' }
  }

  let text = input
  let tag: string | undefined
  let priority: TaskPriority | undefined
  let estimateMinutes: number | undefined
  let dueDate: string | undefined

  // 1. Extract Tag (#Category)
  const tagMatch = text.match(/#([a-zA-Z0-9_\u00C0-\u024F\u1E00-\u1EFF]+)/)
  if (tagMatch) {
    tag = tagMatch[1]
    text = text.replace(tagMatch[0], ' ')
  }

  // 2. Extract Priority (!Urgent, !Tinggi, !Sedang, !Rendah, !High, !Medium, !Low)
  const priorityMatch = text.match(/!([a-zA-Z]+)/)
  if (priorityMatch) {
    const pWord = priorityMatch[1].toLowerCase()
    if (pWord === 'urgent' || pWord === 'darurat') {
      priority = 'urgent'
    } else if (pWord === 'tinggi' || pWord === 'high' || pWord === 'penting') {
      priority = 'high'
    } else if (pWord === 'sedang' || pWord === 'medium') {
      priority = 'medium'
    } else if (pWord === 'rendah' || pWord === 'low') {
      priority = 'low'
    }
    text = text.replace(priorityMatch[0], ' ')
  }

  // 3. Extract Duration (~45m, ~1j, ~2h, ~90m)
  const durationMatch = text.match(/~(\d+(\.\d+)?)\s*([mjh]?)/i)
  if (durationMatch) {
    const val = parseFloat(durationMatch[1])
    const unit = (durationMatch[3] || 'm').toLowerCase()
    if (unit === 'j' || unit === 'h') {
      estimateMinutes = Math.round(val * 60)
    } else {
      estimateMinutes = Math.round(val)
    }
    text = text.replace(durationMatch[0], ' ')
  }

  // 4. Extract Deadline / Due Date
  // Patterns like "besok 19:00", "hari ini 23:59", "senin 10:00", "besok", "19:00"
  const dateRegex =
    /\b(hari ini|besok|lusa|senin|selasa|rabu|kamis|jumat|sabtu|minggu|today|tomorrow)(\s+(\d{1,2}[:.]\d{2}|\d{1,2}\s*(am|pm)))?\b/i

  const dateMatch = text.match(dateRegex)
  if (dateMatch) {
    const rawDatePart = dateMatch[0].trim()
    // Capitalize first letter
    const formatted = rawDatePart.charAt(0).toUpperCase() + rawDatePart.slice(1).replace('.', ':')
    dueDate = formatted
    text = text.replace(dateMatch[0], ' ')
  } else {
    // Check for standalone time e.g. "19:00" or "7 pm"
    const timeRegex = /\b(\d{1,2}[:.]\d{2}|\d{1,2}\s*(am|pm))\b/i
    const timeMatch = text.match(timeRegex)
    if (timeMatch) {
      dueDate = `Hari Ini, ${timeMatch[0].replace('.', ':')}`
      text = text.replace(timeMatch[0], ' ')
    }
  }

  // Clean title
  const title = text.replace(/\s+/g, ' ').trim()

  return {
    rawText: input,
    title: title || input.trim(),
    tag,
    priority,
    estimateMinutes,
    dueDate,
  }
}
