 import { useQuery } from '@tanstack/react-query';
 import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
 
 export interface ContentSection {
   id: string;
   section_key: string;
   title: string | null;
   subtitle: string | null;
   content_text: string | null;
   image_url: string | null;
   button_text: string | null;
   button_link: string | null;
   display_order: number;
   is_visible: boolean;
  metadata: Json | null;
   created_at: string;
   updated_at: string;
 }
 
 export interface Problem {
   icon: string;
   text: string;
 }
 
 export interface Solution {
   icon: string;
   title: string;
   description: string;
 }
 
 export interface Testimonial {
   name: string;
   review: string;
   rating: number;
   avatar: string;
 }
 
 export interface Stat {
   value: string;
   label: string;
 }
 
 export interface HeroMetadata {
   badge_text?: string;
   badge_icon?: string;
   trust_badges?: Array<{ icon: string; text: string }>;
   floating_tags?: Array<{ text: string; position: string }>;
   whatsapp_number?: string;
   youtube_url?: string;
 }
 
 export interface TrustMetadata {
   testimonials?: Testimonial[];
   stats?: Stat[];
 }
 
 export interface ProblemMetadata {
   problems?: Problem[];
 }
 
 export interface SolutionMetadata {
   solutions?: Solution[];
 }
 
 export const useContentSections = () => {
   return useQuery({
     queryKey: ['content-sections'],
     queryFn: async (): Promise<ContentSection[]> => {
       const { data, error } = await supabase
         .from('content_sections')
         .select('*')
         .eq('is_visible', true)
         .order('display_order', { ascending: true });
 
       if (error) throw error;
       return data || [];
     },
   });
 };
 
 export const useContentSection = (sectionKey: string) => {
   return useQuery({
     queryKey: ['content-section', sectionKey],
     queryFn: async (): Promise<ContentSection | null> => {
       const { data, error } = await supabase
         .from('content_sections')
         .select('*')
         .eq('section_key', sectionKey)
         .eq('is_visible', true)
         .maybeSingle();
 
       if (error) throw error;
       return data;
     },
   });
 };
 
 // Helper to safely parse metadata with type
export const getMetadata = <T>(section: ContentSection | null | undefined): T | null => {
   if (!section?.metadata) return null;
  if (typeof section.metadata === 'string') {
    try {
      return JSON.parse(section.metadata) as T;
    } catch {
      return null;
    }
  }
   return section.metadata as T;
 };