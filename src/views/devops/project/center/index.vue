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
          <ElButton type="primary" @click="openDialog('add')">新增</ElButton>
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
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '新增项目' : '编辑项目'"
      width="680px"
      align-center
      :close-on-click-modal="false"
      @close="resetForm"
    >
      <ElForm
        ref="formRef"
        v-loading="dialogLoading"
        element-loading-text="加载中..."
        :model="formData"
        :rules="rules"
        label-width="150px"
        :disabled="submitLoading || dialogLoading"
      >
        <ElAlert
          v-if="buildChannelOptions.length === 0"
          class="project-form-alert"
          title="请先在渠道中心为构建渠道分组添加 Jenkins 或 Tekton 实例"
          type="warning"
          show-icon
          :closable="false"
        />
        <ElRow :gutter="16">
          <ElCol :span="14">
            <ElFormItem label="名称" prop="name">
              <template #label>
                <span class="form-label-help">
                  名称
                  <ElTooltip :content="formHelpText('name')" placement="top">
                    <ElIcon class="field-help-icon"><QuestionFilled /></ElIcon>
                  </ElTooltip>
                </span>
              </template>
              <ElInput v-model="formData.name" :disabled="submitLoading" placeholder="请输入名称" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="10">
            <ElFormItem label="状态" prop="status">
              <ElRadioGroup v-model="formData.status" :disabled="submitLoading">
                <ElRadio :value="1">启用</ElRadio>
                <ElRadio :value="0">停用</ElRadio>
              </ElRadioGroup>
            </ElFormItem>
          </ElCol>
        </ElRow>
        <ElFormItem label="构建渠道" prop="buildChannelIds">
          <template #label>
            <span class="form-label-help">
              构建渠道
              <ElTooltip :content="formHelpText('buildChannelIds')" placement="top">
                <ElIcon class="field-help-icon"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
          <ElSelect
            v-model="formData.buildChannelIds"
            :disabled="submitLoading"
            multiple
            filterable
            collapse-tags
            collapse-tags-tooltip
            placeholder="请选择一个或多个构建渠道"
            style="width: 100%"
            @change="handleBuildChannelsChange"
            @visible-change="handleBuildChannelVisibleChange"
          >
            <ElOption
              v-for="item in buildChannelOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="默认构建渠道" prop="defaultEngineChannelId">
          <template #label>
            <span class="form-label-help">
              默认构建渠道
              <ElTooltip :content="formHelpText('defaultEngineChannelId')" placement="top">
                <ElIcon class="field-help-icon"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
          <ElSelect
            v-model="formData.defaultEngineChannelId"
            :disabled="submitLoading"
            filterable
            placeholder="请选择默认构建渠道"
            style="width: 100%"
            @visible-change="handleBuildChannelVisibleChange"
          >
            <ElOption
              v-for="item in defaultChannelOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="项目描述" prop="description">
          <ElInput
            v-model="formData.description"
            :disabled="submitLoading"
            type="textarea"
            :rows="3"
            placeholder="请输入项目描述"
          />
        </ElFormItem>
        <ElFormItem label="扩展配置" prop="extraConfig">
          <template #label>
            <span class="form-label-help">
              扩展配置
              <ElTooltip :content="formHelpText('extraConfig')" placement="top">
                <ElIcon class="field-help-icon"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
          <ElInput
            v-model="formData.extraConfig"
            :disabled="submitLoading"
            type="textarea"
            :rows="4"
            placeholder="请输入 JSON 配置"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton :disabled="submitLoading || dialogLoading" @click="dialogVisible = false">
          取消
        </ElButton>
        <ElButton
          type="primary"
          :loading="submitLoading"
          :disabled="dialogLoading"
          @click="handleSubmit"
        >
          {{ dialogType === 'add' ? '新增' : '保存' }}
        </ElButton>
      </template>
    </ElDialog>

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
  import { computed, h, onActivated, onMounted, reactive, ref } from 'vue'
  import { ElButton, ElMessage, ElMessageBox, ElSwitch } from 'element-plus'
  import type { FormInstance, FormRules } from 'element-plus'
  import { formatTimestamp } from '@/utils/format'
  import {
    createDevopsProjectApi,
    deleteDevopsProjectApi,
    listDevopsProjectChannelBindingApi,
    listDevopsProjectMemberApi,
    listDevopsProjectApi,
    setDevopsProjectMembersApi,
    updateDevopsProjectApi,
    type DevopsProject,
    type DevopsProjectForm,
    type DevopsProjectMember
  } from '@/api/devops/project'
  import {
    listDevopsChannelApi,
    listDevopsChannelGroupApi,
    type DevopsChannel
  } from '@/api/devops/channel'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { searchUserApi, type UserSysUser } from '@/api/portal/user'

  defineOptions({ name: 'DevopsProjectCenter' })

  const loading = ref(false)
  const submitLoading = ref(false)
  const dialogLoading = ref(false)
  const showSearchBar = ref(true)
  const searchBarRef = ref()
  const formRef = ref<FormInstance>()
  const dialogVisible = ref(false)
  const memberDialogVisible = ref(false)
  const dialogType = ref<'add' | 'edit'>('add')
  const currentId = ref('')
  const tableData = ref<DevopsProject[]>([])
  const buildChannels = ref<DevopsChannel[]>([])
  const users = ref<UserSysUser[]>([])
  const currentMemberProject = ref<DevopsProject | null>(null)
  const memberRows = ref<
    Array<{ userId?: number; username: string; nickname: string; role: string }>
  >([])
  const searchParams = ref<Record<string, any>>({})
  const memberLoading = ref(false)
  const memberSubmitLoading = ref(false)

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

  const defaultForm = (): DevopsProjectForm => ({
    name: '',
    description: '',
    defaultEngineChannelId: '',
    buildChannelIds: [],
    status: 1,
    extraConfig: ''
  })

  const formData = reactive<DevopsProjectForm>(defaultForm())

  const rules: FormRules = {
    name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
    buildChannelIds: [
      { type: 'array', required: true, message: '请选择构建渠道', trigger: 'change' }
    ],
    defaultEngineChannelId: [{ required: true, message: '请选择默认构建渠道', trigger: 'change' }]
  }

  const statusOptions = [
    { label: '启用', value: 1 },
    { label: '停用', value: 0 }
  ]

  const memberRoleOptions = [
    { label: '负责人', value: 'owner' },
    { label: '维护者', value: 'maintainer' },
    { label: '开发者', value: 'developer' },
    { label: '只读成员', value: 'viewer' }
  ]

  const userOptions = computed(() =>
    users.value.map((item) => ({
      label: `${item.nickname || item.username}（${item.username}）`,
      value: item.id
    }))
  )

  const searchItems = computed(() => [
    { label: '名称', key: 'name', type: 'input', props: { clearable: true } },
    { label: '编码', key: 'code', type: 'input', props: { clearable: true } },
    {
      label: '状态',
      key: 'status',
      type: 'select',
      props: { clearable: true, options: statusOptions }
    }
  ])

  const buildChannelOptions = computed(() =>
    buildChannels.value.map((item) => ({
      label: `${item.name}（${item.channelType}）`,
      value: item.id,
      channelType: item.channelType
    }))
  )

  const defaultChannelOptions = computed(() =>
    buildChannelOptions.value.filter((item) => formData.buildChannelIds?.includes(item.value))
  )

  const channelNameMap = computed(() =>
    buildChannels.value.reduce(
      (acc, item) => {
        acc[item.id] = item.name
        return acc
      },
      {} as Record<string, string>
    )
  )

  const formHelpText = (key: string) => {
    const texts: Record<string, string> = {
      name: '展示名称，项目编码由后台自动生成。',
      buildChannelIds: '只能选择构建渠道分组下的启用实例，可绑定多个。',
      defaultEngineChannelId: '默认构建渠道必须来自已选择的构建渠道，用于没有指定渠道时执行构建。',
      extraConfig: '项目扩展 JSON 配置，非必填，用于后续流水线或部署参数扩展。'
    }
    return texts[key] || ''
  }

  const columns = computed(() => [
    { prop: 'name', label: '名称', minWidth: 150, fixed: 'left' as const },
    { prop: 'code', label: '编码', minWidth: 140, showOverflowTooltip: true },
    {
      prop: 'defaultEngineChannelId',
      label: '默认构建渠道',
      minWidth: 150,
      formatter: (row: DevopsProject) => channelNameMap.value[row.defaultEngineChannelId] || '-'
    },
    {
      prop: 'status',
      label: '状态',
      width: 100,
      formatter: (row: DevopsProject) =>
        h(ElSwitch, {
          modelValue: row.status === 1,
          onUpdateModelValue: (val: boolean) => handleStatusChange(row, val)
        })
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
      width: 190,
      fixed: 'right' as const,
      formatter: (row: DevopsProject) =>
        h('div', { class: 'table-actions' }, [
          h(
            ElButton,
            { link: true, type: 'primary', onClick: () => openDialog('edit', row) },
            () => '编辑'
          ),
          h(
            ElButton,
            { link: true, type: 'success', onClick: () => openMemberDialog(row) },
            () => '成员'
          ),
          h(
            ElButton,
            { link: true, type: 'danger', onClick: () => handleDelete(row) },
            () => '删除'
          )
        ])
    }
  ])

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

  const getBuildChannels = async () => {
    const groupRes = await listDevopsChannelGroupApi({
      page: 1,
      pageSize: 200,
      status: 1
    })
    const buildGroup = (groupRes.items || []).find((item) => item.code === 'build_engine')
    if (!buildGroup) {
      buildChannels.value = []
      return
    }
    const res = await listDevopsChannelApi({
      page: 1,
      pageSize: 200,
      status: 1,
      groupId: buildGroup.id
    })
    buildChannels.value = (res.items || []).filter((item) => !item.isSystem)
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

  const openDialog = async (type: 'add' | 'edit', row?: DevopsProject) => {
    dialogType.value = type
    currentId.value = row?.id || ''
    Object.assign(formData, defaultForm(), row || {})
    dialogVisible.value = true
    dialogLoading.value = true
    try {
      await getBuildChannels()
      if (type === 'edit' && row?.id) {
        await loadProjectBuildBindings(row.id)
      }
    } finally {
      dialogLoading.value = false
    }
  }

  const loadProjectBuildBindings = async (projectId: string) => {
    const bindings = await getProjectBuildBindings(projectId)
    formData.buildChannelIds = bindings.map((item) => item.channelId)
    const defaultBinding = bindings.find((item) => item.isDefault)
    formData.defaultEngineChannelId =
      defaultBinding?.channelId ||
      formData.defaultEngineChannelId ||
      formData.buildChannelIds[0] ||
      ''
  }

  const getProjectBuildBindings = async (projectId: string) => {
    const res = await listDevopsProjectChannelBindingApi({
      page: 1,
      pageSize: 50,
      projectId,
      usageScope: 'build',
      status: 1
    })
    return res.items || []
  }

  const resetForm = () => {
    dialogLoading.value = false
    currentId.value = ''
    Object.assign(formData, defaultForm())
    formRef.value?.clearValidate()
  }

  const handleSubmit = async () => {
    if (
      !defaultChannelOptions.value.some((item) => item.value === formData.defaultEngineChannelId)
    ) {
      formData.defaultEngineChannelId = defaultChannelOptions.value[0]?.value || ''
    }
    await formRef.value?.validate()
    submitLoading.value = true
    try {
      if (dialogType.value === 'add') {
        await createDevopsProjectApi(formData)
        ElMessage.success('新增成功')
      } else {
        await updateDevopsProjectApi(currentId.value, formData)
        ElMessage.success('保存成功')
      }
      dialogVisible.value = false
      await getData()
    } finally {
      submitLoading.value = false
    }
  }

  const handleStatusChange = async (row: DevopsProject, val: boolean) => {
    const bindings = await getProjectBuildBindings(row.id)
    const buildChannelIds = bindings.map((item) => item.channelId)
    const defaultBinding = bindings.find((item) => item.isDefault)
    await updateDevopsProjectApi(row.id, {
      ...row,
      buildChannelIds,
      defaultEngineChannelId: defaultBinding?.channelId || row.defaultEngineChannelId,
      status: val ? 1 : 0
    })
    row.status = val ? 1 : 0
    ElMessage.success('状态更新成功')
    await getData()
  }

  const handleBuildChannelsChange = () => {
    if (
      !defaultChannelOptions.value.some((item) => item.value === formData.defaultEngineChannelId)
    ) {
      formData.defaultEngineChannelId = defaultChannelOptions.value[0]?.value || ''
    }
  }

  const handleDelete = async (row: DevopsProject) => {
    await ElMessageBox.confirm(`确定删除项目"${row.name}"吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteDevopsProjectApi(row.id)
    ElMessage.success('删除成功')
    await getData()
  }

  const loadUsers = async () => {
    const res = await searchUserApi({ page: 1, pageSize: 200 })
    users.value = res.items || []
  }

  const openMemberDialog = async (row: DevopsProject) => {
    currentMemberProject.value = row
    memberDialogVisible.value = true
    memberLoading.value = true
    try {
      await loadUsers()
      const res = await listDevopsProjectMemberApi({
        page: 1,
        pageSize: 200,
        projectId: row.id,
        status: 1
      })
      memberRows.value = (res.items || []).map((item: DevopsProjectMember) => ({
        userId: item.userId,
        username: item.username,
        nickname: item.nickname,
        role: item.role || 'developer'
      }))
    } finally {
      memberLoading.value = false
    }
  }

  const resetMemberDialog = () => {
    currentMemberProject.value = null
    memberRows.value = []
  }

  const addMemberRow = () => {
    memberRows.value.push({ userId: undefined, username: '', nickname: '', role: 'developer' })
  }

  const removeMemberRow = (index: number) => {
    memberRows.value.splice(index, 1)
  }

  const handleMemberUserChange = (row: {
    userId?: number
    username: string
    nickname: string
    role: string
  }) => {
    const user = users.value.find((item) => item.id === row.userId)
    row.username = user?.username || ''
    row.nickname = user?.nickname || ''
  }

  const handleMemberSubmit = async () => {
    if (!currentMemberProject.value) return
    const rows = memberRows.value.filter((item) => item.userId)
    const uniqueRows = rows.filter(
      (item, index, array) => array.findIndex((target) => target.userId === item.userId) === index
    )
    memberSubmitLoading.value = true
    try {
      await setDevopsProjectMembersApi(currentMemberProject.value.id, {
        members: uniqueRows.map((item) => ({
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

  const handleBuildChannelVisibleChange = async (visible: boolean) => {
    if (visible) {
      await getBuildChannels()
      handleBuildChannelsChange()
    }
  }

  const refreshPage = async () => {
    await getBuildChannels()
    await getData()
  }

  let activatedOnce = false
  onMounted(refreshPage)
  onActivated(async () => {
    if (!activatedOnce) {
      activatedOnce = true
      return
    }
    await refreshPage()
  })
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
