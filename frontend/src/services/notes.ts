/**
 * Notes API client.
 */

import { api } from './api'

export interface Note {
  id: number
  user_id: number
  title: string
  content: string
  created_at: string
  updated_at: string
}

export interface NoteListItem {
  id: number
  title: string
  updated_at: string
}

export interface CreateNoteData {
  title: string
  content?: string
}

export interface UpdateNoteData {
  title?: string
  content?: string
}

export interface ListNotesParams {
  search?: string
  sort?: 'updated_at' | 'created_at' | 'title'
  order?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

/**
 * Notes API methods.
 */
export const notesApi = {
  /**
   * List all notes for the current user.
   * @param params - Optional filtering and pagination parameters
   */
  list: async (params?: ListNotesParams): Promise<NoteListItem[]> => {
    const searchParams = new URLSearchParams()
    if (params?.search) searchParams.set('search', params.search)
    if (params?.sort) searchParams.set('sort', params.sort)
    if (params?.order) searchParams.set('order', params.order)
    if (params?.limit) searchParams.set('limit', String(params.limit))
    if (params?.offset) searchParams.set('offset', String(params.offset))

    const queryString = searchParams.toString()
    const url = queryString ? `/notes?${queryString}` : '/notes'
    const response = await api.get<{ items: NoteListItem[]; total: number }>(url)
    return response.items
  },

  /**
   * Get a single note by ID.
   */
  get: (id: number) => api.get<Note>(`/notes/${id}`),

  /**
   * Create a new note.
   */
  create: (data: CreateNoteData) => api.post<Note>('/notes', data),

  /**
   * Update an existing note.
   */
  update: (id: number, data: UpdateNoteData) => api.patch<Note>(`/notes/${id}`, data),

  /**
   * Delete a note.
   */
  delete: (id: number) => api.delete<void>(`/notes/${id}`),
}
