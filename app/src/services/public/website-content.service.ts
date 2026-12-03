import api from "@/app/src/lib/api";
import type {
  SiteImage,
  SiteImagesResponse,
  Project,
  ProjectsResponse,
} from "@/app/src/types/website-content";

export async function getPublicHeroImages(): Promise<SiteImage[]> {
  const response = await api.get<SiteImagesResponse>("/website-content/hero");
  return response.images ?? [];
}

export async function getPublicAboutImages(): Promise<SiteImage[]> {
  const response = await api.get<SiteImagesResponse>("/website-content/about");
  return response.images ?? [];
}

export async function getPublicProjects(): Promise<Project[]> {
  const response = await api.get<ProjectsResponse>("/website-content/projects");
  return response.projects ?? [];
}
