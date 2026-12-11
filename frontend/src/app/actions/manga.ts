"use server"

import { revalidatePath } from "next/cache"
import { getUser } from "@/core/clients/supabase-server"
import {
  createMangaProject,
  getMangaProjects,
  getMangaProjectById,
  getProjectCharacters,
  addProjectCharacter,
  getProjectScript,
  generateMangaScript,
  type MangaStylePreset,
  type CharacterRole,
  type MangaProject,
  type MangaCharacter,
  type MangaScriptSpec,
} from "@/core/clients/manga"

export async function createMangaProjectAction(formData: {
  title: string
  genre: string
  logline?: string
  targetPages?: number
  stylePreset?: MangaStylePreset
}): Promise<{ success: boolean; project?: MangaProject; error?: string }> {
  try {
    const user = await getUser()
    const userId = user?.id || "usr-demo-01"

    if (!formData.title || !formData.genre) {
      return { success: false, error: "Title and genre are required" }
    }

    const project = await createMangaProject({
      userId,
      title: formData.title,
      genre: formData.genre,
      logline: formData.logline,
      targetPages: formData.targetPages,
      stylePreset: formData.stylePreset,
    })

    try {
      revalidatePath("/studio")
    } catch {
      // Revalidation warning
    }

    return { success: true, project }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to create manga project" }
  }
}

export async function getMangaProjectsAction(): Promise<MangaProject[]> {
  const user = await getUser()
  return await getMangaProjects(user?.id)
}

export async function getMangaProjectDetailsAction(projectId: string): Promise<{
  project: MangaProject | null
  characters: MangaCharacter[]
  script: MangaScriptSpec | null
}> {
  const [project, characters, script] = await Promise.all([
    getMangaProjectById(projectId),
    getProjectCharacters(projectId),
    getProjectScript(projectId),
  ])

  return { project, characters, script }
}

export async function addMangaCharacterAction(params: {
  projectId: string
  name: string
  role?: CharacterRole
  visualDescription: string
  referenceImageUrl?: string
}): Promise<{ success: boolean; character?: MangaCharacter; error?: string }> {
  try {
    if (!params.name || !params.visualDescription) {
      return { success: false, error: "Name and visual description are required" }
    }

    const character = await addProjectCharacter(params)

    try {
      revalidatePath("/studio")
    } catch {
      // Revalidation warning
    }

    return { success: true, character }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to add character" }
  }
}

export async function generateMangaScriptAction(params: {
  projectId: string
  prompt: string
  chapterNumber?: number
}): Promise<{ success: boolean; script?: MangaScriptSpec; error?: string }> {
  try {
    const project = await getMangaProjectById(params.projectId)
    if (!project) {
      return { success: false, error: "Project not found" }
    }

    const characters = await getProjectCharacters(params.projectId)

    const script = await generateMangaScript({
      projectId: params.projectId,
      title: project.title,
      genre: project.genre,
      stylePreset: project.style_preset,
      prompt: params.prompt,
      characters,
      chapterNumber: params.chapterNumber,
    })

    try {
      revalidatePath("/studio")
    } catch {
      // Revalidation warning
    }

    return { success: true, script }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to generate screenplay" }
  }
}
