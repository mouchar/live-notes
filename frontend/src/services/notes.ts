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

/**
 * Notes API methods.
 */
export const notesApi = {
  /**
   * List all notes for the current user.
   */
  list: () => api.get<NoteListItem[]>('/notes'),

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
