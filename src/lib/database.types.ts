/**
 * Database TypeScript Types
 * Auto-generated type definitions for Supabase tables
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      contact_submissions: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          name: string
          email: string
          phone: string | null
          company: string | null
          message: string
          status: 'unread' | 'read' | 'resolved' | 'spam'
          priority: 'low' | 'normal' | 'high' | 'urgent'
          source: string | null
          user_agent: string | null
          ip_address: string | null
          referrer: string | null
          admin_notes: string | null
          assigned_to: string | null
          resolved_at: string | null
          resolved_by: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          name: string
          email: string
          phone?: string | null
          company?: string | null
          message: string
          status?: 'unread' | 'read' | 'resolved' | 'spam'
          priority?: 'low' | 'normal' | 'high' | 'urgent'
          source?: string | null
          user_agent?: string | null
          ip_address?: string | null
          referrer?: string | null
          admin_notes?: string | null
          assigned_to?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          name?: string
          email?: string
          phone?: string | null
          company?: string | null
          message?: string
          status?: 'unread' | 'read' | 'resolved' | 'spam'
          priority?: 'low' | 'normal' | 'high' | 'urgent'
          source?: string | null
          user_agent?: string | null
          ip_address?: string | null
          referrer?: string | null
          admin_notes?: string | null
          assigned_to?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
        }
      }
      analytics_sessions: {
        Row: {
          id: string
          session_id: string
          user_id: string
          started_at: string
          last_activity_at: string
          ended_at: string | null
          duration_seconds: number | null
          user_agent: string | null
          browser: string | null
          browser_version: string | null
          os: string | null
          os_version: string | null
          device_type: string | null
          device_vendor: string | null
          device_model: string | null
          screen_resolution: string | null
          viewport_size: string | null
          color_depth: number | null
          pixel_ratio: number | null
          country: string | null
          region: string | null
          city: string | null
          timezone: string | null
          referrer_url: string | null
          referrer_domain: string | null
          landing_page: string | null
          utm_source: string | null
          utm_medium: string | null
          utm_campaign: string | null
          utm_term: string | null
          utm_content: string | null
          total_pageviews: number
          total_events: number
          total_time_seconds: number
          bounce: boolean
          language: string | null
          platform: string | null
        }
        Insert: {
          id?: string
          session_id: string
          user_id: string
          started_at?: string
          last_activity_at?: string
          ended_at?: string | null
          duration_seconds?: number | null
          user_agent?: string | null
          browser?: string | null
          browser_version?: string | null
          os?: string | null
          os_version?: string | null
          device_type?: string | null
          device_vendor?: string | null
          device_model?: string | null
          screen_resolution?: string | null
          viewport_size?: string | null
          color_depth?: number | null
          pixel_ratio?: number | null
          country?: string | null
          region?: string | null
          city?: string | null
          timezone?: string | null
          referrer_url?: string | null
          referrer_domain?: string | null
          landing_page?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          utm_term?: string | null
          utm_content?: string | null
          total_pageviews?: number
          total_events?: number
          total_time_seconds?: number
          bounce?: boolean
          language?: string | null
          platform?: string | null
        }
        Update: {
          id?: string
          session_id?: string
          user_id?: string
          started_at?: string
          last_activity_at?: string
          ended_at?: string | null
          duration_seconds?: number | null
          user_agent?: string | null
          browser?: string | null
          browser_version?: string | null
          os?: string | null
          os_version?: string | null
          device_type?: string | null
          device_vendor?: string | null
          device_model?: string | null
          screen_resolution?: string | null
          viewport_size?: string | null
          color_depth?: number | null
          pixel_ratio?: number | null
          country?: string | null
          region?: string | null
          city?: string | null
          timezone?: string | null
          referrer_url?: string | null
          referrer_domain?: string | null
          landing_page?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          utm_term?: string | null
          utm_content?: string | null
          total_pageviews?: number
          total_events?: number
          total_time_seconds?: number
          bounce?: boolean
          language?: string | null
          platform?: string | null
        }
      }
      analytics_pageviews: {
        Row: {
          id: string
          created_at: string
          session_id: string
          user_id: string
          page_path: string
          page_title: string | null
          page_url: string | null
          page_hash: string | null
          page_query: string | null
          previous_path: string | null
          previous_title: string | null
          navigation_type: string | null
          time_on_page_seconds: number
          scroll_depth_percentage: number
          max_scroll_depth: number
          engaged: boolean
          exit_page: boolean
          bounce: boolean
          load_time_ms: number | null
          dom_load_time_ms: number | null
          first_paint_ms: number | null
        }
        Insert: {
          id?: string
          created_at?: string
          session_id: string
          user_id: string
          page_path: string
          page_title?: string | null
          page_url?: string | null
          page_hash?: string | null
          page_query?: string | null
          previous_path?: string | null
          previous_title?: string | null
          navigation_type?: string | null
          time_on_page_seconds?: number
          scroll_depth_percentage?: number
          max_scroll_depth?: number
          engaged?: boolean
          exit_page?: boolean
          bounce?: boolean
          load_time_ms?: number | null
          dom_load_time_ms?: number | null
          first_paint_ms?: number | null
        }
        Update: {
          id?: string
          created_at?: string
          session_id?: string
          user_id?: string
          page_path?: string
          page_title?: string | null
          page_url?: string | null
          page_hash?: string | null
          page_query?: string | null
          previous_path?: string | null
          previous_title?: string | null
          navigation_type?: string | null
          time_on_page_seconds?: number
          scroll_depth_percentage?: number
          max_scroll_depth?: number
          engaged?: boolean
          exit_page?: boolean
          bounce?: boolean
          load_time_ms?: number | null
          dom_load_time_ms?: number | null
          first_paint_ms?: number | null
        }
      }
      analytics_events: {
        Row: {
          id: string
          created_at: string
          session_id: string
          user_id: string
          page_path: string
          page_url: string | null
          event_name: string
          event_category: string | null
          event_action: string | null
          event_label: string | null
          event_value: number | null
          element_type: string | null
          element_id: string | null
          element_class: string | null
          element_text: string | null
          click_x: number | null
          click_y: number | null
          viewport_x: number | null
          viewport_y: number | null
          properties: Json
          event_duration_ms: number | null
        }
        Insert: {
          id?: string
          created_at?: string
          session_id: string
          user_id: string
          page_path: string
          page_url?: string | null
          event_name: string
          event_category?: string | null
          event_action?: string | null
          event_label?: string | null
          event_value?: number | null
          element_type?: string | null
          element_id?: string | null
          element_class?: string | null
          element_text?: string | null
          click_x?: number | null
          click_y?: number | null
          viewport_x?: number | null
          viewport_y?: number | null
          properties?: Json
          event_duration_ms?: number | null
        }
        Update: {
          id?: string
          created_at?: string
          session_id?: string
          user_id?: string
          page_path?: string
          page_url?: string | null
          event_name?: string
          event_category?: string | null
          event_action?: string | null
          event_label?: string | null
          event_value?: number | null
          element_type?: string | null
          element_id?: string | null
          element_class?: string | null
          element_text?: string | null
          click_x?: number | null
          click_y?: number | null
          viewport_x?: number | null
          viewport_y?: number | null
          properties?: Json
          event_duration_ms?: number | null
        }
      }
      analytics_user_journeys: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          session_id: string
          user_id: string
          path_sequence: string[]
          title_sequence: string[] | null
          timestamp_sequence: string[]
          duration_sequence: number[] | null
          total_steps: number
          journey_duration_seconds: number | null
          total_distance: number
          completed: boolean
          conversion_type: string | null
          conversion_value: number | null
          entry_page: string | null
          exit_page: string | null
          deepest_page: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          session_id: string
          user_id: string
          path_sequence: string[]
          title_sequence?: string[] | null
          timestamp_sequence: string[]
          duration_sequence?: number[] | null
          total_steps: number
          journey_duration_seconds?: number | null
          total_distance?: number
          completed?: boolean
          conversion_type?: string | null
          conversion_value?: number | null
          entry_page?: string | null
          exit_page?: string | null
          deepest_page?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          session_id?: string
          user_id?: string
          path_sequence?: string[]
          title_sequence?: string[] | null
          timestamp_sequence?: string[]
          duration_sequence?: number[] | null
          total_steps?: number
          journey_duration_seconds?: number | null
          total_distance?: number
          completed?: boolean
          conversion_type?: string | null
          conversion_value?: number | null
          entry_page?: string | null
          exit_page?: string | null
          deepest_page?: string | null
        }
      }
    }
    Functions: {
      get_session_summary: {
        Args: { p_session_id: string }
        Returns: Json
      }
      update_session_metrics: {
        Args: { p_session_id: string }
        Returns: void
      }
      mark_contact_read: {
        Args: { p_contact_id: string }
        Returns: void
      }
      get_analytics_overview: {
        Args: { p_days?: number }
        Returns: Json
      }
      refresh_analytics_dashboard: {
        Args: Record<string, never>
        Returns: void
      }
    }
  }
}
