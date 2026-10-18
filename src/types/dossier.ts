export type DossierTabId = 'about' | 'skills' | 'projects' | 'certificates' | 'interests' | 'contact';

export interface DossierProfile {
  name: string;
  codeName: string;
  clearanceLevel: string;
  fileReference: string;
  roleId: string;
  roleEn: string;
  summaryId: string;
  summaryEn: string;
  bioId: string;
  bioEn: string;
  location: string;
  station: string;
  status: 'ACTIVE' | 'CLASSIFIED' | 'VERIFIED' | 'AVAILABLE';
  education: string;
  specialization: string;
  avatarUrl: string;
  contact: {
    email: string;
    whatsapp: string;
    linkedin: string;
    github: string;
    instagram: string;
    tiktok: string;
  };
  attributes: Array<{
    labelId: string;
    labelEn: string;
    valueId: string;
    valueEn: string;
    code: string;
  }>;
}

export interface DossierSkill {
  id: string;
  name: string;
  category: 'frontend' | 'backend' | 'database' | 'tools' | 'design';
  level: number; // 0 - 100
  proficiencyBadge: 'EXPERT' | 'PROFICIENT' | 'ADVANCED' | 'FAMILIAR';
  icon: string;
  evaluationId: string;
  evaluationEn: string;
}

export interface DossierProject {
  id: string;
  caseNumber: string;
  titleId: string;
  titleEn: string;
  classification: 'TOP SECRET' | 'CONFIDENTIAL' | 'DECLASSIFIED' | 'FIELD EVIDENCE';
  type: 'web' | 'mobile' | 'system' | 'design';
  shortDescriptionId: string;
  shortDescriptionEn: string;
  problemId: string;
  problemEn: string;
  solutionId: string;
  solutionEn: string;
  technologies: string[];
  imageUrl: string;
  demoUrl?: string;
  githubUrl?: string;
  impactMetrics?: string;
  date: string;
  statusBadge: 'RESOLVED' | 'DEPLOYED' | 'OPERATIONAL';
}

export interface DossierCertificate {
  id: string;
  documentNumber: string;
  titleId: string;
  titleEn: string;
  issuer: string;
  year: string;
  validUntil: string;
  imageUrl: string;
  credentialUrl?: string;
  clearanceStamp: 'VERIFIED' | 'APPROVED' | 'AUTHENTIC' | 'CLASSIFIED';
  fieldSummaryId: string;
  fieldSummaryEn: string;
}

export interface DossierInterest {
  id: string;
  titleId: string;
  titleEn: string;
  taglineId?: string;
  taglineEn?: string;
  badge: string;
  category: string;
  descriptionId?: string;
  descriptionEn?: string;
  contentId: string;
  contentEn: string;
  detailsId: string[];
  detailsEn: string[];
  fieldNotesId?: string[];
  fieldNotesEn?: string[];
  imageUrl: string;
  imageUrl2?: string;
  fieldDate?: string;
  tapeRotation?: number; // e.g. -4 to 5 degrees
}

export interface DossierFolderMeta {
  id: DossierTabId;
  label: string;
  labelId: string;
  category: string;
  categoryDesc: string;
  folderColor: string;
  folderDarkColor: string;
  textColor: string;
  badgeBg: string;
  indexNumber: string;
}

export interface DossierContactMessage {
  id?: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  urgency?: 'ROUTINE' | 'PRIORITY' | 'URGENT';
  createdAt: string;
}

export interface DossierDataStore {
  profile: DossierProfile;
  skills: DossierSkill[];
  projects: DossierProject[];
  certificates: DossierCertificate[];
  interests: DossierInterest[];
}
