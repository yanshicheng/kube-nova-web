import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { listDevopsProjectApi, type DevopsProject } from '@/api/devops/project'

const STORAGE_KEY = 'devops-selected-project'

export const useDevopsProjectStore = defineStore('devopsProject', () => {
  const projects = ref<DevopsProject[]>([])
  const selectedProject = ref<DevopsProject | null>(null)
  const loading = ref(false)
  const initialized = ref(false)
  let pendingFetch: Promise<DevopsProject[]> | null = null

  const selectedProjectId = computed(() => selectedProject.value?.id || '')

  const fetchProjects = async (force = false) => {
    if (!force && initialized.value && projects.value.length > 0) {
      return projects.value
    }
    if (pendingFetch) {
      return pendingFetch
    }
    loading.value = true
    pendingFetch = (async () => {
      const res = await listDevopsProjectApi({ page: 1, pageSize: 200, status: 1 })
      projects.value = res.items || []
      const savedId = sessionStorage.getItem(STORAGE_KEY)
      const savedProject = savedId ? projects.value.find((item) => item.id === savedId) : null
      const nextProject = savedProject || projects.value[0] || null
      if (selectedProject.value?.id !== nextProject?.id) {
        selectedProject.value = nextProject
      }
      if (selectedProject.value) {
        sessionStorage.setItem(STORAGE_KEY, selectedProject.value.id)
      } else {
        sessionStorage.removeItem(STORAGE_KEY)
      }
      initialized.value = true
      return projects.value
    })()
    try {
      return await pendingFetch
    } finally {
      pendingFetch = null
      loading.value = false
    }
  }

  const setSelectedProject = (projectId: string) => {
    selectedProject.value = projects.value.find((item) => item.id === projectId) || null
    if (selectedProject.value) {
      sessionStorage.setItem(STORAGE_KEY, selectedProject.value.id)
    } else {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }

  const clear = () => {
    projects.value = []
    selectedProject.value = null
    initialized.value = false
    sessionStorage.removeItem(STORAGE_KEY)
  }

  return {
    projects,
    selectedProject,
    selectedProjectId,
    loading,
    initialized,
    fetchProjects,
    setSelectedProject,
    clear
  }
})
