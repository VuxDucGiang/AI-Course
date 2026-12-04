export type RequestStatus = 'open' | 'in_progress' | 'resolved';

export interface MaintenanceRequest {
  id: number;
  title: string;
  room: string;
  description: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface RequestFormValues {
  title: string;
  room: string;
  description: string;
  status?: RequestStatus;
}
