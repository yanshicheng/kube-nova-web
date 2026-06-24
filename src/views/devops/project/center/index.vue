<template>
  <div class="devops-project-page art-full-height">
    <ArtSearchBar
      v-show="showSearchBar"
      ref="searchBarRef"
      v-model="searchForm"
      :items="searchItems"
      @search="handleSearch"
      @reset="handleReset"
    />

    <ElCard
      class="art-table-card"
      shadow="never"
      :style="{ 'margin-top': showSearchBar ? '12px' : '0' }"
    >
      <ArtTableHeader
        v-model:columns="columns"
        v-model:showSearchBar="showSearchBar"
        :loading="loading"
        :showZebra="true"
        :showBorder="true"
        :showHeaderBackground="true"
        :fullClass="'art-page-view'"
        :layout="'search,refresh,size,fullscreen,columns,settings'"
        @refresh="getData"
      >
        <template #left>
        </template>
      </ArtTableHeader>

      <ArtTable
        :loading="loading"
        :data="tableData"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      />
    </ElCard>

    <ElDialog
      v-model="memberDialogVisible"
      title="项目成员"
      width="760px"
      align-center
      :close-on-click-modal="false"
      @close="resetMemberDialog"
    >
      <div v-loading="memberLoading" class="member-dialog">
        <div class="member-dialog-head">
          <div>
            <strong>{{ currentMemberProject?.name || '-' }}</strong>
            <span>{{ currentMemberProject?.code || '' }}</span>
          </div>
          <ElButton type="primary" plain @click="addMemberRow">新增成员</ElButton>
        </div>
        <div class="member-row-list">
          <div v-for="(item, index) in memberRows" :key="index" class="member-row">
            <ElSelect
              v-model="item.userId"
              filterable
              placeholder="请选择用户"
              class="member-user-select"
              @change="handleMemberUserChange(item)"
            >
              <ElOption
                v-for="user in userOptions"
                :key="user.value"
                :label="user.label"
                :value="user.value"
              />
            </ElSelect>
            <ElSelect v-model="item.role" placeholder="角色" class="member-role-select">
              <ElOption
                v-for="role in memberRoleOptions"
                :key="role.value"
                :label="role.label"
                :value="role.value"
              />
            </ElSelect>
            <ElButton type="danger" plain @click="removeMemberRow(index)">删除</ElButton>
          </div>
        </div>
        <ElEmpty v-if="memberRows.length === 0" description="暂无项目成员" />
      </div>
      <template #footer>
        <ElButton :disabled="memberSubmitLoading" @click="memberDialogVisible = false">
          取消
        </ElButton>
        <ElButton type="primary" :loading="memberSubmitLoading" @click="handleMemberSubmit">
          保存
        </ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { h, onMounted, ref } from 'vue'
  import { ElButton, ElMessage, ElMessageBox } from 'element-plus'

  import { searchUserApi, type UserSysUser } from '@/api/portal/user'
  import { formatTimestamp } from '@/utils/format'
  import {
    listDevopsProjectApi,
    type DevopsProject
  } from '@/api/devops/project'

  defineOptions({ name: 'DevopsProjectCenter' })

  const loading = ref(false)
  const showSearchBar = ref(true)
  const searchBarRef = ref()
  const tableData = ref<DevopsProject[]>([])
  const searchParams = ref<Record<string, any>>({})
  const memberDialogVisible = ref(false)
  const memberSubmitLoading = ref(false)
  const memberLoading = ref(false)
  const memberRows = ref<Array<{ userId?: number; username: string; nickname: string; role: string }>>([])
  const currentMemberProject = ref<DevopsProject | null>(null)

  const searchForm = ref({
    name: undefined,
    code: undefined,
    status: undefined
  })

  const pagination = ref({
    current: 1,
    size: 20,
    total: 0
  })

  const searchItems = [
    { label: '名称', key: 'name', type: 'input', props: { clearable: true } },
    { label: '编码', key: 'code', type: 'input', props: { clearable: true } },
    { label: '状态', key: 'status', type: 'select', props: { options: [{ label: '启用', value: 1 }, { label: '停用', value: 0 }] } }
  ]

  const columns = [
    { prop: 'name', label: '名称', minWidth: 150, fixed: 'left' as const },
    { prop: 'code', label: '编码', minWidth: 140, showOverflowTooltip: true },
    {
      prop: 'status',
      label: '状态',
      width: 100,
      formatter: (row: DevopsProject) => row.status === 1 ? '启用' : '停用'
    },
    { prop: 'description', label: '描述', minWidth: 220, showOverflowTooltip: true },
    {
      prop: 'createdAt',
      label: '创建时间',
      width: 180,
      formatter: (row: DevopsProject) => formatTimestamp(row.createdAt)
    },
    {
      prop: 'operation',
      label: '操作',
      width: 80,
      fixed: 'right' as const,
      formatter: (row: DevopsProject) => h(ElButton, { link: true, type: 'primary', onClick: () => openMemberDialog(row) }, () => '成员')
    }
  ]

  const getData = async () => {
    loading.value = true
    try {
      const res = await listDevopsProjectApi({
        page: pagination.value.current,
        pageSize: pagination.value.size,
        ...searchParams.value
      })
      tableData.value = res.items || []
      pagination.value.total = res.total || 0
    } finally {
      loading.value = false
    }
  }

  const pickSearchParams = () =>
    Object.entries(searchForm.value).reduce(
      (acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') acc[key] = value
        return acc
      },
      {} as Record<string, any>
    )

  const handleSearch = async () => {
    await searchBarRef.value?.validate?.()
    searchParams.value = pickSearchParams()
    pagination.value.current = 1
    getData()
  }

  const handleReset = () => {
    searchParams.value = {}
    pagination.value.current = 1
    getData()
  }

  const handleSizeChange = (size: number) => {
    pagination.value.size = size
    pagination.value.current = 1
    getData()
  }

  const handleCurrentChange = (current: number) => {
    pagination.value.current = current
    getData()
  }

  const addMemberRow = () => {
    memberRows.value.push({ userId: undefined, username: '', nickname: '', role: 'developer' })
  }

  const removeMemberRow = (index: number) => {
    memberRows.value.splice(index, 1)
  }

  const handleMemberUserChange = (item: any) => {
    const user = users.value.find((u: any) => u.id === item.userId)
    if (user) {
      item.username = user.username
      item.nickname = user.nickname
    }
  }

  const resetMemberDialog = () => {
    memberRows.value = []
    currentMemberProject.value = null
  }

  const openMemberDialog = async (row: DevopsProject) => {
    currentMemberProject.value = row
    memberDialogVisible.value = true
    memberLoading.value = true
    try {
      const [userRes, memberRes] = await Promise.all([
        searchUserApi({ page: 1, pageSize: 200 }),
        listDevopsProjectMemberApi(row.id)
      ])
      users.value = userRes.items || []
      memberRows.value = (memberRes.items || []).map((m: DevopsProjectMember) => ({
        userId: m.userId,
        username: m.username,
        role: m.role
      }))
    } finally {
      memberLoading.value = false
    }
  }

  const handleMemberSubmit = async () => {
    if (!currentMemberProject.value) return
    const rows = memberRows.value.filter((item) => item.userId)
    memberSubmitLoading.value = true
    try {
      await setDevopsProjectMembersApi(currentMemberProject.value.id, {
        members: rows.map((item) => ({
          userId: item.userId!,
          username: item.username,
          nickname: item.nickname,
          role: item.role
        }))
      })
      ElMessage.success('项目成员已保存')
      memberDialogVisible.value = false
      await getData()
    } finally {
      memberSubmitLoading.value = false
    }
  }

  const users = ref<UserSysUser[]>([])

  
</script>

<style lang="scss" scoped>
  .devops-project-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    overflow: hidden;
  }

  .art-table-card {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }

  :deep(.art-table-card > .el-card__body) {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }

  .table-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .project-form-alert {
    margin-bottom: 16px;
  }

  .member-dialog {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .member-dialog-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px;
    background: var(--el-fill-color-extra-light);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .member-dialog-head strong,
  .member-dialog-head span {
    display: block;
    max-width: 420px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .member-dialog-head span {
    margin-top: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .member-row-list {
    display: grid;
    gap: 10px;
  }

  .member-row {
    display: grid;
    grid-template-columns: minmax(220px, 1fr) 150px 82px;
    gap: 10px;
    align-items: center;
  }

  .member-user-select,
  .member-role-select {
    width: 100%;
  }

  .form-label-help {
    display: inline-flex;
    flex-wrap: nowrap;
    gap: 4px;
    align-items: center;
    min-width: 0;
    white-space: nowrap;
  }

  .field-help-icon {
    flex: 0 0 auto;
    font-size: 14px;
    color: var(--el-text-color-secondary);
    cursor: help;
  }

  :deep(.el-dialog__body) {
    max-height: calc(100vh - 220px);
    overflow-y: auto;
  }
</style>
