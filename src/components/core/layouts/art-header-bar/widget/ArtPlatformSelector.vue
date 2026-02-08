<template>
  <ElPopover
    v-model:visible="popoverVisible"
    placement="bottom-end"
    :width="320"
    trigger="click"
    :show-arrow="false"
    :offset="8"
    popper-class="platform-selector-popover"
  >
    <template #reference>
      <ArtIconButton
        icon="ri:apps-2-line"
        class="platform-trigger"
        :class="{ 'is-active': popoverVisible }"
      />
    </template>

    <div class="platform-dropdown">
      <div v-if="currentPlatform" class="current-platform-section">
        <div class="section-header">当前平台</div>
        <div class="current-platform-content">
          <div class="platform-icon">
            <ArtSvgIcon
              v-if="currentPlatform.platformIcon"
              :icon="currentPlatform.platformIcon"
              :size="24"
            />
            <ArtSvgIcon v-else icon="ri:apps-2-line" :size="24" />
          </div>
          <div class="platform-info">
            <div class="platform-name">{{ currentPlatform.platformName }}</div>
            <div v-if="currentPlatform.platformDesc" class="platform-desc">
              {{ currentPlatform.platformDesc }}
            </div>
          </div>
          <ElTag
            type="primary"
            size="small"
            effect="dark"
            class="default-tag"
            v-if="currentPlatform.isDefault === 1"
          >
            默认
          </ElTag>
        </div>
      </div>

      <div v-if="switchablePlatforms.length > 0" class="switchable-platforms-section">
        <div class="section-header">切换到</div>
        <div class="platform-list">
          <div
            v-for="platform in switchablePlatforms"
            :key="platform.id"
            class="platform-option"
            :class="{
              'is-disabled': platform.isEnable !== 1
            }"
            @click="handleSelect(platform)"
          >
            <div class="option-icon">
              <ArtSvgIcon v-if="platform.platformIcon" :icon="platform.platformIcon" :size="18" />
              <ArtSvgIcon v-else icon="ri:apps-2-line" :size="18" />
            </div>
            <div class="option-content">
              <span class="option-name">{{ platform.platformName }}</span>
              <span v-if="platform.platformDesc" class="option-desc">{{
                platform.platformDesc
              }}</span>
            </div>
            <div class="option-status">
              <ElTag v-if="platform.isDefault === 1" type="primary" size="small" effect="plain">
                默认
              </ElTag>
              <ElTag v-if="platform.isEnable !== 1" type="info" size="small" effect="plain">
                禁用
              </ElTag>
              <ArtSvgIcon
                v-if="platform.isEnable === 1"
                icon="ri:arrow-right-s-line"
                :size="16"
                class="arrow-icon"
              />
            </div>
          </div>
        </div>
      </div>

      <div v-if="platformList.length === 0" class="dropdown-empty">
        <ArtSvgIcon icon="ri:apps-2-line" :size="40" class="empty-icon" />
        <span class="empty-text">暂无可用平台</span>
      </div>

      <div v-if="platformList.length > 0 && switchablePlatforms.length === 0" class="no-switchable">
        <ArtSvgIcon icon="ri:information-line" :size="16" class="info-icon" />
        <span class="no-switchable-text">暂无其他可切换平台</span>
      </div>
    </div>
  </ElPopover>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { usePlatformStore } from '@/store/modules/platform'
  import { useMenuStore } from '@/store/modules/menu'
  import { useWorktabStore } from '@/store/modules/worktab'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { loadingService } from '@/utils/ui'
  import { MenuProcessor, RouteRegistry, IframeRouteManager } from '@/router/core'
  import { useRouter } from 'vue-router'
  import { useCommon } from '@/hooks/core/useCommon'
  import type { PlatformSysPlatform } from '@/api/portal/platform'

  defineOptions({ name: 'ArtPlatformSelector' })

  const router = useRouter()
  const platformStore = usePlatformStore()
  const menuStore = useMenuStore()
  const worktabStore = useWorktabStore()
  const { platformList, currentPlatformId } = storeToRefs(platformStore)
  const popoverVisible = ref(false)
  const menuProcessor = new MenuProcessor()
  const routeRegistry = new RouteRegistry(router)

  // 当前平台
  const currentPlatform = computed(() => {
    return platformList.value.find((p) => p.id === currentPlatformId.value)
  })

  // 可切换平台列表（排除当前平台）
  const switchablePlatforms = computed(() => {
    return platformList.value.filter((p) => p.id !== currentPlatformId.value)
  })

  const handleSelect = async (platform: PlatformSysPlatform) => {
    if (platform.id === currentPlatformId.value || platform.isEnable !== 1) return
    popoverVisible.value = false

    try {
      await ElMessageBox.confirm(`确定切换到「${platform.platformName}」？`, '切换平台', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      })
      await switchPlatform(platform)
    } catch (e: any) {
      if (e === 'cancel' || e === 'close') return
      ElMessage.error('切换平台失败，请联系管理员!')
    }
  }

  const switchPlatform = async (platform: PlatformSysPlatform) => {
    loadingService.showLoading()
    const prevId = currentPlatformId.value

    try {
      platformStore.setCurrentPlatform(platform.id)
      const menuList = await menuProcessor.getMenuList(platform.id)

      if (!menuProcessor.validateMenuList(menuList)) {
        if (prevId) platformStore.setCurrentPlatform(prevId)
        loadingService.hideLoading()
        ElMessage.error('切换平台失败，请联系管理员!')
        return
      }

      menuStore.removeAllDynamicRoutes()
      routeRegistry.unregister()
      try {
        routeRegistry.register(menuList)
      } catch {}
      menuStore.setMenuList(menuList)
      menuStore.addRemoveRouteFns(routeRegistry.getRemoveRouteFns() || [])
      try {
        IframeRouteManager.getInstance().save()
      } catch {}
      worktabStore.removeAll()
      try {
        worktabStore.validateWorktabs(router)
      } catch {}

      loadingService.hideLoading()
      ElMessage.success(`已切换到「${platform.platformName}」`)
      const { homePath } = useCommon()
      await router.push({ path: homePath.value || '/', replace: true })
    } catch {
      if (prevId) platformStore.setCurrentPlatform(prevId)
      loadingService.hideLoading()
      ElMessage.error('切换平台失败，请联系管理员!')
    }
  }
