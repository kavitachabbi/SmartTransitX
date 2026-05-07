export interface User {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: 'citizen' | 'authority';
  city?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PotholeReport {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  image_url: string;
  latitude: number;
  longitude: number;
  location_name?: string;
  severity: 'low' | 'medium' | 'high';
  status: 'pending' | 'verified' | 'resolved';
  ai_detected?: boolean;
  votes?: number;
  created_at?: string;
  updated_at?: string;
}

export interface TrafficReport {
  id: string;
  area_name: string;
  traffic_level: 'low' | 'medium' | 'high';
  image_url?: string;
  latitude: number;
  longitude: number;
  reported_by: string;
  ai_prediction?: string;
  status: 'active' | 'cleared';
  created_at?: string;
  updated_at?: string;
}

export interface ComplaintTracking {
  id: string;
  report_id?: string;
  updated_by: string;
  old_status: string;
  new_status: string;
  remarks?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  alert_type: string;
  area?: string;
  priority: 'low' | 'high';
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}
