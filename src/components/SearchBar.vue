<template>
  <div class="search-bar">
    <div class="search-input-wrapper" ref="inputWrapperRef">
      <t-input
        v-model="keyword"
        class="search-input"
        size="large"
        clearable
        @focus="onFocus"
        @blur="onBlur"
        @enter="onEnter"
      >
        <template #prefix-icon>
          <t-icon name="search" />
        </template>
        <template v-if="!keyword && !panelVisible" #placeholder>
          {{ placeholders[activePlaceholderIndex] }}
        </template>
      </t-input>

      <div v-if="panelVisible" class="search-panel" @mousedown.prevent>
        <div class="search-panel-left">
          <div class="panel-section panel-section--history">
            <div class="panel-section-header">
              <span>搜索历史</span>
              <span v-if="historyList.length" class="clear-btn" @click.stop="clearHistory">清空</span>
            </div>
            <ul v-if="historyList.length">
              <li v-for="(item, index) in historyList" :key="index" @click="applyHistory(item)">
                <t-icon name="time" size="14px" />
                <span class="history-text">{{ item }}</span>
              </li>
            </ul>
            <div v-else class="panel-empty">暂无历史搜索</div>
          </div>

          <div class="panel-section panel-section--hot">
            <div class="panel-section-header">
              <span>热门搜索</span>
            </div>
            <ul>
              <li v-for="hot in hotKeywords" :key="hot.keyword" @click="applyHot(hot.keyword)">
                <span class="hot-text">{{ hot.keyword }}</span>
                <t-icon
                  :name="hot.trend === 'up' ? 'arrow-up' : 'arrow-down'"
                  :class="hot.trend === 'up' ? 'trend-up' : 'trend-down'"
                  size="12px"
                />
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="tsx">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const emit = defineEmits<{
  (e: 'search', keyword: string): void
  (e: 'open-material', payload: { articleId: string | number }): void
}>()

const keyword = ref('')
const panelVisible = ref(false)
const inputWrapperRef = ref<HTMLElement | null>(null)

const placeholders = [
  '搜索「易方达 黄金ETF」',
  '搜索「近期爆款图文」',
  '搜索「高频预警机构」',
]
const activePlaceholderIndex = ref(0)
let placeholderTimer: ReturnType<typeof setInterval> | null = null

const historyList = ref<string[]>([])

const hotKeywords = ref([
  { keyword: '红利低波', trend: 'up' },
  { keyword: '降息', trend: 'up' },
  { keyword: '三中全会', trend: 'down' },
])

const onFocus = () => {
  panelVisible.value = true
}

const onBlur = () => {
  // 延迟关闭，防止点击面板内容被立即关闭
  setTimeout(() => {
    panelVisible.value = false
  }, 150)
}

const doSearch = (value?: string) => {
  const kw = (value ?? keyword.value).trim()
  if (!kw) return
  keyword.value = kw
  // 记录历史（去重，最多10条）
  historyList.value = [kw, ...historyList.value.filter((item) => item !== kw)].slice(0, 10)
  emit('search', kw)
}

const onEnter = () => {
  doSearch()
}

const clearHistory = () => {
  historyList.value = []
}

const applyHistory = (val: string) => {
  keyword.value = val
  doSearch(val)
}

const applyHot = (val: string) => {
  keyword.value = val
  doSearch(val)
}

const openMaterial = (item: { articleId: string | number }) => {
  emit('open-material', { articleId: item.articleId })
  panelVisible.value = false
}

onMounted(() => {
  placeholderTimer = setInterval(() => {
    activePlaceholderIndex.value = (activePlaceholderIndex.value + 1) % placeholders.length
  }, 3000)
})

onBeforeUnmount(() => {
  if (placeholderTimer) clearInterval(placeholderTimer)
})
</script>

<style scoped lang="less">
.search-bar {
  width: 100%;
}

.search-input-wrapper {
  position: relative;
  width: 100%;
}

.search-input {
  width: 100%;
}

/* 大圆角搜索输入框基础样式（在顶部布局里会再叠加一层样式） */
.search-input :deep(.t-input) {
  border-radius: 999px;
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
}

.search-input :deep(.t-input__inner) {
  height: 40px;
  line-height: 40px;
  font-size: 14px;
}

.search-input :deep(.t-input:hover) {
  border-color: #cbd5e1;
  background-color: #ffffff;
}

.search-input :deep(.t-input.t-is-focused) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.25);
  background-color: #ffffff;
}

.search-panel {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  margin-top: 4px;
  background: #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  border-radius: 8px;
  padding: 12px 16px;
  display: block;
  z-index: 1000;
}

.search-panel-left {
  border-right: none;
  padding-right: 0;
}

.panel-section {
  margin-bottom: 12px;
}

.panel-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 13px;
  color: #555;
}

.panel-section-header span:first-child {
  font-weight: 600;
}

.clear-btn {
  font-size: 12px;
  color: #999;
  cursor: pointer;
}

.panel-section ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.panel-section li {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
  font-size: 13px;
  color: #333;
  cursor: pointer;
}

.panel-section li:hover {
  color: #0052d9;
}

.panel-empty {
  font-size: 12px;
  color: #999;
}

.history-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 搜索历史：行高亮背景 */
.panel-section--history li {
  padding: 4px 6px;
  border-radius: 6px;
}

.panel-section--history li:hover {
  background: #f3f4ff;
}

.hot-text {
  flex: 1;
}

/* 热门搜索：胶囊标签布局 */

.trend-up {
  color: #16a34a;
}

.trend-down {
  color: #ef4444;
}

.panel-thumb {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
  background: #f6f6f6;
}

.panel-title {
  flex: 1;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

