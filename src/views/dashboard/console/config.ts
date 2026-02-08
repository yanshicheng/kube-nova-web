/**
 * 平台介绍页面配置
 * Platform Introduction Page Configuration
 */

export interface PlatformFeature {
  icon: string
  title: string
  description: string
}

export interface PlatformHighlight {
  value: string
  suffix?: string
  label: string
}

export interface PlatformConfig {
  id: number
  name: string
  enName: string // 新增英文名，增加设计感
  subtitle: string
  description: string
  themeColor: string // 主题色
  bgGradient: string // 背景弥散光
  icon: string
  highlights: PlatformHighlight[]
  features: PlatformFeature[]
  capabilities: string[]
}

export const platformConfigs: Record<number, PlatformConfig> = {
  // ==========================================
  // ID 1: 容器云平台 (Kube Nova)
  // ==========================================
  1: {
    id: 1,
    name: '容器云平台',
    enName: 'Container Cloud',
    subtitle: '企业级云原生基础设施底座',
    description:
      '基于 Kubernetes 构建的高性能容器管理平台。提供从集群全生命周期管理、应用编排、可观测性到多云调度的全栈能力，助您构建弹性、可靠的数字化基础设施。',
    themeColor: '#3b82f6', // 蓝色系
    bgGradient:
      'radial-gradient(circle at 10% 20%, rgba(59, 130, 246, 0.15) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(37, 99, 235, 0.1) 0%, transparent 40%)',
    icon: 'ri:ship-2-line',
    highlights: [
      { value: '99.99', suffix: '%', label: '服务可用性' },
      { value: '1000', suffix: '+', label: '节点规模支持' },
      { value: 'ms', suffix: '级', label: '弹性伸缩响应' },
      { value: '0', suffix: '故障', label: '自动化运维' }
    ],
    features: [
      {
        icon: 'ri:cloud-windy-line',
        title: '多云集群统管',
        description: '统一纳管公有云、私有云及边缘集群，实现跨云资源的全局视图与统一调度。'
      },
      {
        icon: 'ri:database-2-line',
        title: '企业级镜像中心',
        description: '集成 Harbor 高可用方案，支持镜像安全扫描、漏洞阻断及多地跨数据中心同步。'
      },
      {
        icon: 'ri:shield-keyhole-line',
        title: '多租户安全隔离',
        description: '基于 Namespace 的硬隔离机制，结合 RBAC 权限体系，确保业务数据的绝对安全。'
      },
      {
        icon: 'ri:dashboard-3-line',
        title: '全栈可观测性',
        description: '内置 Prometheus 监控体系，提供从基础设施到应用链路的端到端可视化监控。'
      },
      {
        icon: 'ri:cpu-line',
        title: '智能资源调度',
        description: '支持 CPU/GPU 异构资源调度，通过潮汐混部技术提升资源利用率至 60% 以上。'
      },
      {
        icon: 'ri:apps-line',
        title: '应用全生命周期',
        description: '提供可视化的工作负载管理，支持一键部署、滚动更新、灰度发布及自动回滚。'
      }
    ],
    capabilities: [
      '多集群联邦管理',
      'GPU 算力虚拟化',
      'HPA/VPA 弹性伸缩',
      '服务网格集成',
      '存储卷动态供给',
      '网络策略(NetworkPolicy)',
      '节点自动扩缩容',
      '审计日志留存'
    ]
  },

  // ==========================================
  // ID 2: 微服务平台 (Microservice)
  // ==========================================
  2: {
    id: 2,
    name: '微服务治理',
    enName: 'Microservice Governance',
    subtitle: '新一代服务网格治理中心',
    description:
      '基于 Istio 架构的非侵入式微服务治理平台。提供流量精细化控制、服务熔断降级、全链路追踪等核心能力，解决微服务架构下的复杂治理难题。',
    themeColor: '#10b981', // 绿色系
    bgGradient:
      'radial-gradient(circle at 10% 20%, rgba(16, 185, 129, 0.15) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(5, 150, 105, 0.1) 0%, transparent 40%)',
    icon: 'ri:links-line',
    highlights: [
      { value: '100', suffix: '%', label: '无侵入接入' },
      { value: 'L7', suffix: '层', label: '流量精细管控' },
      { value: 'Sec', suffix: '级', label: '故障定位速度' },
      { value: 'TLS', suffix: '', label: '全链路加密' }
    ],
    features: [
      {
        icon: 'ri:flow-chart',
        title: '智能流量路由',
        description: '支持基于权重、Header、Cookie 的灰度发布策略，实现金丝雀发布与蓝绿部署。'
      },
      {
        icon: 'ri:shield-flash-line',
        title: '服务熔断限流',
        description: '可视化的熔断器与限流器配置，自动隔离异常服务，防止雪崩效应，保障系统稳健。'
      },
      {
        icon: 'ri:treasure-map-line',
        title: '全链路追踪',
        description: '集成 Jaeger 链路追踪，自动串联微服务调用链，快速定位性能瓶颈与异常节点。'
      },
      {
        icon: 'ri:eye-2-line',
        title: '服务拓扑感知',
        description: '自动生成微服务依赖拓扑图，实时监控服务间的调用关系、QPS、延迟与错误率。'
      },
      {
        icon: 'ri:lock-password-line',
        title: '零信任安全',
        description: '默认开启 mTLS 双向认证，提供服务间的细粒度访问控制策略，构建零信任网络。'
      },
      {
        icon: 'ri:equalizer-line',
        title: '统一配置中心',
        description: '支持配置动态下发与热加载，解决微服务架构下配置文件分散、难以管理的问题。'
      }
    ],
    capabilities: [
      'Istio 服务网格',
      '流量镜像(Mirroring)',
      '故障注入演练',
      '离群实例驱逐',
      '服务访问黑白名单',
      '调用链分析',
      '网关(Gateway)管理',
      'WASM 插件扩展'
    ]
  },

  // ==========================================
  // ID 3: DevOps 平台
  // ==========================================
  3: {
    id: 3,
    name: 'DevOps 平台',
    enName: 'DevOps Center',
    subtitle: '一站式研发效能平台',
    description:
      '打通需求、开发、测试、部署全流程的研发效能平台。通过高度自动化的流水线与 GitOps 最佳实践，显著提升软件交付速度与质量。',
    themeColor: '#8b5cf6', // 紫色系
    bgGradient:
      'radial-gradient(circle at 10% 20%, rgba(139, 92, 246, 0.15) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(124, 58, 237, 0.1) 0%, transparent 40%)',
    icon: 'ri:rocket-2-line',
    highlights: [
      { value: '10', suffix: '倍', label: '部署效率提升' },
      { value: 'CI/CD', suffix: '', label: '全流程自动化' },
      { value: 'Git', suffix: 'Ops', label: '最佳实践落地' },
      { value: '安全', suffix: '', label: '代码扫描左移' }
    ],
    features: [
      {
        icon: 'ri:git-merge-line',
        title: '代码持续集成',
        description: '无缝对接 GitLab/GitHub，支持代码提交自动触发构建、单元测试与代码质量扫描。'
      },
      {
        icon: 'ri:node-tree',
        title: '可视化流水线',
        description: '拖拽式编排 CI/CD 流水线，内置 50+ 种常用插件，支持串并行、审批流与人工卡点。'
      },
      {
        icon: 'ri:docker-line',
        title: '云原生构建',
        description: '基于 Kubernetes 的动态构建节点，资源按需分配，从容应对高并发构建任务。'
      },
      {
        icon: 'ri:price-tag-3-line',
        title: '制品版本管理',
        description:
          '统一管理 Docker 镜像、Helm Chart、Jar 包等制品，建立制品与源代码的可追溯关系。'
      },
      {
        icon: 'ri:server-line',
        title: '多环境部署',
        description: '定义开发、测试、生产等多套环境，实现应用在不同环境间的一键晋级与差异化配置。'
      },
      {
        icon: 'ri:file-list-3-line',
        title: '研发效能度量',
        description: '基于 DORA 指标体系，自动统计部署频率、变更失败率等核心指标，驱动效能改进。'
      }
    ],
    capabilities: [
      'Pipeline as Code',
      '静态代码扫描(Sonar)',
      '制品晋级管理',
      'ArgoCD 集成',
      '自动化接口测试',
      '发布审批流',
      '环境配置漂移检测',
      '研发效能看板'
    ]
  }
}

export function getPlatformConfig(platformId: number): PlatformConfig | null {
  return platformConfigs[platformId] || null
}

export function getDefaultPlatformConfig(): PlatformConfig {
  return platformConfigs[1]
}
