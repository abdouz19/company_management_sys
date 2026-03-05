import api from '../../../services/api';
import type { DashboardData, MVPProgressData } from '../types/Dashboard';

export const DashboardService = {
  async getDashboard(): Promise<DashboardData> {
    const response = await api.get('/dashboard');
    return response.data.data as DashboardData;
  },

  async getMVPProgress(): Promise<MVPProgressData | null> {
    const response = await api.get('/dashboard/mvp-progress');
    return response.data.data as MVPProgressData | null;
  },
};
