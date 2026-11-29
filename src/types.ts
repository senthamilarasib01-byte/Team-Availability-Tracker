export interface TeamMember {
  id: number;
  name: string;
  role: string;
  email: string;
  department: string;
  avatar_url: string | null;
  is_available: boolean;
  updated_at: string;
}

export interface ActivityLog {
  id: number;
  member_id: number | null;
  member_name: string;
  action: 'availability_changed' | 'member_added' | 'member_removed';
  previous_status: boolean | null;
  new_status: boolean | null;
  details: string;
  created_at: string;
}

export interface TeamStats {
  total: number;
  available: number;
  unavailable: number;
  rate: number;
}

export type NavSection =
  | 'overview'
  | 'members'
  | 'analytics'
  | 'activity'
  | 'settings';

export type AvailabilityFilter = 'all' | 'available' | 'unavailable';

export type ViewMode = 'cards' | 'table';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
}

export interface WorkspaceSettings {
  defaultView: ViewMode;
  confirmBeforeDelete: boolean;
  compactRows: boolean;
  ambientMotion: boolean;
}
