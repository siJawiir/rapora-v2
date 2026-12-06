export interface ReadinessStep {
  key: string;
  label: string;
  done: boolean;
  href: string;
  detail: string;
}

export interface PeriodOption {
  id: string;
  label: string;
  active?: boolean;
}

export interface ActiveSchoolInfo {
  schoolId: string;
  schoolName: string;
  schoolLogoUrl?: string | null;
  schoolLevel: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  userAvatarUrl?: string | null;
  permissions: string[];
  roleKeys: string[];
  periods: PeriodOption[];
  activeTermId: string | null;
}
