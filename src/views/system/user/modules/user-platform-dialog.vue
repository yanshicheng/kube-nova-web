<!-- 用户平台授权对话框 -->
<template>
  <ElDialog
    v-model="dialogVisible"
    title="平台授权"
    width="600px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div v-loading="loading" class="platform-auth-container">
      <!-- 用户信息 -->
      <div class="user-info-section mb-4">
        <ElAlert type="info" :closable="false" show-icon>
          <template #title>
            <span class="text-sm">
              为用户
              <strong>{{ userData?.nickname || userData?.username }}</strong> 授权平台访问权限
            </span>
          </template>
        </ElAlert>
      </div>

      <!-- 平台列表 -->
      <div class="platform-list-section">
        <div class="section-header mb-3">
          <span class="text-sm font-medium text-[var(--art-text-primary)]">可用平台列表</span>
          <ElButton type="primary" size="small" link @click="handleSelectAll">
            {{ isAllSelected ? '取消全选' : '全选' }}
          </ElButton>
        </div>

        <div v-if="platformList.length === 0" class="empty-state">
          <ArtSvgIcon icon="ri:apps-2-line" :size="48" class="mb-2 opacity-30" />
          <span class="text-sm text-[var(--art-text-secondary)]">暂无可用平台</span>
        </div>

        <div v-else class="platform-grid">
          <div
            v-for="platform in platformList"
            :key="platform.id"
            class="platform-card"
            :class="{
              'is-selected': selectedPlatformIds.includes(platform.id),
              'is-disabled': platform.isEnable !== 1
            }"
            @click="togglePlatform(platform)"
          >
            <div class="card-checkbox">
              <ElCheckbox
                :model-value="selectedPlatformIds.includes(platform.id)"
                :disabled="platform.isEnable !== 1"
                @click.stop
                @change="togglePlatform(platform)"
              />
            </div>
            <div class="card-icon">
              <ArtSvgIcon v-if="platform.platformIcon" :icon="platform.platformIcon" :size="24" />
              <ArtSvgIcon v-else icon="ri:apps-2-line" :size="24" />
            </div>
            <div class="card-content">
              <div class="card-title">{{ platform.platformName }}</div>
              <div v-if="platform.platformDesc" class="card-desc">
                {{ platform.platformDesc }}
              </div>
            </div>
            <div class="card-badges">
              <ElTag v-if="platform.isDefault === 1" type="primary" size="small" effect="plain">
                默认
              </ElTag>
              <ElTag v-if="platform.isEnable !== 1" type="info" size="small" effect="plain">
                禁用
              </ElTag>
            </div>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="stats-section mt-4">
        <ElAlert type="success" :closable="false">
          <template #title>
            <span class="text-sm">
              已选择 <strong>{{ selectedPlatformIds.length }}</strong> 个平台，共
              <strong>{{ enabledPlatformCount }}</strong> 个可用平台
            </span>
          </template>
        </ElAlert>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="handleClose">取消</ElButton>
        <ElButton type="primary" :loading="submitting" @click="handleSubmit"> 确定授权 </ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue'
  import { ElMessage } from 'element-plus'
  import {
    getAllEnabledPlatformsApi,
    bindUserPlatformApi,
    getUserPlatformsApi,
    type PlatformSysPlatform
  } from '@/api/portal/platform'
  import type { UserSysUser } from '@/api/portal/user'

  defineOptions({ name: 'UserPlatformDialog' })

  interface Props {
    modelValue: boolean
    userData?: UserSysUser
  }

  interface Emits {
    (e: 'update:modelValue', value: boolean): void
    (e: 'success'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const loading = ref(false)
  const submitting = ref(false)
  const platformList = ref<PlatformSysPlatform[]>([])
  const selectedPlatformIds = ref<number[]>([])
  const originalPlatformIds = ref<number[]>([])

  // 可用平台数量
  const enabledPlatformCount = computed(() => {
    return platformList.value.filter((p) => p.isEnable === 1).length
  })

  // 是否全选
  const isAllSelected = computed(() => {
    const enabledIds = platformList.value.filter((p) => p.isEnable === 1).map((p) => p.id)
    return enabledIds.length > 0 && enabledIds.every((id) => selectedPlatformIds.value.includes(id))
  })

  // 监听对话框打开
  watch(
    () => props.modelValue,
    (val) => {
      if (val && props.userData) {
        initDialog()
      }
    }
  )

  /**
   * 初始化对话框
   */
  const initDialog = async (): Promise<void> => {
    loading.value = true
    try {
      // 获取所有启用的平台
      const allPlatforms = await getAllEnabledPlatformsApi()
      platformList.value = allPlatforms || []

      // 获取用户已绑定的平台
      if (props.userData?.id) {
        try {
          const userPlatforms = await getUserPlatformsApi()
          const userPlatformIds = userPlatforms.map((p) => p.id)
          selectedPlatformIds.value = [...userPlatformIds]
          originalPlatformIds.value = [...userPlatformIds]
        } catch (error) {
          console.error('获取用户平台失败:', error)
          selectedPlatformIds.value = []
          originalPlatformIds.value = []
        }
      }
    } finally {
      loading.value = false
    }
  }

  /**
   * 切换平台选择
   */
  const togglePlatform = (platform: PlatformSysPlatform): void => {
    if (platform.isEnable !== 1) return

    const index = selectedPlatformIds.value.indexOf(platform.id)
    if (index > -1) {
      selectedPlatformIds.value.splice(index, 1)
    } else {
      selectedPlatformIds.value.push(platform.id)
    }
  }

  /**
   * 全选/取消全选
   */
  const handleSelectAll = (): void => {
    if (isAllSelected.value) {
      selectedPlatformIds.value = []
    } else {
      selectedPlatformIds.value = platformList.value
        .filter((p) => p.isEnable === 1)
        .map((p) => p.id)
    }
  }

  /**
   * 提交授权
   */
  const handleSubmit = async (): Promise<void> => {
    if (!props.userData?.id) {
      ElMessage.error('用户信息不完整')
      return
    }

    submitting.value = true
    try {
      await bindUserPlatformApi({
        userId: props.userData.id,
        platformIds: selectedPlatformIds.value
      })

      ElMessage.success('平台授权成功')
      emit('success')
      handleClose()
    } finally {
      submitting.value = false
    }
  }

  /**
   * 关闭对话框
   */
  const handleClose = (): void => {
    dialogVisible.value = false
    // 重置状态
    setTimeout(() => {
      selectedPlatformIds.value = []
      originalPlatformIds.value = []
      platformList.value = []
    }, 300)
  }
</script>

<style lang="scss" scoped>
  .platform-auth-container {
    min-height: 300px;
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
  }

  .platform-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 12px;
    max-height: 400px;
    overflow-y: auto;
    padding: 2px;
  }

  .platform-card {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border: 1px solid var(--art-border-color);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(.is-disabled) {
      border-color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }

    &.is-selected {
      border-color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }

    &.is-disabled {
      opacity: 0.5;
      cursor: not-allowed;
      background: var(--art-hover-bg);
    }

    .card-checkbox {
      flex-shrink: 0;
    }

    .card-icon {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 8px;
      background: var(--art-hover-bg);
      color: var(--art-text-secondary);
      transition: all 0.2s ease;
    }

    &:hover:not(.is-disabled) .card-icon,
    &.is-selected .card-icon {
      background: var(--el-color-primary-light-8);
      color: var(--el-color-primary);
    }

    .card-content {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .card-title {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      color: var(--art-text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card-desc {
      font-size: 12px;
      line-height: 16px;
      color: var(--art-text-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card-badges {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
      flex-shrink: 0;
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  }
</style>
