<template>
  <div class="project-page art-full-height">
    <ProjectSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="resetSearchParams"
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
        :showZebra="false"
        :showBorder="true"
        :showHeaderBackground="true"
        :fullClass="'art-page-view'"
        :layout="'search,refresh,size,fullscreen,columns,settings'"
        @refresh="refreshData"
      >
        <template #left>
          <ElSpace wrap>
            <ElButton type="primary" @click="handleAddProject" :disabled="submitLoading">
              新建项目
            </ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        :stripe="false"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      />
    </ElCard>

    <ProjectDialog
      v-model:visible="dialogVisible"
      :editData="editData"
      :submitLoading="submitLoading"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import ProjectSearch from './modules/project-search.vue'
  import ProjectDialog from './modules/project-dialog.vue'
  import { useProjectTableConfig } from './modules/table-config'
  import { listProjectsApi, createProjectApi, updateProjectApi, deleteProjectApi } from '@/api'

  defineOptions({ name: 'SystemProjectManagement' })

  const { loading, showSearchBar, deleteLoadingMap, submitLoading, createTableColumns } =
    useProjectTableConfig()

  const dialogVisible = ref(false)
  const editData = ref<any>(null)
  const data = ref<any[]>([])

  const searchForm = ref({
    name: undefined as string | undefined,
    uuid: undefined as string | undefined
  })

  const searchParams = ref<any>({})

  const pagination = ref({
    current: 1,
    size: 10,
    total: 0
  })

  const handleEditProject = (row: any) => {
    if (row.isSystem === 1) {
      ElMessage.warning('系统项目不允许编辑')
      return
    }
    if (submitLoading.value) return
    editData.value = row
    dialogVisible.value = true
  }

  const handleDeleteProject = async (id: number) => {
    if (submitLoading.value) return
    const project = data.value.find((item: any) => item.id === id)
    if (project && project.isSystem === 1) {
      ElMessage.warning('系统项目不允许删除')
      return
    }

    try {
      await ElMessageBox.confirm(
        '确定要删除该项目吗？删除后相关的资源配置也会被清除。',
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )

      deleteLoadingMap.value[id] = true
      await deleteProjectApi({ id })
      ElMessage.success('删除成功')
      refreshData()
    } catch {
      // 用户取消或请求失败
    } finally {
      deleteLoadingMap.value[id] = false
    }
  }

  const { columns } = createTableColumns({ handleEditProject, handleDeleteProject })

  const getData = async () => {
    try {
      loading.value = true
      const params = {
        page: pagination.value.current,
        pageSize: pagination.value.size,
        ...searchParams.value
      }
      const response = await listProjectsApi(params)
      data.value = response.data || []
      pagination.value.total = response.total || 0
    } catch {
      // 请求失败
    } finally {
      loading.value = false
    }
  }

  const refreshData = () => {
    getData()
  }

  const handleSearch = (params: Record<string, any>) => {
    searchParams.value = params
    pagination.value.current = 1
    getData()
  }

  const resetSearchParams = () => {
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

  const handleAddProject = () => {
    if (submitLoading.value) return
    editData.value = null
    dialogVisible.value = true
  }

  const handleSubmit = async (formData: any) => {
    submitLoading.value = true
    try {
      if (formData.id) {
        await updateProjectApi({
          id: formData.id,
          name: formData.name,
          description: formData.description
        })
        ElMessage.success('更新成功')
      } else {
        await createProjectApi({
          name: formData.name,
          description: formData.description
        })
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      refreshData()
    } catch {
      // 请求失败
    } finally {
      submitLoading.value = false
    }
  }

  onMounted(() => {
    getData()
  })
</script>

<style lang="scss" scoped>
  .project-page {
    padding-bottom: 15px;
  }
</style>
