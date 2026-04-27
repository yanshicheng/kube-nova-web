/**
 * 平台状态管理模块
 *
 * 提供多系统平台相关的状态管理
 *
 * 当前平台按浏览器标签页隔离，避免多个平台页面互相覆盖。
 *
 * @module store/modules/platform
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getUserPlatformsApi, type PlatformSysPlatform } from '@/api/portal/platform'
import { ElMessage } from 'element-plus'

/**
 * 平台 Store
 */
export const usePlatformStore = defineStore(
  'platform',
  () => {
    // ========== 状态定义 ==========

    /** 用户可用的平台列表 */
    const platformList = ref<PlatformSysPlatform[]>([])

    /** 当前选中的平台 ID */
    const currentPlatformId = ref<number | null>(null)

    /** 当前选中的平台信息 */
    const currentPlatform = computed(() => {
      if (!currentPlatformId.value) return null
      return platformList.value.find((p) => p.id === currentPlatformId.value) || null
    })

    /** 可用的平台列表（仅 isEnable=1） */
    const enabledPlatforms = computed(() => {
      return platformList.value.filter((p) => p.isEnable === 1)
    })

    /** 是否有可用平台 */
    const hasEnabledPlatform = computed(() => {
      return enabledPlatforms.value.length > 0
    })

    // ========== Actions ==========

    /**
     * 获取用户可用的平台列表
     * @returns 平台列表
     */
    async function fetchUserPlatforms(): Promise<PlatformSysPlatform[]> {
      try {
        const data = await getUserPlatformsApi()
        platformList.value = data || []
        return platformList.value
      } catch (error) {
        console.error('获取用户平台列表失败:', error)
        platformList.value = []
        throw error
      }
    }

    /**
     * 选择默认平台
     * 优先选择 isDefault=1 且 isEnable=1 的平台
     * 如果没有默认平台，选择第一个 isEnable=1 的平台
     * @returns 选中的平台 ID，如果没有可用平台则返回 null
     */
    function selectDefaultPlatform(): number | null {
      // 优先选择默认平台
      const defaultPlatform = platformList.value.find((p) => p.isDefault === 1 && p.isEnable === 1)

      if (defaultPlatform) {
        currentPlatformId.value = defaultPlatform.id
        console.log('选择默认平台:', defaultPlatform.platformName, defaultPlatform.id)
        return defaultPlatform.id
      }

      // 如果没有默认平台，选择第一个启用的平台
      const firstEnabledPlatform = platformList.value.find((p) => p.isEnable === 1)

      if (firstEnabledPlatform) {
        currentPlatformId.value = firstEnabledPlatform.id
        console.log(
          '选择第一个启用的平台:',
          firstEnabledPlatform.platformName,
          firstEnabledPlatform.id
        )
        return firstEnabledPlatform.id
      }

      // 没有可用平台
      currentPlatformId.value = null
      console.warn('没有可用的平台')
      return null
    }

    /**
     * 设置当前平台
     * @param platformId 平台 ID
     */
    function setCurrentPlatform(platformId: number): void {
      const platform = platformList.value.find((p) => p.id === platformId)
      if (!platform) {
        console.error('平台不存在:', platformId)
        return
      }

      if (platform.isEnable !== 1) {
        ElMessage.warning('该平台已被禁用，无法切换')
        return
      }

      currentPlatformId.value = platformId
      console.log('切换到平台:', platform.platformName, platformId)
    }

    /**
     * 验证平台是否可用
     * @param platformId 平台 ID
     * @returns 是否可用
     */
    function isPlatformEnabled(platformId: number): boolean {
      const platform = platformList.value.find((p) => p.id === platformId)
      return platform ? platform.isEnable === 1 : false
    }

    /**
     * 清空平台状态
     */
    function clearPlatformState(): void {
      platformList.value = []
      currentPlatformId.value = null
      console.log('平台状态已清空')
    }

    /**
     * 设置平台列表（用于测试或特殊场景）
     * @param platforms 平台列表
     */
    function setPlatformList(platforms: PlatformSysPlatform[]): void {
      platformList.value = platforms
    }

    // ========== 返回 ==========

    return {
      // 状态
      platformList,
      currentPlatformId,
      currentPlatform,
      enabledPlatforms,
      hasEnabledPlatform,

      // Actions
      fetchUserPlatforms,
      selectDefaultPlatform,
      setCurrentPlatform,
      isPlatformEnabled,
      clearPlatformState,
      setPlatformList
    }
  },
  {
    // 当前平台必须按标签页隔离，否则多平台同时操作会互相覆盖。
    persist: {
      key: 'platform',
      storage: sessionStorage,
      paths: ['currentPlatformId']
    }
  }
)
