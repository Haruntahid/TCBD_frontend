import { useAuthStore } from '../store/authStore';

export const usePermissions = () => {
  const user = useAuthStore(state => state.user);
  
  const isAdmin = user?.role === 'Admin';
  const isSales = user?.role === 'Sales';
  const isViewer = user?.role === 'Viewer';

  return {
    isAdmin,
    isSales,
    isViewer,
    canDeleteProducts: isAdmin,
    canViewFinancials: isAdmin,
    canApproveUsers: isAdmin,
    canUpdateStock: isAdmin || isSales,
    canExport: isAdmin || isSales,
  };
};
