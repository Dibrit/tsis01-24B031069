import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Report {
  id: string;
  type: 'lost' | 'found';
  description: string;
  photo_url: string;
  contact: string;
  location: string | null;
  reporter_address: string | null;
  created_at: string;
}

export interface Shelter {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  lat: number;
  lng: number;
}

export async function uploadPhoto(file: File): Promise<string> {
  const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : 'jpg';
  const path = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const { error } = await supabase.storage.from('report-photos').upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from('report-photos').getPublicUrl(path);
  return data.publicUrl;
}

export async function createReport(
  input: Omit<Report, 'id' | 'created_at'>
): Promise<Report> {
  const { data, error } = await supabase
    .from('reports')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Report;
}

export async function fetchReports(search?: string, type?: 'lost' | 'found'): Promise<Report[]> {
  let query = supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (search && search.trim()) {
    query = query.ilike('description', `%${search.trim()}%`);
  }
  if (type) {
    query = query.eq('type', type);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Report[];
}

export async function fetchReportById(id: string): Promise<Report | null> {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return (data as Report) ?? null;
}

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export async function fetchNearestShelter(lat: number, lng: number): Promise<Shelter | null> {
  const { data, error } = await supabase.from('shelters').select('*');
  if (error) throw error;
  const shelters = (data ?? []) as Shelter[];
  if (shelters.length === 0) return null;
  return shelters
    .map((s) => ({ shelter: s, distance: haversineKm(lat, lng, s.lat, s.lng) }))
    .sort((a, b) => a.distance - b.distance)[0].shelter;
}
