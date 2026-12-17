import { supabase } from './client'
import type { Profile } from '@/interfaces'
import { normalizeError } from '@/errors'

export async function getProfile(id: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles_view')
    .select('*')
    .eq('id', id)
    .single<Profile>()

  if (error) throw normalizeError(error)
  if (!data) {
    throw normalizeError({ code: 'PGRST116', status: 404 })
  }

  return data
}
