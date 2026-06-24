import request from '@/utils/http'

const PROJECT_BASE = '/portal/v1/project'

// ========== 类型定义 ==========

/** 项目信息 */
export interface PortalProject {
  id: number
  name: string
  uuid: string
  isSystem: number
  description: string
  createdBy: string
  updatedBy: string
  createdAt: number
  updatedAt: number
}

/** 创建项目请求 */
export interface CreateProjectReq {
  name: string
  isSystem?: number
  description?: string
  createdBy?: string
}

/** 更新项目请求 */
export interface UpdateProjectReq {
  id: number
  name: string
  description?: string
  updatedBy?: string
}

/** 删除项目请求 */
export interface DeleteProjectReq {
  id: number
  updatedBy?: string
}

/** 搜索项目请求 */
export interface ListProjectsReq {
  page?: number
  pageSize?: number
  name?: string
  uuid?: string
  isSystem?: number
}

/** 搜索项目响应 */
export interface ListProjectsResp {
  data: PortalProject[]
  total: number
}

// ========== API 方法 ==========

/** 创建项目 */
export function createProjectApi(data: CreateProjectReq) {
  return request.post<{ id: number; uuid: string }>({
    url: `${PROJECT_BASE}/create`,
    data
  })
}

/** 更新项目 */
export function updateProjectApi(data: UpdateProjectReq) {
  return request.put<Record<string, never>>({
    url: `${PROJECT_BASE}/update`,
    data
  })
}

/** 删除项目 */
export function deleteProjectApi(data: DeleteProjectReq) {
  return request.del<Record<string, never>>({
    url: `${PROJECT_BASE}/delete`,
    data
  })
}

/** 获取项目详情 */
export function getProjectApi(id: number) {
  return request.get<{ data: PortalProject }>({
    url: `${PROJECT_BASE}/get`,
    params: { id }
  })
}

/** 搜索项目列表 */
export function listProjectsApi(params: ListProjectsReq) {
  return request.get<ListProjectsResp>({
    url: `${PROJECT_BASE}/list`,
    params
  })
}

/** 批量获取项目 */
export function batchGetProjectsApi(ids: number[]) {
  return request.get<ListProjectsResp>({
    url: `${PROJECT_BASE}/batch`,
    params: { ids: ids.join(',') }
  })
}
