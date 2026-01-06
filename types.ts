
export type UserRole = 'admin' | 'operador';

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: UserRole;
}

export interface MasterStaff {
  id: string;
  firstName: string;
  lastName: string;
  roles: string[];
}

export interface MasterEquipment {
  id: string;
  name: string;
  currentLocation: string;
  lastUpdate: string;
}

export interface EquipmentCombo {
  id: string;
  name: string;
  items: { name: string; quantity: number }[];
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  room?: string; // Sala asignada
}

export interface Equipment {
  id: string;
  name: string;
  quantity: number;
  returnStatus: string; 
}

export interface EventFeedback {
  eventId: string;
  timestamp: string;
  technicalIssue: { status: boolean; detail: string };
  colleagueIssue: { status: boolean; detail: string };
  otherAreaIssue: { status: boolean; detail: string };
  extraComments: { status: boolean; detail: string };
}

export interface EventRecord {
  id: string;
  orderNumber: string;
  title: string;
  setupDate: string; 
  date: string; 
  endDate: string; 
  location: string;
  description: string;
  observations: string;
  dispatchDate: string;
  isDesarmado?: boolean;
  rooms: string[];
  staff: StaffMember[];
  equipment: Equipment[];
  status: 'planificación' | 'confirmado' | 'completado';
  color?: string; // Nuevo: Color asignado para visualización
}

export type ViewType = 'dashboard' | 'create' | 'detail' | 'settings';
