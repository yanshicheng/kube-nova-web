// Type declarations for NetworkPolicy module
declare module 'lucide-vue-next' {
  export const Database: any
  export const Tag: any
  export const Target: any
  export const ArrowDown: any
  export const ArrowUp: any
  export const FormInput: any
  export const Code: any
  export const Plus: any
  export const Trash2: any
  export const XCircle: any
  export const FileText: any
  export const HelpCircle: any
}

declare module '@/api/workload/selector' {
  export function getWorkloadResourceListApi(params: any): Promise<any>
  export function getWorkloadPodSelectorApi(params: any): Promise<any>
  export function getNamespaceLabelsApi(params: any): Promise<any>
}

declare module '@/api/manager/cluster' {
  export function getClusterNamespaceListApi(clusterUuid: string): Promise<string[]>
}
