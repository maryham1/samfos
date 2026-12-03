export type SiteSection = "HERO" | "ABOUT";

export type ProjectIconName =
  | "Sun"
  | "Zap"
  | "Snowflake"
  | "Settings"
  | "Building2"
  | "BatteryCharging";

export interface SiteImage {
  id: string;
  section: SiteSection;
  imageUrl: string;
  imagePublicId: string;
  alt: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  projectId: string;
  title: string;
  description: string;
  imageUrl: string;
  imagePublicId: string;
  icon: ProjectIconName;
  displayOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteImagesResponse {
  success: boolean;
  count: number;
  images: SiteImage[];
  message?: string;
}

export interface SiteImageResponse {
  success: boolean;
  message: string;
  image: SiteImage;
}

export interface ProjectsResponse {
  success: boolean;
  count: number;
  projects: Project[];
  message?: string;
}

export interface ProjectResponse {
  success: boolean;
  message: string;
  project: Project;
}

export interface DeleteContentResponse {
  success: boolean;
  message: string;
}

export interface CreateSiteImageData {
  section: SiteSection;
  alt?: string;
  displayOrder?: number;
  image: File;
}

export interface UpdateSiteImageData {
  alt?: string;
  displayOrder?: number;
  isActive?: boolean;
  image?: File;
}

export interface ReorderSiteImagesData {
  items: {
    id: string;
    displayOrder: number;
  }[];
}

export interface CreateProjectData {
  title: string;
  description: string;
  icon: ProjectIconName;
  displayOrder?: number;
  image: File;
}

export interface UpdateProjectData {
  title?: string;
  description?: string;
  icon?: ProjectIconName;
  displayOrder?: number;
  image?: File;
}
