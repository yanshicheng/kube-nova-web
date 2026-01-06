<template>
  <div class="billing-statement-page art-full-height">
    <!-- 搜索栏 -->
    <StatementSearch v-model="searchForm" @search="handleSearch" @reset="resetSearchParams" />

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-label">账单总数</div>
        <div class="stat-value">{{ formatNumber(summary.totalCount) }}</div>
      </div>
      <div class="stat-card highlight-purple">
        <div class="stat-label">总费用</div>
        <div class="stat-value">{{ formatCurrency(summary.totalAmount) }}</div>
      </div>
      <div class="stat-card highlight-blue">
        <div class="stat-label">CPU费用</div>
        <div class="stat-value">{{ formatCurrency(summary.cpuCost) }}</div>
      </div>
      <div class="stat-card highlight-green">
        <div class="stat-label">内存费用</div>
        <div class="stat-value">{{ formatCurrency(summary.memoryCost) }}</div>
      </div>
      <div class="stat-card highlight-orange">
        <div class="stat-label">存储费用</div>
        <div class="stat-value">{{ formatCurrency(summary.storageCost) }}</div>
      </div>
      <div class="stat-card highlight-violet">
        <div class="stat-label">GPU费用</div>
        <div class="stat-value">{{ formatCurrency(summary.gpuCost) }}</div>
      </div>
      <div class="stat-card highlight-cyan">
        <div class="stat-label">Pod费用</div>
        <div class="stat-value">{{ formatCurrency(summary.podCost) }}</div>
      </div>
      <div class="stat-card highlight-pink">
        <div class="stat-label">管理费</div>
        <div class="stat-value">{{ formatCurrency(summary.managementFee) }}</div>
      </div>
    </div>

    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <div class="table-header">
        <div class="table-title">账单明细</div>
        <div class="table-actions">
          <ElButton type="primary" plain @click="handleExport">
            <ElIcon class="mr-1"><Download /></ElIcon>
            导出Excel
          </ElButton>
        </div>
      </div>

      <!-- 数据表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        @sort-change="handleSortChange"
      />

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <span class="total-text">共 {{ formatNumber(total) }} 条记录</span>
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </ElCard>

    <!-- 账单详情弹窗 -->
    <StatementDetail v-model="detailVisible" :statement="currentStatement" />
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Download } from '@element-plus/icons-vue'
  import {
    searchBillingStatementApi,
    deleteBillingStatementApi,
    type BillingStatement,
    type BillingStatementSummary,
    type BillingStatementSearchRequest
  } from '@/api/manager/billing'
  import StatementSearch from './modules/statement-search.vue'
  import StatementDetail from './modules/statement-detail.vue'
  import { useStatementTableConfig } from './modules/table-config'

  defineOptions({ name: 'BillingStatement' })

  // 表格配置
  const { loading, deleteLoadingMap, createTableColumns } = useStatementTableConfig()

  // 数据
  const data = ref<BillingStatement[]>([])
  const total = ref(0)
  const summary = ref<BillingStatementSummary>({
    totalCount: 0,
    totalAmount: 0,
    cpuCost: 0,
    memoryCost: 0,
    storageCost: 0,
    gpuCost: 0,
    podCost: 0,
    managementFee: 0
  })

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10
  })

  // 排序
  const sortParams = reactive({
    orderField: 'billing_start_time',
    isAsc: false
  })

  // 搜索表单
  const searchForm = ref({
    startTime: undefined,
    endTime: undefined,
    clusterUuid: undefined,
    projectId: undefined,
    statementType: undefined
  })

  // 搜索参数
  const searchParams = ref<BillingStatementSearchRequest>({})

  // 详情弹窗
  const detailVisible = ref(false)
  const currentStatement = ref<BillingStatement | null>(null)

  // 格式化数字
  const formatNumber = (num: number) => {
    return num.toLocaleString('zh-CN')
  }

  // 格式化金额
  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // 查看详情
  const viewDetail = (row: BillingStatement) => {
    currentStatement.value = row
    detailVisible.value = true
  }

  // 删除账单
  const deleteStatement = async (row: BillingStatement) => {
    try {
      await ElMessageBox.confirm(
        `确定删除账单「${row.statementNo}」吗？此操作不可恢复！`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )

      deleteLoadingMap.value[row.id] = true
      await deleteBillingStatementApi(row.id)
      ElMessage.success('删除成功')
      getData()
    } catch (error: any) {
      if (error !== 'cancel') {
        console.error('删除失败:', error)
      }
    } finally {
      deleteLoadingMap.value[row.id] = false
    }
  }

  // 创建表格列
  const { columns } = createTableColumns({
    viewDetail,
    deleteStatement
  })

  // 获取数据
  const getData = async () => {
    try {
      loading.value = true
      const params: BillingStatementSearchRequest = {
        ...searchParams.value,
        page: pagination.page,
        pageSize: pagination.pageSize,
        orderField: sortParams.orderField,
        isAsc: sortParams.isAsc
      }
      const response = await searchBillingStatementApi(params)
      data.value = response.list || []
      total.value = response.total || 0
      summary.value = response.summary || {
        totalCount: 0,
        totalAmount: 0,
        cpuCost: 0,
        memoryCost: 0,
        storageCost: 0,
        gpuCost: 0,
        podCost: 0,
        managementFee: 0
      }
    } catch (error) {
      console.error('获取账单列表失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 搜索
  const handleSearch = (params: BillingStatementSearchRequest) => {
    searchParams.value = params
    pagination.page = 1
    getData()
  }

  // 重置
  const resetSearchParams = () => {
    searchParams.value = {}
    pagination.page = 1
    getData()
  }

  // 分页大小变化
  const handleSizeChange = () => {
    pagination.page = 1
    getData()
  }

  // 页码变化
  const handleCurrentChange = () => {
    getData()
  }

  // 排序变化
  const handleSortChange = ({ prop, order }: { prop: string; order: string }) => {
    if (prop && order) {
      sortParams.orderField = prop
      sortParams.isAsc = order === 'ascending'
    } else {
      sortParams.orderField = 'billing_start_time'
      sortParams.isAsc = false
    }
    getData()
  }

  // 导出Excel
  const handleExport = () => {
    ElMessage.info('功能正在开发中，敬请期待...')
  }

  // 初始化
  onMounted(() => {
    getData()
  })
</script>

<style lang="scss" scoped>
  .billing-statement-page {
    padding: 0 0 15px 0;
  }

  .stats-cards {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 12px;
    margin: 12px 0;
  }

  .stat-card {
    background: #fff;
    border-radius: 8px;
    padding: 16px 20px;
    border: 1px solid #e4e7ed;
    transition: all 0.3s;

    &:hover {
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    }

    .stat-label {
      font-size: 13px;
      color: #909399;
      margin-bottom: 8px;
    }

    .stat-value {
      font-size: 20px;
      font-weight: 600;
      color: #303133;
    }

    &.highlight-purple {
      .stat-value {
        color: #722ed1;
      }
    }

    &.highlight-blue {
      .stat-value {
        color: #1890ff;
      }
    }

    &.highlight-green {
      .stat-value {
        color: #52c41a;
      }
    }

    &.highlight-orange {
      .stat-value {
        color: #fa8c16;
      }
    }

    &.highlight-violet {
      .stat-value {
        color: #9254de;
      }
    }

    &.highlight-cyan {
      .stat-value {
        color: #13c2c2;
      }
    }

    &.highlight-pink {
      .stat-value {
        color: #eb2f96;
      }
    }
  }

  .art-table-card {
    margin-top: 0;
  }

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    .table-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
    }

    .table-actions {
      display: flex;
      gap: 8px;
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #ebeef5;

    .total-text {
      font-size: 13px;
      color: #909399;
    }
  }

  .mr-1 {
    margin-right: 4px;
  }

  @media (max-width: 1600px) {
    .stats-cards {
      grid-template-columns: repeat(4, 1fr);
    }
  }

  @media (max-width: 1200px) {
    .stats-cards {
      grid-template-columns: repeat(4, 1fr);
    }
  }

  @media (max-width: 768px) {
    .stats-cards {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>
