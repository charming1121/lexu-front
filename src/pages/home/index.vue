<template>
  <div class="home-page home-layout dl-mx24 dl-my24">
      <!-- 左侧：高级筛选（可折叠） -->
      <aside :class="['filter-sidebar', sidebarCollapsed ? 'is-collapsed' : 'is-expanded']">
        <!-- 折叠态：展示分类列表；点击左侧小标签展开 -->
        <div v-if="sidebarCollapsed" class="filter-sidebar-collapsed">
          <div class="filter-sidebar-header">
            <div class="filter-sidebar-title">
              <span class="filter-header-tag" role="button" tabindex="0" @click="sidebarCollapsed = false">
                <t-icon name="chevron-right" size="16px" />
              </span>
              <t-icon name="filter" size="18px" />
              <span>高级筛选</span>
            </div>
          </div>
          <div class="filter-collapsed-list">
            <button
              v-for="sec in filterAccordionData"
              :key="sec.id"
              type="button"
              class="filter-collapsed-item"
              :class="{ 'is-active': isFilterSectionOpen(sec.id) }"
              @click="expandSidebarAndOpenSection(sec.id)"
            >
              <span class="filter-collapsed-item-text">{{ sec.title }}</span>
            </button>
          </div>
        </div>

        <!-- 展开态：展示筛选内容；点击左侧小标签收起 -->
        <div v-else class="filter-sidebar-inner">
          <div class="filter-sidebar-header">
            <div class="filter-sidebar-title">
              <span class="filter-header-tag" role="button" tabindex="0" @click="sidebarCollapsed = true">
                <t-icon name="chevron-left" size="16px" />
              </span>
              <t-icon name="filter" size="18px" />
              <span>高级筛选</span>
            </div>
            <t-button class="filter-reset-btn" variant="text" size="small" @click="handleResetAllFilters">
              清空全部筛选
            </t-button>
          </div>
          <div class="filter-accordion">
            <div
              v-for="sec in filterAccordionData"
              :key="sec.id"
              class="filter-acc-section"
            >
              <button
                type="button"
                class="filter-acc-header"
                @click="toggleFilterSection(sec.id)"
              >
                <span class="filter-acc-caret-tag" aria-hidden="true">
                  <t-icon
                    :name="isFilterSectionOpen(sec.id) ? 'chevron-down' : 'chevron-right'"
                    size="16px"
                  />
                </span>
                <span class="filter-acc-title">{{ sec.title }}</span>
              </button>

              <div v-if="isFilterSectionOpen(sec.id)" class="filter-acc-body">
                <template v-for="group in sec.groups" :key="group.id">
                  <!-- 自定义：机构/发布时间（内容不变） -->
                  <template v-if="group.type === 'orgChannel'">
                    <div class="filter-block">
                      <div class="filter-block-label">监控机构</div>
                      <t-input
                        v-model="orgKeyword"
                        placeholder="搜索机构名称"
                        size="small"
                        clearable
                      >
                        <template #prefix-icon>
                          <t-icon name="search" />
                        </template>
                      </t-input>
                      <div class="org-checkbox-list">
                        <div
                          v-if="selectedPublisherOptions.length"
                          class="org-selected-row"
                        >
                          <div class="filter-block-label org-selected-label">已选机构</div>
                          <div class="filter-pill-row">
                            <button
                              v-for="publisher in selectedPublisherOptions"
                              :key="publisher.value"
                              type="button"
                              class="filter-pill is-active org-selected-pill"
                              @click="toggleOrgPublisher(publisher.value)"
                            >
                              <span class="org-selected-text">{{ publisher.label }}</span>
                              <t-icon name="close" size="14px" />
                            </button>
                          </div>
                        </div>
                        <div
                          v-if="!orgKeyword.trim()"
                          class="org-select-entry"
                        >
                          <div class="filter-block-label org-selected-label">推荐机构</div>
                          <div class="filter-pill-row">
                            <button
                              v-for="publisher in corePublisherOptions"
                              :key="publisher.value"
                              type="button"
                              :class="[
                                'filter-pill',
                                (filterForm.orgList || []).includes(publisher.value) ? 'is-active' : '',
                              ]"
                              @click="toggleOrgPublisher(publisher.value)"
                            >
                              {{ publisher.label }}
                            </button>
                          </div>
                        </div>
                        <div
                          v-if="orgKeyword.trim() && filteredPublisherOptions.length"
                          class="org-search-result"
                        >
                          <div class="filter-block-label org-selected-label">搜索结果</div>
                          <div class="filter-pill-row">
                            <button
                              v-for="publisher in filteredPublisherOptions"
                              :key="publisher.value"
                              type="button"
                              :class="[
                                'filter-pill',
                                (filterForm.orgList || []).includes(publisher.value) ? 'is-active' : '',
                              ]"
                              @click="toggleOrgPublisher(publisher.value)"
                            >
                              {{ publisher.label }}
                            </button>
                          </div>
                        </div>
                        <div
                          v-else-if="orgKeyword.trim() && !filteredPublisherOptions.length"
                          class="org-dialog-empty"
                        >
                          未找到匹配机构，请尝试缩短或更换关键词。
                        </div>
                      </div>
                    </div>
                    <div class="filter-block">
                      <div class="filter-block-label">发布时间</div>
                      <t-date-range-picker
                        v-model="dateRange"
                        placeholder="选择发布时间"
                        clearable
                        @change="handleDateRangeChange"
                      />
                      <div class="filter-pill-row">
                        <button
                          v-for="preset in publishTimePresets"
                          :key="preset.value"
                          type="button"
                          :class="['filter-pill', isDatePresetActive(preset.value) ? 'is-active' : '']"
                          @click="applyDatePreset(preset.value)"
                        >
                          {{ preset.label }}
                        </button>
                      </div>
                    </div>
                  </template>

                  <!-- 单选胶囊 -->
                  <template v-else-if="group.type === 'single'">
                    <div class="filter-block">
                      <div class="filter-block-label">{{ group.title }}</div>
                      <div class="filter-pill-row">
                        <button
                          v-for="opt in group.options"
                          :key="opt.value"
                          type="button"
                          :class="['filter-pill', getSingleFieldValue(group.field) === opt.value ? 'is-active' : '']"
                          @click="setSingleFieldValue(group.field, opt.value)"
                        >
                          {{ opt.label }}
                        </button>
                      </div>
                    </div>
                  </template>

                  <!-- 多选胶囊 -->
                  <template v-else-if="group.type === 'multi'">
                    <div class="filter-block">
                      <div class="filter-block-label">{{ group.title }}</div>
                      <div class="filter-pill-row">
                        <button
                          v-for="opt in group.options"
                          :key="opt.value"
                          type="button"
                          :class="['filter-pill', isMultiSelected(group.field, opt.value) ? 'is-active' : '']"
                          @click="toggleMultiFieldValue(group.field, opt.value)"
                        >
                          {{ opt.label }}
                        </button>
                      </div>
                    </div>
                  </template>

                  <!-- 多选 checkbox（账号属性） -->
                  <template v-else-if="group.type === 'checkbox'">
                    <div class="filter-block">
                      <div class="filter-block-label">{{ group.title }}</div>
                      <div class="filter-pill-row">
                        <button
                          v-for="opt in group.options"
                          :key="opt.value"
                          type="button"
                          :class="['filter-pill', isMultiSelected(group.field, opt.value) ? 'is-active' : '']"
                          @click="toggleMultiFieldValue(group.field, opt.value)"
                        >
                          {{ opt.label }}
                        </button>
                      </div>
                    </div>
                  </template>
                </template>
              </div>
            </div>
          </div>
        </div>
      </aside>


      <!-- 右侧：素材列表区 -->
      <main class="home-main">
        <!-- 顶部控制条：平台切换 + 数据概览 -->
        <div class="list-top-bar">
          <div class="list-top-bar-left">
            <t-tabs
              v-model="filterForm.platform"
              size="medium"
              theme="normal"
              class="platform-tabs"
              @change="handlePlatformTabChange"
            >
              <t-tab-panel
                v-for="ch in channelOptions"
                :key="ch.value === '' ? 'all' : ch.value"
                :value="ch.value"
              >
                <template #label>
                  <span class="platform-tab-label">
                    <img :src="ch.icon" :alt="ch.label" class="platform-tab-icon" />
                    <span>{{ ch.label }}</span>
                  </span>
                </template>
              </t-tab-panel>
            </t-tabs>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="dataLoading" class="loading-wrapper flex flex-center">
          <t-loading :loading="dataLoading" text="加载中..." />
        </div>

        <!-- 图文/视频列表 -->
        <div v-else class="content-list">
          <div v-if="cardList.length === 0" class="empty-wrapper flex flex-center">
            <p>暂无数据</p>
          </div>
          <div v-else class="card-grid" :class="{ 'card-grid--ant': isAntOrWechat, 'card-grid--xhs': isXiaohongshu }">
            <!-- 蚂蚁财富号 / 微信公众号：左文右图，PC 两列 -->
            <template v-if="isAntOrWechat">
              <div
                v-for="(item, index) in cardList"
                :key="item.id || item.articleId || index"
                class="content-card content-card--ant"
                @click="handlePreview(item)"
              >
                <div class="card-ant-body">
                  <h3 class="card-ant-title" :title="item.title || ''">{{ item.title || '无标题' }}</h3>
                  <div class="card-ant-meta">
                    <span>{{ formatPublishedAt(item.publishedAt) }}</span>
                  </div>
                  <div class="card-ant-stats">
                    <span class="card-ant-stat" title="点赞"><t-icon name="thumb-up" size="12px" />{{ formatStatCount(getLikeCount(item)) }}</span>
                    <span class="card-ant-stat" title="转发"><t-icon name="share" size="12px" />{{ formatStatCount(getShareCount(item)) }}</span>
                    <span class="card-ant-stat" title="收藏"><t-icon name="star" size="12px" />{{ formatStatCount(getFavoriteCount(item)) }}</span>
                    <span class="card-ant-stat" title="评论"><t-icon name="chat" size="12px" />{{ formatStatCount(getCommentCount(item)) }}</span>
                  </div>
                  <div v-if="getLastTagList(item).length" class="card-tags-scroll">
                    <span v-for="(tag, tIdx) in getLastTagList(item)" :key="`${tag}-${tIdx}`" class="card-tag">
                      {{ tag }}
                    </span>
                  </div>
                  <div class="card-ant-footer-row">
                    <div class="card-ant-org" :title="item.publisherName || ''">
                      <t-icon name="user" size="14px" />
                      <span>{{ item.publisherName || '--' }}</span>
                    </div>
                    <div class="card-ant-risk">
                      <span class="risk-dot risk-dot--ok"></span>
                      <span class="risk-text">展示中</span>
                    </div>
                  </div>
                </div>
                <div class="card-ant-thumb">
                  <img
                    v-if="getThumbnailUrl(item)"
                    :src="getThumbnailUrl(item)"
                    alt=""
                    :referrerpolicy="(item.platform || filterForm.platform) === 'xiaohongshu' ? 'strict-origin-when-cross-origin' : 'no-referrer'"
                    :class="['card-ant-thumb-img', { 'card-ant-thumb-img--scale': (item.platform || filterForm.platform) === 'antfortune' && !isLongImage(item), 'card-ant-thumb-img--long': isLongImage(item) }]"
                  />
                  <div v-else class="card-ant-thumb-empty">暂无封面</div>
                </div>
              </div>
            </template>
            <!-- 小红书：一行 5 个，封面卡片 -->
            <template v-else>
              <div
                v-for="(item, index) in cardList"
                :key="item.id || item.articleId || index"
                class="content-card content-card--xhs"
              >
                <div class="card-media" @click="handlePreview(item)">
                  <div class="card-badge">{{ getMediaTypeBadge(item) }}</div>
                  <img
                    v-if="getThumbnailUrl(item)"
                    :src="getThumbnailUrl(item)"
                    alt=""
                    referrerpolicy="strict-origin-when-cross-origin"
                    :class="['card-media-img', 'card-media-img--scale', { 'card-media-img--long': isLongImage(item) }]"
                  />
                  <div v-else class="card-media-empty">暂无封面</div>
                  <div class="card-media-overlay">
                    <div class="overlay-content">
                      <t-icon name="search" size="18px" />
                      <span>点击查看大图</span>
                    </div>
                  </div>
                </div>
                <div class="card-body">
                  <div class="card-title" :title="item.title || ''">{{ item.title || '无标题' }}</div>
                  <div v-if="getLastTagList(item).length" class="card-tags-scroll">
                    <span v-for="(tag, tIdx) in getLastTagList(item)" :key="`${tag}-${tIdx}`" class="card-tag">
                      {{ tag }}
                    </span>
                  </div>
                  <div class="card-meta">
                    <t-icon name="time" size="14px" />
                    <span>{{ formatPublishedAt(item.publishedAt) }}</span>
                  </div>
                  <div class="card-stats">
                    <span class="card-stat" title="点赞"><t-icon name="thumb-up" size="12px" />{{ formatStatCount(getLikeCount(item)) }}</span>
                    <span class="card-stat" title="转发"><t-icon name="share" size="12px" />{{ formatStatCount(getShareCount(item)) }}</span>
                    <span class="card-stat" title="收藏"><t-icon name="star" size="12px" />{{ formatStatCount(getFavoriteCount(item)) }}</span>
                    <span class="card-stat" title="评论"><t-icon name="chat" size="12px" />{{ formatStatCount(getCommentCount(item)) }}</span>
                  </div>
                  <div class="card-footer-row">
                    <div class="card-org" :title="item.publisherName || ''">
                      <t-icon name="wallet" size="14px" />
                      <span>{{ item.publisherName || '--' }}</span>
                    </div>
                    <div class="card-risk">
                      <span class="risk-dot risk-dot--ok"></span>
                      <span class="risk-text">展示中</span>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </div>
          <!-- 分页 -->
          <div v-if="total > 0 && cardList.length > 0" class="pagination-wrapper">
            <t-pagination
              :model-value="currentPage"
              :total="total"
              :page-size="effectivePageSize"
              :show-sizer="!isXiaohongshu"
              :page-size-options="isXiaohongshu ? [10] : [8, 16, 24, 32]"
              :max-page-btn="7"
              :show-jumper="true"
              @change="handlePageChange"
              @page-size-change="handlePageSizeChange"
            />
          </div>
        </div>

        <!-- 详情抽屉 -->
        <t-drawer
          v-model:visible="detailVisible"
          placement="right"
          size="70%"
          :footer="false"
          :class="{ 'detail-drawer-wrap--ant-wechat': isDetailAntOrWechat }"
        >
          <template #header>
            <div class="detail-drawer-header" v-if="detailMain">
              <div class="detail-drawer-header-left">
                <div class="detail-drawer-header-title" :title="detailMain.title || '--'">
                  {{ detailMain.title || '无标题' }}
                </div>
                <div class="detail-drawer-header-meta">
                  <span class="detail-drawer-header-org">
                    <span class="detail-drawer-org-dot"></span>
                    {{ detailMain.publisherName || '--' }}
                  </span>
                  <span class="detail-drawer-header-channel">
                    <img
                      v-if="getPlatformIcon(detailMain.platform || filterForm.platform)"
                      :src="getPlatformIcon(detailMain.platform || filterForm.platform)"
                      :alt="getPlatformLabel(detailMain.platform || filterForm.platform)"
                      class="detail-drawer-channel-icon"
                    />
                    <t-icon v-else name="file" size="14px" />
                    <span>{{ getPlatformLabel(detailMain.platform || filterForm.platform) }}</span>
                  </span>
                </div>
              </div>
              <div class="detail-drawer-header-actions">
                <t-button variant="outline" size="small" @click="handleDownloadSource">
                  <t-icon name="download" size="16px" />
                  下载源文件
                </t-button>
                <t-button variant="outline" size="small" @click="handleCopyLink">
                  <t-icon name="link" size="16px" />
                  复制链接
                </t-button>
              </div>
            </div>
            <div class="detail-drawer-header" v-else>
              <div class="detail-drawer-header-title">素材详情</div>
            </div>
          </template>
          <div class="detail-drawer" :class="{ 'detail-drawer--ant-wechat': isDetailAntOrWechat }">
            <template v-if="detailMain">
              <div class="detail-drawer-split">
                <div class="detail-drawer-media">
                  <!-- 小红书：左图区域内保留多图轮播/视口逻辑 -->
                  <template v-if="isDetailXiaohongshu">
                    <template v-if="detailVideo">
                      <video
                        :src="getDetailVideoSrc(detailVideo)"
                        class="detail-drawer-media-video"
                        controls
                      />
                    </template>
                    <template v-else-if="detailImages.length > 1">
                      <div class="detail-xhs-gallery">
                        <button
                          type="button"
                          class="detail-xhs-arrow detail-xhs-arrow--left"
                          :disabled="detailCurrentImageIndex <= 0"
                          aria-label="上一张"
                          @click="goDetailPrevImage"
                        >
                          <t-icon name="chevron-left" size="24px" />
                        </button>
                        <div class="detail-xhs-viewport">
                          <div class="detail-xhs-full">
                            <transition :name="detailSlideDirection === 'next' ? 'detail-xhs-next' : 'detail-xhs-prev'" mode="out-in">
                              <img
                                :key="detailCurrentImageIndex"
                                :src="getDetailImageSrc(detailImages[detailCurrentImageIndex])"
                                alt=""
                                referrerpolicy="strict-origin-when-cross-origin"
                                class="detail-media-img detail-media-img--xhs"
                                loading="eager"
                              />
                            </transition>
                          </div>
                        </div>
                        <button
                          type="button"
                          class="detail-xhs-arrow detail-xhs-arrow--right"
                          :disabled="detailCurrentImageIndex >= detailImages.length - 1"
                          aria-label="下一张"
                          @click="goDetailNextImage"
                        >
                          <t-icon name="chevron-right" size="24px" />
                        </button>
                        <div class="detail-xhs-gallery-index">
                          {{ detailCurrentImageIndex + 1 }} / {{ detailImages.length }}
                        </div>
                      </div>
                    </template>
                    <template v-else-if="detailImages.length === 1">
                      <div class="detail-xhs-viewport">
                        <div class="detail-xhs-full">
                          <img
                            :src="getDetailImageSrc(detailImages[0])"
                            alt=""
                            referrerpolicy="strict-origin-when-cross-origin"
                            class="detail-media-img detail-media-img--xhs"
                          />
                        </div>
                      </div>
                    </template>
                    <template v-else>
                      <div class="detail-media-empty-tip">暂无图片/视频</div>
                    </template>
                  </template>
                  <!-- 微信公众号：使用 articleList/content 富文本展示 -->
                  <template v-else-if="isDetailWechat && detailWechatHtml">
                    <div class="detail-wechat-content" v-html="detailWechatHtml"></div>
                  </template>
                  <!-- 其它平台：保持原有左图逻辑 -->
                  <template v-else>
                    <template v-if="detailVideo">
                      <video
                        :src="getDetailVideoSrc(detailVideo)"
                        class="detail-drawer-media-video"
                        controls
                      />
                    </template>
                    <template v-else-if="detailImages.length">
                      <img
                        v-for="(it, idx) in detailImages"
                        :key="`img-${idx}`"
                        :src="getDetailImageSrc(it)"
                        alt=""
                        :referrerpolicy="(detailMain.platform || filterForm.platform) === 'xiaohongshu' ? 'strict-origin-when-cross-origin' : 'no-referrer'"
                        class="detail-drawer-media-img"
                      />
                    </template>
                    <div v-else class="detail-media-empty-tip">暂无图片/视频</div>
                  </template>
                </div>
                <div class="detail-drawer-info">
                  <div class="detail-section detail-section--header">
                    <div class="detail-meta">
                      <span>{{ formatPublishedAt(detailMain.publishedAt) }}</span>
                    </div>
                    <div class="detail-id">
                      ID：{{ detailMain.id ?? detailMain.articleId ?? '--' }}
                    </div>
                    <div :class="['detail-summary', { 'detail-summary--full': isDetailXiaohongshu }]" v-if="detailMain.summary">
                      <template v-if="(detailMain.platform || filterForm.platform) === 'wechat'">
                        <div class="detail-summary-rich" v-html="detailMain.summary" />
                      </template>
                      <template v-else>{{ detailMain.summary }}</template>
                    </div>
                  </div>
                  <!-- 传播数据 -->
                  <div class="detail-panel detail-panel--stats" v-if="detailStats.length">
                    <div class="detail-panel-title">
                      <t-icon name="chart" size="16px" />
                      <span>传播数据</span>
                    </div>
                    <div class="detail-stats-grid">
                      <div v-for="s in detailStats" :key="s.key" class="detail-stat-item">
                        <div class="detail-stat-label">{{ s.label }}</div>
                        <div class="detail-stat-value">{{ s.value }}</div>
                      </div>
                    </div>
                  </div>

                  <!-- 基础信息：物料类型 + 产品关联维度的标签（标题/机构/渠道已在头部展示） -->
                  <div class="detail-panel detail-panel--info">
                    <div class="detail-panel-title">
                      <t-icon name="file" size="16px" />
                      <span>基础信息</span>
                    </div>
                    <div class="detail-info-rows">
                      <div class="detail-info-row" v-if="getMaterialTypeLabel(detailMain)">
                        <span class="detail-info-label">物料类型</span>
                        <span class="detail-info-value">{{ getMaterialTypeLabel(detailMain) }}</span>
                      </div>
                      <template v-for="group in detailTagKeyValueGroups" :key="group.dimension">
                        <template v-if="group.dimension === '产品关联'">
                          <div
                            v-for="row in group.rows.filter((r) => r.values.length)"
                            :key="`${group.dimension}-${row.label}`"
                            class="detail-info-row"
                          >
                            <span class="detail-info-label">{{ row.label }}</span>
                            <div class="detail-info-chips">
                              <span
                                v-for="(val, idx) in row.values"
                                :key="idx"
                                class="detail-info-chip"
                              >
                                {{ val }}
                              </span>
                            </div>
                          </div>
                        </template>
                      </template>
                    </div>
                  </div>

                  <!-- 按维度分组的标签：策略定位(物料定位) / 推送时机 / 目标受众 等 -->
                  <div
                    v-for="group in detailTagKeyValueGroups.filter((g) => g.dimension !== '产品关联' && g.rows.some((r) => r.values.length))"
                    :key="group.dimension"
                    class="detail-panel detail-panel--tags"
                  >
                    <div class="detail-panel-title">
                      <t-icon name="time" size="16px" v-if="group.dimension === '推送时机'" />
                      <t-icon name="layers" size="16px" v-else />
                      <span>{{ group.dimension === '物料定位' ? '策略定位' : group.dimension }}</span>
                    </div>
                    <div class="detail-tag-kv-rows">
                      <div
                        v-for="row in group.rows.filter((r) => r.values.length)"
                        :key="row.label"
                        class="detail-tag-kv-row"
                      >
                        <span class="detail-tag-kv-label">{{ row.label }}</span>
                        <div class="detail-tag-kv-chips">
                          <span
                            v-for="(val, idx) in row.values"
                            :key="idx"
                            class="detail-tag-chip"
                          >
                            {{ val }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>
            <template v-else>
              <div class="detail-empty">
                <t-loading :loading="detailLoading" text="加载中..." />
              </div>
            </template>
          </div>
        </t-drawer>
      </main>
  </div>
</template>

<script setup lang="tsx">
import { ref, computed, watch } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import api from '@/api'
import { useFetch } from '@/hooks'
import dayjs from 'dayjs'
import { getCozeFilterSections, getCozeFilterFields } from '@/data/coze-tag-filter'

// 左侧高级筛选折叠状态
const sidebarCollapsed = ref(true)

// 筛选表单（coze 标签维度字段由 getCozeFilterFields 动态生成）
const cozeFieldDefaults = Object.fromEntries(
  getCozeFilterFields().map((f) => [f, [] as string[]])
) as Record<string, string[]>

const filterForm = ref({
  platform: 'xiaohongshu' as string,
  publisherName: '',
  orgList: [] as string[],
  ...cozeFieldDefaults,
})

// 左侧机构搜索关键字
const orgKeyword = ref('')

// 根据关键字过滤机构选项
const filteredPublisherOptions = computed(() => {
  const keyword = orgKeyword.value.trim().toLowerCase()
  const list = publisherOptions.value || []
  if (!keyword) return list
  return list.filter((item: any) => {
    const label = String(item.label || item.name || item.publisherName || '').toLowerCase()
    return label.includes(keyword)
  })
})

// 日期范围（可为 [start, end] 或空，与 publishedAt 筛选对应）
const dateRange = ref<unknown[]>([])

// 发布时间快捷选项（与 publishedAt 筛选一致）
const publishTimePresets = [
  { value: 'today', label: '今天' },
  { value: '7d', label: '近7天' },
  { value: '30d', label: '近30天' },
  { value: 'month', label: '本月' },
]

function getPresetDateRange(preset: string): [string, string] {
  const today = dayjs()
  const start = today.startOf('day')
  switch (preset) {
    case 'today':
      return [start.format('YYYY-MM-DD'), start.format('YYYY-MM-DD')]
    case '7d':
      return [start.subtract(6, 'day').format('YYYY-MM-DD'), today.format('YYYY-MM-DD')]
    case '30d':
      return [start.subtract(29, 'day').format('YYYY-MM-DD'), today.format('YYYY-MM-DD')]
    case 'month':
      return [today.startOf('month').format('YYYY-MM-DD'), today.format('YYYY-MM-DD')]
    default:
      return [start.format('YYYY-MM-DD'), today.format('YYYY-MM-DD')]
  }
}

function isDatePresetActive(presetValue: string): boolean {
  const range = dateRange.value
  if (!range || !Array.isArray(range) || range.length !== 2) return false
  const [pStart, pEnd] = getPresetDateRange(presetValue)
  const start = dayjs(range[0]).format('YYYY-MM-DD')
  const end = dayjs(range[1]).format('YYYY-MM-DD')
  return start === pStart && end === pEnd
}

function applyDatePreset(presetValue: string) {
  dateRange.value = getPresetDateRange(presetValue)
  currentPage.value = 1
  loadContentList()
}

// 分页信息
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

// 数据概览：总条数格式化（千分位）
const totalFormatted = computed(() => Number(total.value || 0).toLocaleString('zh-CN'))

// 是否为蚂蚁财富号/微信公众号（左文右图列表）
const isAntOrWechat = computed(
  () => filterForm.value.platform === 'antfortune' || filterForm.value.platform === 'wechat'
)
// 是否为小红书（每页12个，一行6个，封面 9:16）
const isXiaohongshu = computed(() => filterForm.value.platform === 'xiaohongshu')

// 小红书固定每页 12 条，其他平台用 pageSize
const effectivePageSize = computed(() =>
  filterForm.value.platform === 'xiaohongshu' ? 10 : (Number(pageSize.value) || 8)
)

// 渠道 logo
import logoXhs from '@/assets/logo/小红书.png'
import logoZhifubao from '@/assets/logo/支付宝.png'
import logoWechat from '@/assets/logo/微信.png'

// 渠道选项（仅三平台，无「全部渠道」；默认蚂蚁财富号），小红书放首位
const channelOptions = [
  { value: 'xiaohongshu', label: '小红书', icon: logoXhs },
  { value: 'antfortune', label: '蚂蚁财富号', icon: logoZhifubao },
  { value: 'wechat', label: '微信公众号', icon: logoWechat },
]

// 机构静态名单（来自 txt），用于补全接口未返回的机构
// 其中前几项也可视为“推荐机构”候选
const staticPublisherNames: string[] = [
  '嘉实Alpha嘉油站',
  '广发基金投顾',
  '国泰基金微幸福',
  '富享家',
  '博时投资汇',
  '博时博罗蜜',
  '华宝组合投资',
  '成财号',
  '天弘基金',
  '天弘基金投教基地',
  '天弘基金渠道服务号',
  '天弘基金券商服务',
  '中欧基金',
  '中欧财富APP',
  '中欧财富',
  '兴证全球基金服务通',
  '国投瑞银基金全景',
  '农银汇理资讯',
  '泉果基金',
  '国海富兰克林基金',
  '创金合信固定收益',
  '鑫元基金',
  '华富基金',
  '摩根资产管理',
  '摩根基金洞察',
  '摩根基金通',
  '摩根士丹利基金',
  '摩根士丹利基金财富汇',
  '摩根士丹利 Morgan Stanley',
  '泉果视点',
  '汇安基金',
  '汇安的视界',
  '申万菱信基金',
  '申万菱信渠道服务',
  '申小顾',
  '汇添富基金财富号',
  '华富基金财富号',
  '银河基金',
  '国泰基金',
  '景顺长城基金',
  '泉果基金财富号',
  '交银基金财富号',
  '中银基金财富号',
  '浦银安盛基金财富号',
  '中银基金',
  '红色火箭指数基金投资',
  '国海富兰克林财富号',
  '泉果基金',
  '创金合信基金财富号',
  '招商基金',
  '天弘指数基金',
  '兴全基金财富号',
  '华夏基金财富号',
  '易方达基金财富号',
  '申万菱信基金财富号',
  '华宝基金财富号',
  '工银瑞信基金财富号',
  '广发基金财富号',
  '鑫元基金财富号',
  '泰康基金',
  '永赢基金财富号',
  '银华基金财富号',
  '国投瑞银基金财富号',
  '农银汇理基金财富号',
  '南方基金',
  '华夏基金香港',
  '华夏REITs',
  '华夏智能之心',
  '易方达微理财',
  '易方达易服务',
  '易方达微资讯',
  '小达养基笔记',
  '易知道',
  '易方达指数通',
  '易方达香港',
  '华泰柏瑞基金',
  '华泰柏瑞微理财',
  '华泰柏瑞指数投资',
  '南方基金',
  '司南投顾',
  '南方基金投教基地',
  '南方养基通',
  '了不起的ETF',
  '嘉实基金',
  '嘉实理财嘉',
  '嘉实REITs',
  '嘉实资管嘉',
  '嘉实理财研修院',
  '嘉实财富投顾',
  '广发基金',
  '广发微管家',
  '华安基金财富号',
  '广发基金木棉花',
  '廣發國際',
  '浦银安盛微理财',
  '创金合信基金',
  '创金运营服务',
  '创金资产',
  '创金多元资产',
  '睿远基金',
  '睿远FUND',
  '睿远基金投教基地',
  '鑫元基金鑫领航',
  '鑫元基金微理财',
  '泰康基金',
  '华富基金微理财',
  '南方基金微视界',
  '嘉实基金HARVEST FUND',
  '建信基金',
  '交银施罗德基金',
  '招商基金蛇口租赁住房REIT',
  '汇添富添富会',
  '华夏目标盈',
  '易方达责任投资',
  '汇添富指数投资',
  '农银汇理基金',
  '鹏华资产',
  '鹏华REITs',
  '永赢基金',
  '永赢基金微讯',
  '永赢渠道服务',
  '兴证全球基金',
  '兴证全球基金微理财',
  '兴证全球投顾',
  '民生加银基金',
  '民生加银资讯',
  '国投瑞银基金',
  '国投瑞银基金投教基地',
  '国投瑞银销售服务号',
  '浦银安盛基金',
  '添富理财',
  '国海富兰克林基金微管家',
  '银华基金',
  '指数圈',
  '上银基金管理有限公司',
  '上银基金',
  '上银基金固收研究',
  '银河基金',
  '银河基金管理有限公司',
  '银河基金渠道服务',
  '兴华基金',
  '兴华基金微管家',
  '华夏基金财富家',
  '华夏百晓生',
  '易方达科创板50ETF',
  '银华固收交易',
  '泰康基金',
  '华安基金安大喵',
  '国联基金',
  '大成小爱-大成基金',
  '银华基金',
  '景顺长城ETF',
  '鹏华基金',
  '浦银安盛基金',
  '鑫元基金',
  '国寿安保基金',
  '国投瑞银基金',
  '中欧基金',
  '富国基金帮你投',
  '平安基金',
  '嘉实基金',
  '广发基金',
  '华富基金',
  '永赢基金',
  '申万菱信基金',
  '海富通基金',
  '国泰基金财富号',
  '广发基金指数投资',
  '汇添富投顾',
  '海富通基金微服务',
  '景顺长城基金',
  '华泰柏瑞基金',
  '大成基金',
  '华夏基金',
  '创金合信基金',
  '兴业基金',
  '汇添富基金',
  '博时基金',
  '易方达基金',
  '摩根基金',
  '上银基金',
  '汇安基金',
  '广发基金EASY ETF',
  '富国基金',
  '富国基金财富号',
  '博时基金财富号',
  '汇安基金财富号',
  '招商基金财富号',
  '景顺长城基金财富号',
  '嘉实基金财富号',
  '大成基金财富号',
  '天弘基金财富号',
  '鹏华基金财富号',
  '国联安基金财富号',
  '摩根士丹利基金财富号',
  '建信基金财富号',
  '华泰柏瑞基金财富号',
  '南方基金财富号',
  '华夏ETF',
  '华夏基金机构服务',
  '国泰基金',
  'ETF和LOF圈',
  '富国基金微管家',
  '富国基金',
  '富国星投顾',
  '量化级掌柜',
  '博时基金',
  '博時國際',
  '投资知识1号事务所',
  '博时基金投教基地',
  '博时财富',
  '华宝基金',
  '华宝基金订阅号',
  '华宝好基汇',
  '工银瑞信基金',
  '工银微财富',
  '工银瑞信投教研习社',
  '建信理财',
  '建信投顾',
  '建信小V',
  '招商基金',
  '招商基金微讯',
  '招商基金渠道服务号',
  '招商基金招财乐投顾',
  '招商基金量化投资',
  '汇添富基金',
  '汇添富基金CUAM',
  '添富小微',
  '华夏基金',
  '添富赢家',
  '银华市场',
  '银华理财家',
  '银华基金通',
  '华安基金',
  '华安基金投资助手',
  '华安ETF',
  '华安能量包',
  '景顺长城基金投顾',
  '小景爱基金',
  'HeyETF',
  '大成基金',
  '欧耶OhYeah',
  '中欧财富投顾',
  '平安基金',
  '平安基金微视界',
  '平安好基荟',
  '兴业基金',
  '海富通交大安泰投教基地',
  '国寿安保基金',
  '国寿安保资讯',
  '国寿安保之窗',
  '中银基金',
  '中银基金管理有限公司',
  '中银基金渠道服务',
  '鹏华基金',
  '鹏华基金鹏友会',
  '鹏华基金VIP服务',
  '鹏华A加钱包',
]

// 左侧高级筛选：监控机构 + 按 coze_tag_list.csv 生成的标签维度
type FilterOption = { label: string; value: string }
type FilterGroup =
  | { id: string; type: 'orgChannel' }
  | { id: string; type: 'multi'; title: string; field: string; options: FilterOption[] }

type FilterSection = {
  id: string
  title: string
  defaultOpen?: boolean
  groups: FilterGroup[]
}

const filterAccordionData = computed<FilterSection[]>(() => {
  const org: FilterSection = {
    id: 'orgChannel',
    title: '监控机构与渠道',
    defaultOpen: true,
    groups: [{ id: 'orgChannel-inner', type: 'orgChannel' }],
  }
  const cozeSections: FilterSection[] = getCozeFilterSections().map((sec) => ({
    id: sec.id,
    title: sec.title,
    groups: [{ id: sec.id, type: 'multi' as const, title: sec.title, field: sec.field, options: sec.options }],
  }))
  return [org, ...cozeSections]
})

const activeFilterSections = ref<Set<string>>(new Set(['orgChannel']))

watch(
  () => sidebarCollapsed.value,
  (collapsed) => {
    if (collapsed) return
    const list = filterAccordionData.value
    const def = list.find((x) => x.defaultOpen)?.id || list[0]?.id || 'orgChannel'
    activeFilterSections.value = new Set([def])
  },
  { immediate: true },
)

function toggleFilterSection(id: string) {
  const next = new Set(activeFilterSections.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  activeFilterSections.value = next
}

function isFilterSectionOpen(id: string) {
  return activeFilterSections.value.has(id)
}

function expandSidebarAndOpenSection(id: string) {
  sidebarCollapsed.value = false
  activeFilterSections.value = new Set([...activeFilterSections.value, id])
}

function getSingleFieldValue(field: keyof typeof filterForm.value) {
  return (filterForm.value as any)[field]
}

function setSingleFieldValue(field: keyof typeof filterForm.value, v: string) {
  ;(filterForm.value as any)[field] = v
  handleFilterChange()
}

function isMultiSelected(field: string, v: string): boolean {
  const cur = (filterForm.value as any)[field]
  return Array.isArray(cur) ? cur.includes(v) : false
}

function toggleMultiFieldValue(field: string, v: string) {
  const cur = (filterForm.value as any)[field]
  const next = Array.isArray(cur) ? [...cur] : []
  const idx = next.indexOf(v)
  if (idx >= 0) next.splice(idx, 1)
  else next.push(v)
  ;(filterForm.value as any)[field] = next
  handleFilterChange()
}

function toggleOrgPublisher(v: string) {
  const cur = filterForm.value.orgList || []
  const next = Array.isArray(cur) ? [...cur] : []
  const idx = next.indexOf(v)
  if (idx >= 0) next.splice(idx, 1)
  else next.push(v)
  filterForm.value.orgList = next
  handleOrgChange()
}

const selectedPublisherOptions = computed(() => {
  const all = publisherOptions.value || []
  const selected = new Set(filterForm.value.orgList || [])
  return all.filter((item: any) => selected.has(item.value))
})

// 推荐机构：可以简单取静态名单前若干条，或后续按热度调整
const corePublisherOptions = computed(() => {
  const all = publisherOptions.value || []
  if (!all.length) return []
  const coreNames = staticPublisherNames.slice(0, 5) // 先取前 5 个作为推荐
  const coreSet = new Set(coreNames)
  const core = all.filter((item: any) => coreSet.has(String(item.value || '')))
  return core.length ? core.slice(0, 5) : all.slice(0, 5)
})

// 分类字段（你给的所有类型）：用于角标展示
const contentCarrierOptions = [
  { value: 'multi_image', label: '多图' },
  { value: 'single_image', label: '单图' },
  { value: 'text_only', label: '纯文字' },
  { value: 'video_only', label: '视频' },
  { value: 'banner', label: '横幅' },
  { value: 'long_image', label: '长图' },
]

// 机构选项
const publisherOptions = ref([])

// 卡片列表数据
const cardList = ref([])

// 请求锁，防止重复调用
const isLoading = ref(false)
let fetchSeq = 0

// 列表接口使用 articleList（详情通过 articleId 查询）
const { dataLoading, remoteData: getArticleList } = useFetch(api.query.articleList)

// 获取机构列表
const { remoteData: getPublisherList } = useFetch(api.query.publisherList)
// 通过 articleId 获取素材详情（封面/类型等）
const { remoteData: getContentDetail } = useFetch(api.query.contentList)

// 格式化数字
const formatNumber = (num: number | string) => {
  if (!num) return '0'
  const n = typeof num === 'string' ? parseInt(num) : num
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1)}k`
  }
  return String(n)
}

// 获取缩略图URL（接口返回存储位置 storagePath/storageUrl/url 等）
const getThumbnailUrl = (item: any) => {
  return (
    item.thumbnail ||
    item.coverImage ||
    item.cover ||
    item.image ||
    item.thumbnailPath ||
    item.storageBucket ||
    item.storageUrl ||
    item.storagePath ||
    item.url ||
    item.fileUrl ||
    ''
  )
}

// 右上角角标：使用分类字段 contentCarrier 转中文
const getMediaTypeBadge = (item: any) => {
  const carrier = String(item?.contentCarrier || '').toLowerCase()
  const found = contentCarrierOptions.find((x) => x.value === carrier)
  return found?.label || (carrier ? carrier : '--')
}

// 详情基础信息：平台渠道中文
const getPlatformLabel = (platform: string) => {
  const ch = channelOptions.find((x) => x.value === platform)
  return ch?.label || platform || '--'
}

// 平台渠道 logo
const getPlatformIcon = (platform: string) => {
  const ch = channelOptions.find((x) => x.value === platform)
  return ch?.icon || ''
}

// 详情基础信息：物料类型
const getMaterialTypeLabel = (item: any) => {
  const label = getMediaTypeBadge(item)
  return label && label !== '--' ? label : ''
}

// 获取详情 sourceUrl（articleList 接口返回）
const getDetailSourceUrl = (item: any) => {
  return item?.sourceUrl ?? item?.source_url ?? ''
}

// 复制链接
const handleCopyLink = async () => {
  const url = getDetailSourceUrl(detailMain.value)
  if (!url) {
    MessagePlugin.warning('暂无链接')
    return
  }
  try {
    await navigator.clipboard.writeText(url)
    MessagePlugin.success('链接已复制')
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = url
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      MessagePlugin.success('链接已复制')
    } catch {
      MessagePlugin.error('复制失败')
    }
  }
}

// 下载源文件
const handleDownloadSource = () => {
  const url = getDetailSourceUrl(detailMain.value)
  if (!url) {
    MessagePlugin.warning('暂无链接')
    return
  }
  const a = document.createElement('a')
  a.href = url
  a.download = ''
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  MessagePlugin.success('已打开源链接')
}

const isLongImage = (item: any) => String(item?.contentCarrier || '').toLowerCase() === 'long_image'

const getLastTagList = (item: any): string[] => {
  const raw =
    item?.lastTagList ??
    item?.last_tag_list ??
    item?.lastTaglist ??
    item?.last_tagList ??
    item?.tagList ??
    item?.tag_list

  if (!raw) return []
  if (Array.isArray(raw)) return raw.filter(Boolean).map((x) => String(x))
  if (typeof raw === 'string') {
    const s = raw.trim()
    if (!s) return []
    try {
      const parsed = JSON.parse(s)
      if (Array.isArray(parsed)) return parsed.filter(Boolean).map((x) => String(x))
    } catch {
      // ignore
    }
    return s.split(/[,，]/g).map((x) => x.trim()).filter(Boolean)
  }
  return []
}

const formatPublishedAt = (value: any) => {
  if (!value) return '--'
  const d = dayjs(value)
  return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : String(value)
}

// 蚂蚁/公众号列表用短日期 MM-DD
const formatPublishedAtShort = (value: any) => {
  if (!value) return '--'
  const d = dayjs(value)
  return d.isValid() ? d.format('MM-DD') : '--'
}

// 评论数展示（接口无则 0）
const getCommentCount = (item: any) => Number(item?.commentCount ?? item?.comment_count ?? 0)
// 点赞 / 转发 / 收藏（后续接接口）
const getLikeCount = (item: any) => Number(item?.likeCount ?? item?.like_count ?? 0)
const getShareCount = (item: any) => Number(item?.shareCount ?? item?.share_count ?? 0)
const getFavoriteCount = (item: any) => Number(item?.favoriteCount ?? item?.favorite_count ?? item?.collectCount ?? item?.collect_count ?? 0)

// 列表统计数字格式化（过万显示 1.2w，过千显示 1.2k）
function formatStatCount(n: number): string {
  const num = Number(n) || 0
  if (num >= 10000) return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}w`
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`
  return String(num)
}

const getSummary = (value: any) => {
  if (!value) return ''
  const str = String(value)
  return str.length > 40 ? `${str.slice(0, 40)}...` : str
}

// 抽屉详情
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailList = ref<any[]>([])
/** 接口无图/空列表时，用点击的列表项兜底，保证详情页仍能展示标题等信息 */
const detailFallbackMain = ref<any>(null)
const detailMain = computed(() => detailList.value[0] ?? detailFallbackMain.value ?? null)

type RawTagItem = {
  tag_type?: string
  tag_class1?: string
  tag_class2?: string
  tag_class3?: string
  tag_class4?: string
  tag_dimension?: string
}

type DetailDimTag = { key: string; text: string; fullPath: string }
type DetailDimensionGroup = { dimension: string; tags: DetailDimTag[] }
type DetailTypeTag = { key: string; text: string; fullPath: string; dimension?: string }
type DetailTypeGroup = { type: string; tags: DetailTypeTag[] }

const parseTagList = (raw: any): RawTagItem[] => {
  if (!raw) return []
  if (Array.isArray(raw)) return raw as RawTagItem[]
  if (typeof raw === 'string') {
    const s = raw.trim()
    if (!s) return []
    try {
      const parsed = JSON.parse(s)
      return Array.isArray(parsed) ? (parsed as RawTagItem[]) : []
    } catch {
      return []
    }
  }
  return []
}

const detailDimensionGroups = computed<DetailDimensionGroup[]>(() => {
  const main = detailMain.value
  const raw = main?.tagList ?? main?.tag_list
  const list = parseTagList(raw)
  if (!list.length) return []

  const groups = new Map<string, DetailDimTag[]>()
  list.forEach((t) => {
    const c1 = String(t?.tag_class1 || '').trim()
    const c2 = String(t?.tag_class2 || '').trim()
    const c3 = String(t?.tag_class3 || '').trim()
    const c4 = String(t?.tag_class4 || '').trim()
    const dim = String(t?.tag_dimension || '').trim() || '其它'

    const pathParts = [c1, c2, c3, c4].filter(Boolean)
    if (!pathParts.length) return

    // 固化逻辑：按“分组维度 tag_dimension”聚合；取最末级有效节点为标签本体
    const leaf = pathParts[pathParts.length - 1]
    const fullPath = [dim ? `分组：${dim}` : '', ...pathParts].filter(Boolean).join(' › ')
    const key = `${dim}|${pathParts.join('/')}`
    const tag: DetailDimTag = { key, text: leaf, fullPath }

    const arr = groups.get(dim) || []
    arr.push(tag)
    groups.set(dim, arr)
  })

  return Array.from(groups.entries()).map(([dimension, tags]) => {
    const uniq = new Map<string, DetailDimTag>()
    tags.forEach((it) => uniq.set(it.key, it))
    return { dimension, tags: Array.from(uniq.values()) }
  })
})

const detailTypeGroups = computed<DetailTypeGroup[]>(() => {
  const main = detailMain.value
  const raw = main?.tagList ?? main?.tag_list
  const list = parseTagList(raw)
  if (!list.length) return []

  const map = new Map<string, DetailTypeTag[]>()

  list.forEach((t) => {
    const type = String(t?.tag_type || '').trim() || '其他'
    const c1 = String(t?.tag_class1 || '').trim()
    const c2 = String(t?.tag_class2 || '').trim()
    const c3 = String(t?.tag_class3 || '').trim()
    const c4 = String(t?.tag_class4 || '').trim()
    const dim = String(t?.tag_dimension || '').trim()

    const pathParts = [c1, c2, c3, c4].filter(Boolean)
    if (!pathParts.length) return

    const leaf = pathParts[pathParts.length - 1]
    const fullPath = [type, dim, ...pathParts].filter(Boolean).join(' › ')
    const key = `${type}|${dim}|${pathParts.join('/')}`
    const tag: DetailTypeTag = { key, text: leaf, fullPath, dimension: dim || undefined }

    const arr = map.get(type) || []
    arr.push(tag)
    map.set(type, arr)
  })

  return Array.from(map.entries())
    .map(([type, tags]) => {
      const uniq = new Map<string, DetailTypeTag>()
      tags.forEach((t) => uniq.set(t.key, t))
      return { type, tags: Array.from(uniq.values()) }
    })
    .filter((g) => g.tags.length)
})

// 按 tag_dimension 分组，每行 key=tag_class1，values=叶子路径（tag_class2/3/4 拼接），用于仿照图片的 key-value + 灰色 chip 展示
type DetailTagKeyValueRow = { label: string; values: string[] }
type DetailTagKeyValueGroup = { dimension: string; rows: DetailTagKeyValueRow[] }

const detailTagKeyValueGroups = computed<DetailTagKeyValueGroup[]>(() => {
  const main = detailMain.value
  const raw = main?.tagList ?? main?.tag_list
  const list = parseTagList(raw)
  if (!list.length) return []

  // 按 dimension -> label -> values 聚合
  const dimMap = new Map<string, Map<string, Set<string>>>()

  list.forEach((t) => {
    const c1 = String(t?.tag_class1 || '').trim()
    const c2 = String(t?.tag_class2 || '').trim()
    const c3 = String(t?.tag_class3 || '').trim()
    const c4 = String(t?.tag_class4 || '').trim()
    const dim = String(t?.tag_dimension || '').trim() || '其它'

    const pathParts = [c2, c3, c4].filter(Boolean)
    const value = pathParts.length ? pathParts.join(' / ') : c1 || ''

    if (!c1 && !value) return

    const label = c1 || dim
    let labelMap = dimMap.get(dim)
    if (!labelMap) {
      labelMap = new Map()
      dimMap.set(dim, labelMap)
    }
    let values = labelMap.get(label)
    if (!values) {
      values = new Set()
      labelMap.set(label, values)
    }
    if (value) values.add(value)
  })

  return Array.from(dimMap.entries())
    .map(([dimension, labelMap]) => ({
      dimension,
      rows: Array.from(labelMap.entries()).map(([label, values]) => ({
        label,
        values: Array.from(values).filter(Boolean),
      })),
    }))
    .filter((g) => g.rows.length)
})

type DetailStat = { key: string; label: string; value: string }

const getViewCount = (item: any) => Number(item?.viewCount ?? item?.view_count ?? item?.playCount ?? item?.play_count ?? 0)

const detailStats = computed<DetailStat[]>(() => {
  const main = detailMain.value
  if (!main) return []

  const stats: DetailStat[] = []
  const view = getViewCount(main)
  const like = getLikeCount(main)
  const share = getShareCount(main)
  const favorite = getFavoriteCount(main)
  const comment = getCommentCount(main)

  if (view > 0) stats.push({ key: 'view', label: '浏览量', value: formatStatCount(view) })
  if (like > 0) stats.push({ key: 'like', label: '点赞数', value: formatStatCount(like) })
  if (share > 0) stats.push({ key: 'share', label: '转发数', value: formatStatCount(share) })
  if (favorite > 0) stats.push({ key: 'favorite', label: '收藏数', value: formatStatCount(favorite) })
  if (comment > 0) stats.push({ key: 'comment', label: '评论数', value: formatStatCount(comment) })

  return stats
})

// 小红书详情：多图时当前展示的图片下标
const detailCurrentImageIndex = ref(0)
// 小红书详情：多图切换方向，用于左右滑动动效
const detailSlideDirection = ref<'next' | 'prev'>('next')
// 详情是否来自小红书（用于详情区多图箭头切换、视频比例适配）
const isDetailXiaohongshu = computed(
  () => (detailMain.value?.platform || filterForm.value.platform) === 'xiaohongshu'
)
// 详情是否来自微信公众号
const isDetailWechat = computed(
  () => (detailMain.value?.platform || filterForm.value.platform) === 'wechat'
)
// 详情是否来自蚂蚁财富号/微信公众号（左图右文布局）
const isDetailAntOrWechat = computed(() => {
  const p = detailMain.value?.platform || filterForm.value.platform
  return p === 'antfortune' || p === 'wechat'
})

const detailVideo = computed(() => {
  const list = (detailList.value || []).filter((it) => !!it)
  const videos = list.filter((it) => {
    const src = String(it.storagePath || it.storageUrl || it.url || '').toLowerCase()
    return src.endsWith('.mp4')
  })
  return videos.length ? videos[videos.length - 1] : null
})

const detailImages = computed(() => {
  const list = (detailList.value || []).filter((it) => !!it)
  const imageItems = list
    .map((it, idx) => ({ it, idx }))
    .filter(({ it }) => {
      const src = String(it.storagePath || it.storageUrl || it.url || '').toLowerCase()
      return !src.endsWith('.mp4')
    })
  const platform = detailMain.value?.platform || filterForm.value.platform
  // 单图：只展示这一张（封面）
  if (imageItems.length <= 1) {
    return imageItems.map(({ it }) => it)
  }
  // 多图：微信公众号详情需展示列表页的那一页（首图），其余平台不展示首图避免与列表封面重复
  if (platform === 'wechat') {
    return imageItems.map(({ it }) => it)
  }
  return imageItems.filter((_, i) => i > 0).map(({ it }) => it)
})

const getDetailImageSrc = (it: any) => {
  if (!it) return ''
  return (
    it.thumbnailPath ||
    it.storageBucket ||
    it.storagePath ||
    it.storageUrl ||
    it.url ||
    ''
  )
}

const getDetailVideoSrc = (it: any) => {
  if (!it) return ''
  return String(it.storagePath || it.storageUrl || it.url || '')
}

const detailWechatHtml = computed(() => {
  const main = detailMain.value
  const fallback = detailFallbackMain.value
  return (
    (main && (main.description || main.content)) ||
    (fallback && (fallback.description || fallback.content)) ||
    ''
  )
})

// 预加载详情图相邻张，减少箭头切换卡顿
function preloadDetailAdjacentImages() {
  const list = detailImages.value
  const i = detailCurrentImageIndex.value
  if (!Array.isArray(list) || list.length === 0) return
  const urls: string[] = []
  if (i > 0) urls.push(getDetailImageSrc(list[i - 1]))
  if (i < list.length - 1) urls.push(getDetailImageSrc(list[i + 1]))
  urls.forEach((url) => {
    if (!url) return
    const img = new Image()
    img.src = url
  })
}

// 等目标图加载完成后再切换，避免未加载时高度塌陷导致下方文字跳动
function goDetailPrevImage() {
  const list = detailImages.value
  const i = detailCurrentImageIndex.value
  if (!Array.isArray(list) || i <= 0) return
  const nextIndex = i - 1
  detailSlideDirection.value = 'prev'
  const url = getDetailImageSrc(list[nextIndex])
  if (!url) {
    detailCurrentImageIndex.value = nextIndex
    preloadDetailAdjacentImages()
    return
  }
  const img = new Image()
  const fallback = setTimeout(() => {
    detailCurrentImageIndex.value = nextIndex
    preloadDetailAdjacentImages()
  }, 3000)
  img.onload = img.onerror = () => {
    clearTimeout(fallback)
    detailCurrentImageIndex.value = nextIndex
    preloadDetailAdjacentImages()
  }
  img.src = url
}

function goDetailNextImage() {
  const list = detailImages.value
  const i = detailCurrentImageIndex.value
  if (!Array.isArray(list) || i >= list.length - 1) return
  const nextIndex = i + 1
  detailSlideDirection.value = 'next'
  const url = getDetailImageSrc(list[nextIndex])
  if (!url) {
    detailCurrentImageIndex.value = nextIndex
    preloadDetailAdjacentImages()
    return
  }
  const img = new Image()
  const fallback = setTimeout(() => {
    detailCurrentImageIndex.value = nextIndex
    preloadDetailAdjacentImages()
  }, 3000)
  img.onload = img.onerror = () => {
    clearTimeout(fallback)
    detailCurrentImageIndex.value = nextIndex
    preloadDetailAdjacentImages()
  }
  img.src = url
}

// 多图详情打开或下标变化时预加载相邻图
watch(
  [detailImages, detailCurrentImageIndex],
  () => {
    if (detailImages.value.length > 1) preloadDetailAdjacentImages()
  },
  { immediate: true }
)

const handlePreview = async (item: any) => {
  const articleId = item?.articleId ?? item?.id ?? ''
  // 先打开抽屉并用当前列表项兜底，无 articleId 也能看到标题等信息
  detailVisible.value = true
  detailLoading.value = true
  detailFallbackMain.value = item ? { ...item } : null
  detailList.value = []
  detailCurrentImageIndex.value = 0

  if (!articleId) {
    detailLoading.value = false
    return
  }

  const params = {
    channel: 'huitianfu',
    pageNum: 1,
    pageSize: 10,
    articleId,
  }

  await getContentDetail(params, (res: any) => {
    const data = res?.data?.data ?? res?.data?.body ?? res?.data ?? res?.body ?? res
    const list = data?.list ?? data?.records ?? data?.items ?? []
    detailList.value = Array.isArray(list) ? list : []
    detailCurrentImageIndex.value = 0
  })
  detailLoading.value = false
}

// 当前页封面缓存，避免重复请求
const thumbCache = shallowRef(new Map<string, { cover: string; mediaType?: string }>())

// 根据 articleId 用 contentList 补充封面/类型（每页8条，做并发拉取）
const enrichArticlesWithContentList = async (items: any[]) => {
  const targets = items
    .filter((it) => it?.articleId)
    .map((it) => String(it.articleId))

  const uniqueIds = Array.from(new Set(targets))
  if (!uniqueIds.length) return

  await Promise.allSettled(
    uniqueIds.map(async (articleId) => {
      if (thumbCache.value.has(articleId)) return
      const params = {
        channel: 'huitianfu',
        pageNum: 1,
        pageSize: 10,
        articleId,
      }
      await getContentDetail(params, (res: any) => {
        const data = res?.data?.data || res?.data?.body || res?.data || res?.body || res
        const list = data?.list || data?.records || data?.items || []
        const first = Array.isArray(list) && list.length ? list[0] : undefined
        if (!first) return
        const cover =
          first.thumbnailPath ||
          first.storageBucket ||
          first.storagePath ||
          first.storageUrl ||
          first.url ||
          ''
        const mediaType = first.mediaType || first.materialType || first.format || first.type
        thumbCache.value.set(articleId, { cover, mediaType })
      })
    }),
  )

  // 回填到当前页列表（不覆盖 articleList 自带的封面）
  items.forEach((it) => {
    const articleId = it?.articleId ? String(it.articleId) : ''
    if (!articleId) return
    const cached = thumbCache.value.get(articleId)
    if (!cached) return
    if (!it.coverImage && cached.cover) it.coverImage = cached.cover
    if (!it.materialType && cached.mediaType) it.materialType = cached.mediaType
  })
}

// 处理筛选变化
const handleFilterChange = () => {
  // 重置到第一页
  currentPage.value = 1
  // 加载数据（不重置total，让接口返回新的total值）
  loadContentList()
}

// 顶部平台 Tab 切换（v-model 已更新 platform，此处只触发刷新）
const handlePlatformTabChange = () => {
  handleFilterChange()
}

// 左侧机构多选变化
const handleOrgChange = () => {
  // 多选机构也视为一次筛选变化
  handleFilterChange()
}

// 处理日期范围变化
const handleDateRangeChange = (value: any) => {
  dateRange.value = value || []
  // 重置到第一页
  currentPage.value = 1
  // 加载数据（不重置total，让接口返回新的total值）
  loadContentList()
}

// 处理页码变化 - TDesign 的 @change 传入的是 PageInfo 对象 { current, previous, pageSize }，不是数字
const handlePageChange = (pageInfo: { current: number; previous?: number; pageSize?: number }) => {
  const page = pageInfo?.current ?? 1
  currentPage.value = page
  if (pageInfo?.pageSize) {
    pageSize.value = pageInfo.pageSize
  }
  loadContentList()
}

// 处理每页数量变化
const handlePageSizeChange = (newPageSize: number) => {
  pageSize.value = newPageSize
  currentPage.value = 1
  // 加载数据（不重置total，让接口返回新的total值）
  loadContentList()
}

// 清空左侧所有筛选
const handleResetAllFilters = () => {
  filterForm.value.platform = 'xiaohongshu'
  filterForm.value.publisherName = ''
  filterForm.value.orgList = []
  for (const f of getCozeFilterFields()) {
    ;(filterForm.value as any)[f] = []
  }
  dateRange.value = []
  currentPage.value = 1
  loadContentList()
}

// 加载文章列表（articleList）
const loadContentList = async () => {
  // 允许快速切换筛选/分页：用序号忽略过期响应
  fetchSeq += 1
  const seq = fetchSeq
  
  // 获取当前页码，确保在请求过程中不会被改变
  const requestPageNum = Number(currentPage.value) || 1
  
  // 如果页码无效，重置为1
  if (requestPageNum < 1) {
    console.warn('页码无效，重置为1:', requestPageNum)
    currentPage.value = 1
    return
  }
  
  isLoading.value = true
  // 先清空数据，避免重复
  cardList.value = []
  
  // 确保参数是数字类型，使用固定的页码值
  const params: any = {
    pageNum: requestPageNum,
    pageSize: filterForm.value.platform === 'xiaohongshu' ? 10 : (Number(pageSize.value) || 8),
    channel: 'huitianfu', // 默认渠道，可根据实际情况调整
  }
  
  // 打印请求参数，便于调试
  console.log('=== 开始加载数据 ===')
  console.log('请求参数:', params)
  console.log('当前页码状态:', currentPage.value)
  console.log('请求页码:', requestPageNum)

  // 添加筛选条件 - articleList 接口参数：platform, publisherName, contentCarrier, publishTimeStart/End
  if (filterForm.value.platform && filterForm.value.platform.trim() !== '') {
    params.platform = filterForm.value.platform.trim()
  }
  // 机构多选：并集（OR），多个机构用 | 分隔，后端需支持多值 OR 查询
  if (Array.isArray(filterForm.value.orgList) && filterForm.value.orgList.length > 0) {
    params.publisherName = filterForm.value.orgList.join('|')
  } else if (filterForm.value.publisherName && filterForm.value.publisherName.trim() !== '') {
    params.publisherName = filterForm.value.publisherName.trim()
  }
  // 标签筛选（coze 维度）：多选标签为并集 OR，逗号分隔
  const selectedTagIds: string[] = []
  for (const f of getCozeFilterFields()) {
    const arr = (filterForm.value as any)[f]
    if (Array.isArray(arr)) selectedTagIds.push(...arr)
  }
  if (selectedTagIds.length > 0) {
    params.tag = [...new Set(selectedTagIds)].join(',')
  }
  if (dateRange.value && Array.isArray(dateRange.value) && dateRange.value.length === 2) {
    let startDate = dayjs(dateRange.value[0])
    let endDate = dayjs(dateRange.value[1])
    if (startDate.isValid() && endDate.isValid()) {
      if (startDate.isAfter(endDate)) {
        ;[startDate, endDate] = [endDate, startDate]
      }
      params.publishTimeStart = startDate.format('YYYY-MM-DD')
      params.publishTimeEnd = endDate.format('YYYY-MM-DD')
    }
  }

  try {
    await getArticleList(params, (res: any) => {
      try {
        // 如果这次请求已经过期（用户又触发了新请求），直接丢弃结果
        if (seq !== fetchSeq) return
        // 处理返回数据
        let list: any[] = []
        let responseTotal = 0
        
        // 调试：打印响应结构
        console.log('接口响应数据:', res)
        
        // 处理不同的响应数据结构
        if (Array.isArray(res)) {
          // 如果 res 本身就是数组
          list = res
          responseTotal = res.length
        } else if (Array.isArray(res.data)) {
          // 如果 res.data 本身就是数组
          list = res.data
          responseTotal = res.data.length
        } else if (res.data && typeof res.data === 'object') {
          // 如果 res.data 是对象，尝试获取 list 或 records
          if (Array.isArray(res.data.list)) {
            list = res.data.list
            responseTotal = res.data.total || res.data.totalCount || res.data.list.length
          } else if (Array.isArray(res.data.records)) {
            list = res.data.records
            responseTotal = res.data.total || res.data.totalCount || res.data.records.length
          } else if (Array.isArray(res.data.data)) {
            list = res.data.data
            responseTotal = res.data.total || res.data.totalCount || res.data.data.length
          } else if (Array.isArray(res.data.items)) {
            list = res.data.items
            responseTotal = res.data.total || res.data.totalCount || res.data.items.length
          } else {
            // 尝试直接获取total
            responseTotal = res.data.total || res.data.totalCount || 0
          }
        } else if (res.body) {
          // 兼容 res.body 的情况
          if (Array.isArray(res.body)) {
            list = res.body
            responseTotal = res.body.length
          } else if (res.body.list) {
            list = res.body.list
            responseTotal = res.body.total || res.body.totalCount || res.body.list.length
          } else if (res.body.records) {
            list = res.body.records
            responseTotal = res.body.total || res.body.totalCount || res.body.records.length
          }
        }
        
        // 确保 list 是数组
        if (!Array.isArray(list)) {
          console.warn('响应数据不是数组格式:', list)
          list = []
        }
        
        // 映射字段（articleList / 接口四 contentList 均含 publishedAt，统一用于发布时间展示与筛选）
        const mapped = list.map((item: any) => ({
          ...item,
          articleId: item.articleId || item.id,
          id: item.articleId || item.id,
          title: item.title || item.name || '',
          description: item.description || item.content || item.summary || '',
          publishedAt: item.publishedAt || item.publishTime || item.published_at || item.createTime || '',
          coverImage: getThumbnailUrl(item),
          materialTypeName: item.materialTypeName || item.typeName || '',
          publisherName: item.publisherName || item.publisher || '',
          tags: item.tags ? (Array.isArray(item.tags) ? item.tags : item.tags.split(',')) : [],
          keywords: item.keywords || item.tags || '',
          viewCount: item.viewCount || item.view || 0,
          likeCount: item.likeCount || item.like || 0,
          collectCount: item.collectCount || item.collect || 0,
          shareCount: item.shareCount || item.share || 0,
        }))
        cardList.value = mapped

        // 补充封面/类型（用 contentList 按 articleId 查询）
        enrichArticlesWithContentList(cardList.value)
        
        // 更新总数 - 确保是数字类型
        let totalValue = Number(responseTotal) || 0
        
        // 如果total为0但当前页有数据，尝试从其他字段获取或推断
        if (totalValue === 0 && list.length > 0) {
          // 如果当前页数据量等于pageSize，可能还有更多数据
          // 但接口没有返回total，我们无法确定总数，暂时使用当前页数据量
          if (list.length === effectivePageSize.value) {
            console.warn('接口未返回total值，且当前页数据量等于pageSize，无法确定总数，使用当前页数据量')
            totalValue = list.length
          } else {
            // 当前页数据量小于pageSize，说明这是最后一页
            totalValue = list.length
          }
        }
        
        // 确保total是有效的数字，且不小于当前页数据量
        totalValue = Math.max(list.length, Math.floor(totalValue))
        total.value = totalValue
        
        // 确保页码不会被重置（使用请求时的页码）
        // 不要在这里修改 currentPage.value，保持用户选择的页码
        
        console.log(`请求页码: ${params.pageNum}, 当前页码状态: ${currentPage.value}, 每页: ${effectivePageSize.value}, 总数: ${total.value}, 当前页数据: ${list.length} 条, 接口返回total: ${responseTotal}`)
        console.log('=== 数据加载完成 ===')
        
        // 重要：确保页码保持用户选择的值，不要重置
        // 如果请求的页码和当前页码不一致，说明在请求过程中页码被改变了
        if (params.pageNum !== currentPage.value) {
          console.warn(`页码不一致！请求时: ${params.pageNum}, 现在: ${currentPage.value}`)
          // 恢复为请求时的页码
          currentPage.value = params.pageNum
        }
      } catch (error) {
        console.error('处理数据时出错:', error)
        cardList.value = []
        total.value = 0
      } finally {
        if (seq === fetchSeq) isLoading.value = false
      }
    })
  } catch (error) {
    console.error('请求失败:', error)
    if (seq === fetchSeq) isLoading.value = false
    cardList.value = []
    total.value = 0
  }
}

// 加载机构列表
const loadPublisherList = async () => {
  await getPublisherList({ channel: 'huitianfu' }, (res: any) => {
    const apiRaw = (res && res.data) ? (res.data.list || res.data || []) : []
    const apiList = apiRaw.map((item: any) => ({
      value: item.name || item.publisherName || item,
      label: item.name || item.publisherName || item,
    }))

    const mergedMap = new Map<string, { value: string; label: string }>()

    apiList.forEach((it) => {
      const key = String(it.value || '').trim()
      if (!key) return
      mergedMap.set(key, { value: key, label: it.label || key })
    })

    staticPublisherNames.forEach((name) => {
      const key = String(name || '').trim()
      if (!key) return
      if (!mergedMap.has(key)) {
        mergedMap.set(key, { value: key, label: key })
      }
    })

    publisherOptions.value = Array.from(mergedMap.values())
  })
}

// 初始化
onMounted(() => {
  loadPublisherList()
  loadContentList()
})
</script>

<style lang="less" scoped>
.home-page {
  background-color: var(--td-bg-color-container, #fff);
  border-radius: 8px;
  padding: 32px; /* container padding 加大，增强呼吸感 */
  font-size: 18px; /* 全页面基础字号 +4px（原默认约 14px） */
  line-height: 1.5;
  /* 覆盖 dl-mx24 / dl-my24，整体与外部边缘保持 1px 距离 */
  margin: 1px !important;
}

.home-layout {
  display: flex;
  gap: 24px;
  align-items: stretch;
  height: 100%;
}

.filter-sidebar {
  position: sticky;
  top: 10vh;
  flex-shrink: 0;
  align-self: flex-start;
  padding-top: 4px;
  min-height: 80vh;
  max-height: 80vh;
  overflow-y: auto;
}

.filter-sidebar.is-collapsed {
  width: 200px;
  padding-right: 16px;
}

.filter-sidebar.is-expanded {
  width: 320px;
  padding-right: 16px;
}

.filter-sidebar-collapsed {
  margin-top: 12px;
  width: 200px;
  background: #eef5ff;
  border-right: 1px solid #d6e6ff;
  border-radius: 12px;
  padding: 12px 12px 14px;
  display: flex;
  flex-direction: column;
  height: calc(100% - 12px);
}

.filter-sidebar-inner {
  margin-top: 12px;
  width: 320px;
  background: #eef5ff;
  border-right: 1px solid #d6e6ff;
  border-radius: 12px;
  padding: 12px 12px 14px;
  display: flex;
  flex-direction: column;
  height: calc(100% - 12px);
}

.filter-sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 2px 12px;
  margin-bottom: 10px;
  border-bottom: 1px solid #e5e7eb;
}

.filter-sidebar-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #111;
}

.filter-header-tag {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: #e5e7eb;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  cursor: pointer;
  user-select: none;

  :deep(.t-icon) {
    color: #111;
  }
}

.filter-header-tag:hover {
  background: #dbe2ea;
}

.filter-collapsed-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 6px;
}

.filter-collapsed-item {
  width: 100%;
  appearance: none;
  border: 0;
  background: transparent;
  padding: 10px 6px;
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  color: #111;
  font-size: 14px;  /* 打开前后字体保持一致 */
  font-weight: 400;
}

.filter-collapsed-item:hover {
  background: #eef2f7;
}

.filter-collapsed-item.is-active {
  background: #e8f3ff;
  color: #1677ff;
  font-weight: 400;
}

.filter-collapsed-item-text {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.filter-reset-btn {
  /* 与下面主分类标题（如“监控机构与渠道”）保持一致的文字大小 */
  font-size: 14px;
  color: #111;
  padding: 0;
}

.filter-reset-btn:hover {
  color: var(--td-brand-color, #0052d9);
}

/* 提升优先级，覆盖 TDesign 文本按钮默认颜色 */
:deep(.filter-reset-btn.t-button--text) {
  color: #111;
}

:deep(.filter-reset-btn.t-button--text:hover) {
  color: var(--td-brand-color, #0052d9);
}

.filter-accordion {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.filter-acc-section {
  padding-bottom: 6px;
}

.filter-acc-header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 2px;
  background: transparent;
  border: 0;
  cursor: pointer;
  color: #111;
  font-size: 16px;  /* 与折叠态主分类字号保持一致 */
  font-weight: 600;
  text-align: left;
}

.filter-acc-caret-tag {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: #e5e7eb; /* 贴近“前面小标签”观感 */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;

  :deep(.t-icon) {
    color: #111;
  }
}

.filter-acc-title {
  flex: 1;
  font-size: 14px; /* 与折叠态列表文字大小一致 */
}

.filter-acc-body {
  padding: 6px 0 0;
}

.filter-block {
  margin-bottom: 14px;
}

.filter-block-label {
  font-size: 12px;  /* 子项标题比主分类略小一点 */
  font-weight: 400;
  color: #333;
  margin: 10px 0 10px;
}

.filter-tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-pill-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

/* 胶囊按钮（核心要求）：默认灰底、选中浅蓝 + 蓝边框 */
.filter-pill {
  appearance: none;
  border: 1px solid #d6e6ff;
  background: #f1f7ff; /* 浅蓝主色调（未选中也更有样式） */
  color: #1f2937;
  border-radius: 999px; /* 更“胶囊” */
  padding: 8px 14px;
  font-size: 14px;
  line-height: 1.2;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.filter-pill:hover {
  background: #e9f2ff;
}

.filter-pill.is-active {
  background: #e0efff; /* 更明显的浅蓝 */
  border-color: #3b82f6; /* border-blue-500 */
  color: #2563eb; /* text-blue-600 */
}

.filter-pill.is-active:hover {
  background: #d6eaff;
}

.filter-checkbox-row :deep(.t-checkbox) {
  font-size: 11px;
  color: #111;
}

.org-checkbox-list {
  margin-top: 8px;
  max-height: 260px;
  overflow: auto;
}

.org-selected-row {
  margin-top: 8px;
}

.org-selected-label {
  margin-bottom: 6px;
}

.org-selected-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.org-selected-text {
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.org-select-entry {
  margin-top: 10px;
}

.filter-sidebar-inner :deep(.t-input) {
  width: 100%;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  border-color: #e5e7eb;

  .t-input__inner {
    font-size: 16px;
  }

  .t-input__prefix,
  .t-input__suffix {
    color: #9ca3af;
  }
}

.filter-sidebar-inner :deep(.t-input:hover) {
  border-color: #cbd5e1;
}

.filter-sidebar-inner :deep(.t-input.t-is-focused) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.35);
}

.filter-sidebar-inner :deep(.t-date-range-picker) {
  width: 100%;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  border-color: #e5e7eb;

  .t-input__inner {
    font-size: 16px;
  }
}

.filter-sidebar-inner :deep(.t-date-range-picker:hover) {
  border-color: #cbd5e1;
}

.filter-sidebar-inner :deep(.t-date-range-picker.t-is-focused) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.35);
}

.org-dialog-empty {
  padding: 24px 8px;
  text-align: center;
  color: #9ca3af;
  font-size: 14px;
}

.home-main {
  flex: 1;
  min-width: 0;
}

.list-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: nowrap;
  gap: 12px;
  height: 64px; /* 恢复列表顶部栏正常高度 */
  padding: 0 24px; /* px-6 左右内边距 */
  background: #ffffff; /* 纯白背景 */
  border-bottom: 1px solid #e5e7eb; /* 浅灰分割线 */
  position: sticky;
  top: 0;
  z-index: 50;
}

.list-top-bar-left {
  flex: 1;
  display: flex;
  justify-content: center;
}

.platform-tabs {
  :deep(.t-tabs__nav) {
    border-bottom: none;
  }

  :deep(.t-tabs__nav-container) {
    background: var(--td-bg-color-container-secondary, #f5f5f5);
    border-radius: 999px;
    padding: 4px;
  }

  :deep(.t-tabs__nav-wrap) {
    padding: 0;
  }

  :deep(.t-tabs__bar) {
    display: none;
  }

  :deep(.t-tabs__nav-item) {
    height: 30px;
    line-height: 30px;
    padding: 0 12px;
    border-radius: 999px;
    font-size: 18px;
    color: var(--td-text-color-secondary, #666);
    font-weight: 500;
    margin: 0;
    transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
  }

  :deep(.t-tabs__nav-item:hover) {
    color: var(--td-text-color-primary, #111);
  }

  :deep(.t-tabs__nav-item.t-is-active) {
    background: #fff;
    color: var(--td-text-color-primary, #111);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  }
}

.platform-tab-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.platform-tab-icon {
  width: 18px;
  height: 18px;
  object-fit: contain;
  flex-shrink: 0;
}

.list-top-bar-right {
  flex: 0 0 auto;
}

.list-total-text {
  font-size: 14px;
  color: var(--td-text-color-secondary, #666);

  strong {
    color: var(--td-brand-color, #0052d9);
    font-weight: 600;
  }
}

.content-list {
  width: 100%;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px; /* 卡片间距加大 */
}

/* 蚂蚁财富号 / 微信公众号：两列，左文右图 */
.card-grid--ant {
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.content-card--ant {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  padding: 16px 16px 0 16px;
  gap: 16px;
}

.card-ant-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 8px;
  order: 1;
}

.card-ant-title {
  margin: 0;
  font-size: 20px; /* 标题 +2px */
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-ant-meta {
  font-size: 16px; /* 发布时间等 +3px */
  color: #6b7280; /* 稍深一点，便于阅读 */
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-ant-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 14px;
  color: #64748b;
  flex-wrap: wrap;
}

.card-ant-stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #64748b;
  font-weight: 400;
  font-size: 13px;

  :deep(.t-icon) {
    color: #94a3b8;
    font-size: 14px;
    opacity: 0.9;
  }
}

.card-ant-footer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding-bottom: 16px; /* 发布机构紧贴卡片下边框 */
}

.card-ant-org {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px; /* 机构字体 -2px */
  color: #1e40af;
  min-width: 0;
  padding: 6px 12px;
  border-radius: 8px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.card-ant-risk {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 15px; /* +3px */
  color: #6b7280;
  flex-shrink: 0;
}

.card-ant-thumb {
  flex: 0 0 auto;
  width: 260px;
  height: 180px; /* 图片高度略减，给文本更多空间 */
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
  order: 2;
}

.card-ant-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
  display: block;
}

/* 首页图片倍数展示放大 50%（scale 1.5） */
.card-ant-thumb-img--scale {
  transform: scale(1.5);
}

/* 长图：上半部分放大展示（蚂蚁/公众号列表） */
.card-ant-thumb-img--long {
  object-position: top center;
  transform: scale(1.8);
}

.card-ant-thumb-empty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px; /* +3px */
  color: #999;
}

/* 小红书：每页 12 个，一行 6 个，封面 9:16（横 9 竖 16） */
.card-grid--xhs {
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}

.content-card--xhs .card-media {
  height: 430px; /* 小红书图片高度在默认 280px 基础上增加约 20% */
}

.content-card {
  background: #fff;
  border-radius: 8px;
  border: 1px solid var(--td-component-border, #e7e7e7);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08); /* 更明显的悬浮阴影 */
    transform: translateY(-4px); /* 悬浮位移 */
  }
}

.content-card--ant {
  flex-direction: row;
}

.card-media {
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid #f0f0f0;
  /* 更适合海报的竖版比例 */
  height: 280px;
  background: transparent;
}

.card-media-img {
  width: 100%;
  height: 100%;
  display: block;
  /* 核心：铺满容器 + 从顶部开始裁切 */
  object-fit: cover;
  object-position: top center;
  transition: transform 0.25s ease;
  transform: scale(1);
}

/* 小红书列表图：不再整体放大；长图仍从顶部裁切，但缩放为 1 */
.card-media-img--scale {
  transform: scale(1);
}

.card-media-img--long {
  object-position: top center;
  transform: scale(1);
}

.card-media-empty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  background: transparent;
}

.card-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 3;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 15px; /* +3px */
  color: #fff;
  background: rgba(0, 98, 255, 0.92);
  box-shadow: 0 6px 18px rgba(0, 98, 255, 0.25);
}

.card-media-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.35);
  opacity: 0;
  transition: opacity 0.25s ease;
  pointer-events: none;
}

.overlay-content {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  font-size: 17px; /* +3px */
}

.content-card:hover .card-media-overlay {
  opacity: 1;
}

.content-card:hover .card-media-img {
  transform: scale(1.05);
}

.content-card:hover .card-media-img.card-media-img--scale,
.content-card:hover .card-media-img.card-media-img--long {
  transform: scale(1.05);
}

.card-body {
  padding: 12px 14px 0 14px;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  gap: 8px;
}

.card-title {
  font-size: 18px; /* 标题 +2px */
  font-weight: 600;
  color: #1a1a1a;
  display: -webkit-box;
  -webkit-line-clamp: 2; /* 标题限制 2 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
  min-height: calc(1.4em * 2); /* 固定两行高度，避免卡片高低不一 */
}

.card-summary {
  margin-top: 2px;
  font-size: 16px; /* 摘要 +3px */
  color: #555;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #9ca3af; /* 时间等元信息：最次要、偏灰 */
  font-size: 15px; /* +3px */
}

.card-stats {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 14px;
  color: #64748b;
  flex-wrap: wrap;
}

.card-stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #64748b;
  font-weight: 400;
  font-size: 13px;

  :deep(.t-icon) {
    color: #94a3b8;
    font-size: 14px;
    opacity: 0.9;
  }
}

.card-footer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding-bottom: 14px; /* 发布机构紧贴卡片下边框 */
}

.card-org {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  color: #1e40af;
  font-size: 14px; /* 机构字体 -2px */
  padding: 6px 12px;
  border-radius: 8px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.card-risk {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 15px; /* +3px */
  color: #6b7280;
  flex: 0 0 auto;
}

.card-tags-scroll {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 0;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.card-tag {
  flex: 0 0 auto;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  color: #374151;
  font-size: 13px;
  line-height: 1;
  white-space: nowrap;
}

.risk-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.risk-dot--ok {
  background: #22c55e;
}

.risk-dot--risk {
  background: #ef4444;
}

.card-title-section {
  padding: 16px;
  position: relative;
}

.card-main-title {
  font-size: 18px; /* 标题 +2px */
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
  line-height: 1.4;
}

.card-subtitle {
  font-size: 17px; /* +3px */
  color: #666;
  margin: 0 0 8px 0;
}

.card-badge {
  display: inline-block;
  background: #e5efff;
  color: #0062ff;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 15px; /* +3px */
  margin-left: 8px;
}

.card-tags {
  padding: 0 16px 12px;
}

.tag-item {
  display: inline-block;
  padding: 4px 10px;
  border: 1px solid #0062ff;
  border-radius: 4px;
  color: #0062ff;
  font-size: 15px; /* +3px */
  background: #fff;
  margin-right: 8px;
  margin-bottom: 8px;
}

.card-description {
  padding: 0 16px 12px;
  font-size: 17px; /* +3px */
  color: #666;
  line-height: 1.6;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-keywords {
  padding: 0 16px 12px;
  font-size: 15px; /* +3px */
  color: #999;
  line-height: 1.5;
}

.keywords-label {
  color: #999;
}

.keywords-text {
  color: #666;
}

.card-footer {
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
  margin-top: auto;
}

.card-stats {
  margin-bottom: 12px;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 15px; /* +3px */
  color: #999;
  white-space: nowrap;

  :deep(.t-icon) {
    color: #999;
    font-size: 14px;
  }
}

.card-fund {
  gap: 6px;
  font-size: 15px; /* +3px */
  color: #666;
  margin-top: 8px;

  :deep(.t-icon) {
    color: #0062ff;
  }
}

.detail-drawer {
  display: flex;
  flex-direction: column;
  gap: 16px;
  container-type: inline-size;
  container-name: detail-drawer;
}

/* 蚂蚁/公众号左图右文：占满抽屉高度 */
.detail-drawer-wrap--ant-wechat :deep(.t-drawer__body) {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.detail-drawer--ant-wechat {
  height: 100%;
  min-height: 0;
}

.detail-drawer-split {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: row;
}

.detail-drawer-media {
  width: 60%;
  flex-shrink: 0;
  height: 100%;
  min-height: 200px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  gap: 8px;
  padding: 8px;
  background: var(--td-bg-color-container-secondary, #f5f5f5);
}

.detail-drawer-media-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  object-position: center;
}

/* 视频：限制最大高度为视口 80%，避免竖版短视频在详情页拉得过长 */
.detail-drawer-media-video {
  max-width: 100%;
  max-height: 80vh;
  width: auto;
  height: auto;
  object-fit: contain;
  object-position: center;
}

.detail-wechat-content {
  width: 100%;
  height: 100%;
  max-height: none;
  flex: 1;
  overflow: auto;
  padding: 0;
}

.detail-wechat-content :deep(img) {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 0 auto 12px;
}

.detail-wechat-content :deep(p),
.detail-wechat-content :deep(div) {
  margin: 0 0 8px 0;
  line-height: 1.6;
  color: #4e5969;
}

/* 单图/单视频时在左侧垂直居中 */
.detail-drawer-media .detail-drawer-media-img:only-child,
.detail-drawer-media .detail-drawer-media-video:only-child {
  margin-top: auto;
  margin-bottom: auto;
}

.detail-drawer-info {
  width: 40%;
  flex-shrink: 0;
  overflow-y: auto;
  padding: 0 0 0 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
}

.detail-media {
  width: 100%;
  max-height: 70vh;
  overflow: auto;
}

.detail-media-empty-tip {
  padding: 48px 16px;
  text-align: center;
  color: var(--td-text-color-placeholder, #999);
  font-size: 14px;
}

/* 小红书详情：媒体区固定高度，避免翻页/切换时下方文字跳动 */
.detail-media:has(.detail-xhs-viewport) {
  height: 72vh;
  min-height: 360px;
  max-height: 72vh;
  overflow: visible;
  flex-shrink: 0;
}

.detail-media:has(.detail-xhs-viewport) .detail-xhs-viewport {
  overflow-y: auto;
}

.detail-media-img {
  width: 100%;
  height: auto;
  display: block;
  margin-bottom: 8px;
}

.detail-media-video {
  max-height: 70vh;
  object-fit: contain;
  object-position: center;
}

/* 小红书详情：视频按自身比例展示，不拉伸 */
.detail-media-video--xhs {
  max-height: 70vh;
  max-width: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  object-position: center;
  display: block;
}

/* 小红书详情：先全栏展示，再用视口裁切 - 视口（窗户）加大 + 固定高度防文字跳动 */
.detail-xhs-viewport {
  width: 640px;
  max-width: 100%;
  height: 72vh;
  min-height: 360px;
  overflow-x: hidden;
  overflow-y: auto;
  margin: 0 auto;
  flex-shrink: 0;
}

/* 全栏内容层：宽度 = 侧边栏（drawer）宽度，再居中，让视口只露出中间 400px */
.detail-xhs-full {
  width: 100cqw;
  margin-left: 50%;
  transform: translateX(-50%);
}

.detail-xhs-full .detail-media-img--xhs,
.detail-xhs-full .detail-media-video--xhs {
  display: block;
  width: 100%;
  height: auto;
  max-height: 70vh;
  object-fit: contain;
  object-position: center;
}

/* 小红书详情：单图/多图按原图比例，在窗户内居中 */
.detail-media-img--xhs {
  max-height: 70vh;
  max-width: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  object-position: center;
  display: block;
  margin-left: auto;
  margin-right: auto;
}

/* 小红书详情：多图 - 翻页键在视口左右两侧、垂直居中；固定高度防文字跳动 */
.detail-xhs-gallery {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: 72vh;
  min-height: 360px;
  flex-shrink: 0;
}

.detail-xhs-gallery .detail-xhs-viewport {
  flex: 0 0 auto;
  height: 100%;
  min-height: inherit;
}

/* 小红书多图：左右滑动动效（下一张） */
.detail-xhs-next-enter-active,
.detail-xhs-next-leave-active {
  transition: transform 0.22s ease-out, opacity 0.22s ease-out;
}
.detail-xhs-next-enter-from {
  transform: translateX(30%);
  opacity: 0;
}
.detail-xhs-next-enter-to {
  transform: translateX(0);
  opacity: 1;
}
.detail-xhs-next-leave-from {
  transform: translateX(0);
  opacity: 1;
}
.detail-xhs-next-leave-to {
  transform: translateX(-30%);
  opacity: 0;
}

/* 小红书多图：左右滑动动效（上一张） */
.detail-xhs-prev-enter-active,
.detail-xhs-prev-leave-active {
  transition: transform 0.22s ease-out, opacity 0.22s ease-out;
}
.detail-xhs-prev-enter-from {
  transform: translateX(-30%);
  opacity: 0;
}
.detail-xhs-prev-enter-to {
  transform: translateX(0);
  opacity: 1;
}
.detail-xhs-prev-leave-from {
  transform: translateX(0);
  opacity: 1;
}
.detail-xhs-prev-leave-to {
  transform: translateX(30%);
  opacity: 0;
}

.detail-xhs-arrow {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--td-component-border, #e7e7e7);
  background: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s, border-color 0.2s;
}
.detail-xhs-arrow:hover:not(:disabled) {
  background: #fff;
  border-color: var(--td-brand-color, #0052d9);
  color: var(--td-brand-color, #0052d9);
}
.detail-xhs-arrow:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.detail-xhs-arrow--left {
  margin-right: 12px;
}

.detail-xhs-arrow--right {
  margin-left: 12px;
}

.detail-xhs-gallery-index {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 13px;
}

.detail-media-img--stack:last-child {
  margin-bottom: 0;
}

.detail-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;
  margin-top: 8px;
}

.detail-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  min-width: 0;
  padding-top: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.detail-drawer-header-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-drawer-header-title {
  font-size: 18px;
  font-weight: 600;
  color: #1d2129;
  line-height: 1.4;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.detail-drawer-header-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.detail-drawer-header-org {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #1d2129;
}

.detail-drawer-org-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f53f3f;
  flex-shrink: 0;
}

.detail-drawer-header-channel {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 10px;
  border-radius: 999px;
  background: #e8f3ff;
  color: #1d2129;
  font-size: 13px;

  :deep(.t-icon) {
    color: #0052d9;
  }
}

.detail-drawer-channel-icon {
  width: 16px;
  height: 16px;
  object-fit: contain;
  flex-shrink: 0;
}

.detail-drawer-header-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;

  :deep(.t-button) {
    border-radius: 999px;
    font-size: 16px;
    border-color: var(--td-brand-color, #0052d9);
    color: var(--td-brand-color, #0052d9);
    background: #e8f3ff;
  }

  :deep(.t-button:hover) {
    background: #d4e8ff;
    border-color: var(--td-brand-color, #0052d9);
  }
}

.detail-row {
  display: flex;
  gap: 8px;
}

.detail-label {
  flex: 0 0 70px;
  color: #999;
}

.detail-value {
  flex: 1;
  color: #333;
}

.detail-value--summary {
  display: block;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-title {
  font-size: 22px;
  font-weight: 600;
  line-height: 1.4;
  color: #1d2129;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.detail-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  color: #86909c;
}

.detail-meta-org {
  color: #4e5969;
}

.detail-meta-dot {
  color: #c9cdd4;
}

.detail-summary {
  font-size: 16px;
  line-height: 1.6;
  color: #4e5969;
  background: #f7f8fa;
  border-left: 2px solid var(--td-brand-color, #0052d9);
  padding: 10px 12px;
  border-radius: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}

.detail-summary--full {
  display: block;
  -webkit-line-clamp: unset;
  -webkit-box-orient: initial;
  overflow: visible;
}

/* 富文本摘要不做 clamp，交给内容自然换行 */
.detail-summary .detail-summary-rich {
  display: block;
  -webkit-line-clamp: unset;
}

.detail-divider {
  height: 1px;
  background: #f0f0f0;
  margin: 16px 0;
}

.detail-dim-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 24px;
}

.detail-dim-title {
  font-size: 16px;
  font-weight: 500;
  color: #1d2129;
}

.detail-dim-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.detail-dim-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 4px;
  background: #f2f3f5;
  color: #4e5969;
  font-size: 14px;
  line-height: 1.2;
  white-space: nowrap;
}

.detail-id {
  font-size: 14px;
  color: #86909c;
}

.detail-panel {
  margin-top: 16px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e5e6eb;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-panel-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #1d2129;
}

.detail-info-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-info-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 13px;
}

.detail-info-label {
  flex: 0 0 80px;
  color: #86909c;
  font-weight: 400;
}

.detail-info-value {
  flex: 1;
  min-width: 0;
  color: #1d2129;
  word-break: break-word;
}

.detail-info-chips,
.detail-tag-kv-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.detail-info-chip,
.detail-tag-chip {
  display: inline-flex;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f2f3f5;
  border: 1px solid #e5e7eb;
  font-size: 12px;
  color: #4e5969;
  white-space: nowrap;
}

.detail-tag-kv-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-tag-kv-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 13px;
}

.detail-tag-kv-label {
  flex: 0 0 80px;
  color: #86909c;
  font-weight: 400;
}

.detail-stats-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
}

.detail-stat-item {
  min-width: 100px;
}

.detail-stat-label {
  font-size: 12px;
  color: #86909c;
}

.detail-stat-value {
  margin-top: 4px;
  font-size: 16px;
  font-weight: 600;
  color: #1d2129;
}

.detail-type-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.detail-type-tag {
  padding: 4px 10px;
  border-radius: 4px;
  background: #f2f3f5;
  font-size: 12px;
  color: #4e5969;
  white-space: nowrap;
}

.detail-tags {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-tag-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-tag-group-title {
  font-size: 12px;
  color: #6b7280;
  font-weight: 600;
}

.detail-tag-group-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.detail-tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  color: #374151;
  line-height: 1;
  max-width: 100%;
}

.detail-tag-chip-main {
  font-weight: 600;
  white-space: nowrap;
}

.detail-tag-chip-sub {
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
}

.detail-summary-rich {
  word-break: break-word;
  line-height: 1.6;

  :deep(p),
  :deep(div) {
    margin: 0 0 8px 0;
  }
  :deep(p:last-child),
  :deep(div:last-child) {
    margin-bottom: 0;
  }
  :deep(a) {
    color: var(--td-brand-color, #0052d9);
    text-decoration: none;
  }
  :deep(a:hover) {
    text-decoration: underline;
  }
  :deep(strong) {
    font-weight: 600;
  }
}

.detail-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

// 响应式布局
@media (max-width: 1400px) {
  .card-grid:not(.card-grid--ant):not(.card-grid--xhs) {
    grid-template-columns: repeat(3, 1fr);
  }
  .card-grid--xhs {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 1200px) {
  .card-grid--xhs {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 992px) {
  .card-grid:not(.card-grid--ant):not(.card-grid--xhs) {
    grid-template-columns: repeat(2, 1fr);
  }
  .card-grid--ant {
    grid-template-columns: 1fr;
  }
  .card-grid--xhs {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .card-grid:not(.card-grid--ant):not(.card-grid--xhs),
  .card-grid--ant,
  .card-grid--xhs {
    grid-template-columns: 1fr;
  }
  .content-card--ant {
    flex-direction: column;
    align-items: flex-start;
  }
  .card-ant-thumb {
    width: 100%;
    flex: 0 0 auto;
    height: auto;
    aspect-ratio: 16 / 9;
  }
}

.loading-wrapper,
.empty-wrapper {
  padding: 60px 0;
  min-height: 200px;
}

.pagination-wrapper {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}
</style>