</script>

<style lang="scss" scoped>
  .platform-dropdown {
    // 基础排版
    .section-header {
      font-size: 12px;
      font-weight: 500;
      color: var(--art-text-secondary);
      margin-bottom: 8px;
      padding-left: 4px; // 保持缩进，防止靠边
    }

    // -------------------
    // 1. 当前平台区域优化
    // -------------------
    .current-platform-section {
      padding: 12px 12px 16px 12px; // 恢复上下边距
      background: transparent; // 关键修改：父容器背景透明，让“当前平台”文字显示在白色上
      border-bottom: 1px solid var(--el-border-color-lighter);

      .current-platform-content {
        // 关键修改：背景色移到这里，形成一个卡片
        background: var(--el-color-primary-light-9);
        border-radius: 8px;
        padding: 12px; // 卡片内部留白，防止内容贴到有色背景边缘
        display: flex;
        align-items: center;
        gap: 12px;

        // 增加边框让边缘更清晰（可选，不需要可以删掉）
        // border: 1px solid var(--el-color-primary-light-8);

        .platform-icon {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 8px;
          background: var(--el-color-primary);
          color: #fff;
          box-shadow: 0 2px 8px var(--el-color-primary-light-5);
        }

        .platform-info {
          flex: 1;
          min-width: 0;
        }

        .platform-name {
          font-size: 15px;
          font-weight: 600;
          line-height: 22px;
          color: var(--art-text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .platform-desc {
          font-size: 12px;
          line-height: 1.4;
          color: var(--art-text-secondary); // 或使用 var(--el-color-primary-dark-2) 如果想要蓝色字
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 2px;
        }

        .default-tag {
          flex-shrink: 0;
        }
      }
    }

    // -------------------
    // 2. 可切换平台区域
    // -------------------
    .switchable-platforms-section {
      padding: 16px 12px;

      .section-header {
        padding-left: 4px;
        margin-bottom: 8px;
      }

      .platform-list {
        max-height: 280px;
        overflow-y: auto;
        padding: 0 2px;

        &::-webkit-scrollbar {
          width: 4px;
        }
        &::-webkit-scrollbar-thumb {
          background: var(--art-border-color);
          border-radius: 2px;
        }
      }
    }

    .platform-option {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      margin-bottom: 4px;

      &:last-child {
        margin-bottom: 0;
      }

      // Hover 效果
      &:hover:not(.is-disabled) {
        background-color: var(--el-fill-color-light); // 浅灰背景
      }

      &.is-disabled {
        opacity: 0.6;
        cursor: not-allowed;
        filter: grayscale(0.8);
      }

      .option-icon {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border-radius: 8px;
        background: var(--el-fill-color);
        color: var(--art-text-secondary);
        transition: all 0.2s;
      }

      &:hover:not(.is-disabled) .option-icon {
        background: #fff;
        color: var(--el-color-primary);
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
      }

      .option-content {
        flex: 1;
        min-width: 0;
      }

      .option-name {
        display: block;
        font-size: 14px;
        line-height: 20px;
        color: var(--art-text-primary);
        font-weight: 500;
      }

      .option-desc {
        display: block;
        font-size: 12px;
        line-height: 16px;
        color: var(--art-text-secondary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 2px;
      }

      .option-status {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;

        .arrow-icon {
          color: var(--art-text-secondary);
          opacity: 0;
          transform: translateX(-6px);
          transition: all 0.2s cubic-bezier(0.25, 0.8, 0.5, 1);
        }
      }

      &:hover:not(.is-disabled) .option-status .arrow-icon {
        opacity: 1;
        transform: translateX(0);
        color: var(--el-color-primary);
      }
    }

    // 空状态
    .dropdown-empty {
      padding: 48px 16px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;

      .empty-icon {
        color: var(--el-text-color-placeholder);
      }
      .empty-text {
        font-size: 13px;
        color: var(--art-text-secondary);
      }
    }

    // 暂无其他切换
    .no-switchable {
      padding: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: var(--el-fill-color-lighter);
      margin: 12px;
      border-radius: 6px;

      .info-icon {
        color: var(--el-text-color-secondary);
      }
      .no-switchable-text {
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }
    }
  }
</style>

<style lang="scss">
  // Popover 容器样式
  .platform-selector-popover {
    padding: 0 !important;
    border-radius: 12px !important;
    border: 1px solid var(--el-border-color-light) !important;
    box-shadow:
      0 12px 32px 4px rgba(0, 0, 0, 0.08),
      0 8px 20px rgba(0, 0, 0, 0.04) !important;
    overflow: hidden;
  }
</style>
