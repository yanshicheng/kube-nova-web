# Ingress Host 监控组件使用指南

## 概述

本目录包含 Ingress Host 级别监控相关的组件，可以在多个场景下复用。

## 组件列表

### 1. HostMetricsMonitor (弹窗版本)

完整的 Host 监控弹窗组件，展示详细的监控指标。

**位置**: `components/HostMetricsMonitor.vue`

**Props**:
- `visible`: boolean - 是否显示弹窗
- `clusterUuid`: string - 集群 UUID
- `host`: string - 主机名

**Events**:
- `close`: 关闭弹窗时触发

**使用示例**:
```vue
<template>
  <ElButton @click="showMonitor">查看监控</ElButton>

  <HostMetricsMonitor
    :visible="monitorVisible"
    :cluster-uuid="clusterUuid"
    :host="selectedHost"
    @close="monitorVisible = false"
  />
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import HostMetricsMonitor from './components/HostMetricsMonitor.vue'

  const monitorVisible = ref(false)
  const clusterUuid = ref('your-cluster-uuid')
  const selectedHost = ref('example.com')

  const showMonitor = () => {
    monitorVisible.value = true
  }
</script>
```

**功能特点**:
- 时间范围选择（1小时、6小时、24小时、7天）
- 实时刷新
- 核心指标概览（QPS、活跃连接、P95延迟、错误率）
- 流量趋势图表（支持表格/图表切换）
- 延迟分布（P50、P95、P99、平均）
- 状态码分布（2xx、3xx、4xx、5xx）
- Top 错误统计
- 按路径统计
- 汇总统计

### 2. HostMetricsPanel (内嵌版本)

可内嵌到页面的 Host 监控面板组件。

**位置**: `components/HostMetricsPanel.vue`

**Props**:
- `clusterUuid`: string - 集群 UUID
- `host`: string - 主机名
- `showTimeRangeSelector`: boolean - 是否显示时间选择器（默认 true）
- `autoLoad`: boolean - 是否自动加载数据（默认 true）

**暴露方法**:
- `refresh()`: 刷新数据
- `loadMetrics()`: 加载数据

**使用示例**:
```vue
<template>
  <div>
    <ElButton @click="refreshMetrics">刷新</ElButton>
    <HostMetricsPanel
      ref="metricsPanelRef"
      :cluster-uuid="clusterUuid"
      :host="selectedHost"
      :show-time-range-selector="true"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import HostMetricsPanel from './components/HostMetricsPanel.vue'

  const metricsPanelRef = ref()
  const clusterUuid = ref('your-cluster-uuid')
  const selectedHost = ref('example.com')

  const refreshMetrics = () => {
    metricsPanelRef.value?.refresh()
  }
</script>
```

**功能特点**:
- 紧凑的卡片式布局
- 核心指标展示
- 可折叠的详细信息
- 支持手动刷新
- 可禁用时间选择器

### 3. TrendChart

趋势图表组件，展示监控数据的时间序列变化。

**位置**: `components/TrendChart.vue`

**Props**:
- `data`: HostMetricDataPoint[] - 监控数据点数组
- `height`: string - 图表高度（默认 '200px'）

**使用示例**:
```vue
<template>
  <TrendChart :data="metricsData" height="300px" />
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import TrendChart from './components/TrendChart.vue'
  import type { HostMetricDataPoint } from '@/api'

  const metricsData = ref<HostMetricDataPoint[]>([])
</script>
```

## API 接口

### getHostMetricsApi

获取单个 Host 的监控数据。

```typescript
import { getHostMetricsApi } from '@/api'

const response = await getHostMetricsApi({
  clusterUuid: 'cluster-uuid',
  host: 'example.com',
  start: '1704067200000', // 可选：开始时间戳
  end: '1704153600000',   // 可选：结束时间戳
  step: '1m'              // 可选：查询步长
})

console.log(response.data) // HostMetrics
```

### getMultiHostMetricsApi

批量获取多个 Host 的监控数据。

```typescript
import { getMultiHostMetricsApi } from '@/api'

const response = await getMultiHostMetricsApi({
  clusterUuid: 'cluster-uuid',
  hosts: ['example.com', 'test.com', 'api.com'],
  start: '1704067200000',
  end: '1704153600000'
})

console.log(response.data) // HostMetrics[]
```

## 数据类型

### HostMetrics

```typescript
interface HostMetrics {
  host: string                    // 主机名
  start: number                   // 开始时间
  end: number                     // 结束时间
  current: HostMetricSnapshot     // 当前快照
  statusCodes: HostStatusCodeDistribution  // 状态码分布
  errorRate: HostErrorRateStats   // 错误率
  latency: HostLatencyStats       // 延迟统计
  summary: HostMetricsSummary     // 汇总信息
  trend: HostMetricDataPoint[]    // 趋势数据
  byPath: HostPathMetrics[]       // 按路径统计
}
```

## 使用场景

### 场景 1: Ingress 列表页的监控弹窗

参考 `index.vue` 中的实现：

```typescript
const handleMonitor = (row: IngressListItem) => {
  const host = row.hosts?.[0] || row.name
  currentHost.value = host
  monitorVisible.value = true
}
```

### 场景 2: 应用详情页的监控面板

```vue
<template>
  <ElCard>
    <template #header>
      <span>Ingress 监控</span>
    </template>
    <HostMetricsPanel
      :cluster-uuid="clusterUuid"
      :host="ingressHost"
      :show-time-range-selector="false"
    />
  </ElCard>
</template>
```

### 场景 3: 监控大屏的多 Host 展示

```vue
<template>
  <div class="monitor-dashboard">
    <div v-for="host in hosts" :key="host" class="host-panel">
      <HostMetricsPanel
        :cluster-uuid="clusterUuid"
        :host="host"
        :auto-load="true"
      />
    </div>
  </div>
</template>
```

## 样式定制

所有组件都使用了 scoped 样式，如需定制可以通过以下方式：

1. 使用 `::v-deep` 或 `:deep()` 修改内部样式
2. 覆盖 CSS 变量
3. 自定义主题色

## 注意事项

1. **时间格式**: API 使用毫秒级时间戳（字符串格式）
2. **数据更新**: 弹窗组件会在打开时自动加载数据
3. **错误处理**: 组件内部已处理错误，会显示错误提示
4. **性能建议**: 对于大量数据，建议使用 `HostMetricsPanel` 而非 `HostMetricsMonitor`

## 依赖项

- Vue 3
- Element Plus
- ECharts (仅 TrendChart)
- API: @/api/console/ingress-monitor

## 更新日志

- 2025-01: 初始版本，支持基础的 Host 监控功能
- 支持单个和批量查询接口
- 提供弹窗和内嵌两种展示方式
