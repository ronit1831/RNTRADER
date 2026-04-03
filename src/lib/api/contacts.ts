/**
 * Contact Form API
 * Handles contact form submissions to Supabase
 */

import { supabase, isSupabaseConfigured } from '../supabase';
import type { Database } from '../database.types';

type ContactSubmission = Database['public']['Tables']['contact_submissions']['Insert'];
type ContactSubmissionRow = Database['public']['Tables']['contact_submissions']['Row'];

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  message: string;
}

export interface ContactSubmitResult {
  success: boolean;
  message: string;
  id?: string;
  error?: string;
}

/**
 * Submit contact form
 */
export async function submitContactForm(
  formData: ContactFormData
): Promise<ContactSubmitResult> {
  // Validate Supabase configuration
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      message: 'Analytics system is not configured',
      error: 'SUPABASE_NOT_CONFIGURED',
    };
  }

  // Validate required fields
  if (!formData.name || !formData.email || !formData.message) {
    return {
      success: false,
      message: 'Please fill in all required fields',
      error: 'VALIDATION_ERROR',
    };
  }

  // Validate email format
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$/;
  if (!emailRegex.test(formData.email)) {
    return {
      success: false,
      message: 'Please enter a valid email address',
      error: 'INVALID_EMAIL',
    };
  }

  try {
    // Prepare submission data
    const submission: ContactSubmission = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone?.trim() || null,
      company: formData.company?.trim() || null,
      message: formData.message.trim(),
      source: 'website',
      user_agent: navigator.userAgent,
      referrer: document.referrer || null,
      status: 'unread',
      priority: 'normal',
    };

    // Submit to Supabase
    const { data, error } = await supabase
      .from('contact_submissions')
      .insert(submission)
      .select('id')
      .single();

    if (error) {
      console.error('Contact submission error:', error);
      return {
        success: false,
        message: 'Failed to submit your inquiry. Please try again or contact us directly.',
        error: error.message,
      };
    }

    console.log('✅ Contact form submitted:', data.id);

    return {
      success: true,
      message: 'Thank you for your inquiry! We\'ll get back to you promptly.',
      id: data.id,
    };
  } catch (err) {
    console.error('Contact submission exception:', err);
    return {
      success: false,
      message: 'An unexpected error occurred. Please contact us directly at +91 9050512555.',
      error: String(err),
    };
  }
}

/**
 * Get all contact submissions (admin only)
 */
export async function getContactSubmissions(filters?: {
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{
  data: ContactSubmissionRow[] | null;
  error: string | null;
  count: number;
}> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: 'Supabase not configured', count: 0 };
  }

  try {
    let query = supabase
      .from('contact_submissions')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    // Apply filters
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.search) {
      query = query.or(
        `name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,message.ilike.%${filters.search}%`
      );
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    if (filters?.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
    }

    const { data, error, count } = await query;

    if (error) {
      console.error('Get submissions error:', error);
      return { data: null, error: error.message, count: 0 };
    }

    return { data, error: null, count: count || 0 };
  } catch (err) {
    console.error('Get submissions exception:', err);
    return { data: null, error: String(err), count: 0 };
  }
}

/**
 * Update contact submission status
 */
export async function updateContactStatus(
  id: string,
  status: 'unread' | 'read' | 'resolved' | 'spam',
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: 'Supabase not configured' };
  }

  try {
    const updateData: any = { status };
    
    if (notes) {
      updateData.admin_notes = notes;
    }
    
    if (status === 'resolved') {
      updateData.resolved_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('contact_submissions')
      .update(updateData)
      .eq('id', id);

    if (error) {
      console.error('Update status error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('Update status exception:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Delete contact submission
 */
export async function deleteContactSubmission(
  id: string
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: 'Supabase not configured' };
  }

  try {
    const { error } = await supabase
      .from('contact_submissions')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete submission error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('Delete submission exception:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Subscribe to real-time contact submissions
 */
export function subscribeToContactSubmissions(
  callback: (submission: ContactSubmissionRow) => void
) {
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, real-time disabled');
    return () => {};
  }

  const channel = supabase
    .channel('contact_submissions_channel')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'contact_submissions',
      },
      (payload) => {
        console.log('📧 New contact submission:', payload.new);
        callback(payload.new as ContactSubmissionRow);
      }
    )
    .subscribe();

  // Return unsubscribe function
  return () => {
    supabase.removeChannel(channel);
  };
}

export const contactAPI = {
  submitContactForm,
  getContactSubmissions,
  updateContactStatus,
  deleteContactSubmission,
  subscribeToContactSubmissions,
};

export default contactAPI;
