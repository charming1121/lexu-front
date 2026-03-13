/**
 * 高级筛选配置 - 严格按 coze_tag_list.csv 生成
 * CSV 列: id, tag_type, timestamp, col4, tag_class1, tag_class2, tag_class3, tag_class4, tag_dimension
 */
import cozeTagListCsv from './coze_tag_list.csv?raw'

export interface CozeTagOption {
  label: string
  value: string // tag id
}

export interface CozeFilterSection {
  id: string
  title: string
  field: string // filterForm 字段名
  options: CozeTagOption[]
}

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '"') {
      inQuotes = !inQuotes
    } else if ((c === ',' || c === '，') && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += c
    }
  }
  result.push(current.trim())
  return result
}

/** 维度 ID 到 filterForm 字段的映射 */
const DIMENSION_FIELD_MAP: Record<string, string> = {
  物料信息: 'tagMaterialInfo',
  产品关联: 'tagProduct',
  物料定位: 'tagMaterialPosition',
  推送时机: 'tagPushTiming',
  目标受众: 'tagAudience',
  视觉风格: 'tagVisualStyle',
  合规性: 'tagCompliance',
  内容布局与节奏: 'tagLayout',
  视觉主体: 'tagVisualSubject',
  色彩设计: 'tagColor',
}

/** 维度显示顺序（与 CSV 中首次出现的顺序一致） */
const DIMENSION_ORDER = [
  '物料信息',
  '产品关联',
  '物料定位',
  '推送时机',
  '目标受众',
  '视觉风格',
  '合规性',
  '内容布局与节奏',
  '视觉主体',
  '色彩设计',
]

let cachedSections: CozeFilterSection[] | null = null

function parseCozeCsv(): CozeFilterSection[] {
  if (cachedSections) return cachedSections
  const lines = cozeTagListCsv.trim().split(/\r?\n/).filter(Boolean)
  const byDimension: Record<string, CozeTagOption[]> = {}
  for (const line of lines) {
    const cols = parseCSVLine(line)
    if (cols.length < 8) continue
    const id = cols[0]
    const dim = cols[cols.length - 1]
    const c1 = cols[4] ?? ''
    const c2 = cols[5] ?? ''
    const c3 = cols[6] ?? ''
    const c4 = cols.length >= 9 ? (cols[7] ?? '') : ''
    if (!id || !dim) continue
    const parts = [c1, c2, c3, c4].filter(Boolean)
    const label = parts.length ? parts.join(' > ') : id
    const opt: CozeTagOption = { label, value: String(id) }
    if (!byDimension[dim]) byDimension[dim] = []
    byDimension[dim].push(opt)
  }
  const sections: CozeFilterSection[] = []
  const seen = new Set<string>()
  for (const dim of DIMENSION_ORDER) {
    const opts = byDimension[dim]
    if (!opts || opts.length === 0) continue
    const field = DIMENSION_FIELD_MAP[dim] || `tag_${dim}`
    const safeId = field
    if (seen.has(safeId)) continue
    seen.add(safeId)
    sections.push({
      id: safeId,
      title: dim,
      field,
      options: opts,
    })
  }
  // 补充未在 ORDER 中的维度
  for (const dim of Object.keys(byDimension)) {
    if (DIMENSION_ORDER.includes(dim)) continue
    const field = DIMENSION_FIELD_MAP[dim] || `tag_${dim.replace(/\s/g, '')}`
    if (seen.has(field)) continue
    seen.add(field)
    sections.push({
      id: field,
      title: dim,
      field,
      options: byDimension[dim],
    })
  }
  cachedSections = sections
  return sections
}

/** 获取按 coze_tag_list.csv 生成的高级筛选维度配置 */
export function getCozeFilterSections(): CozeFilterSection[] {
  return parseCozeCsv()
}

/** 获取所有标签筛选字段名（用于 filterForm 初始化与清空） */
export function getCozeFilterFields(): string[] {
  return getCozeFilterSections().map((s) => s.field)
}
