import api from "@/app/src/lib/api";

import type {
  SiteImagesResponse,
  SiteImageResponse,
  ProjectsResponse,
  ProjectResponse,
  DeleteContentResponse,
  CreateSiteImageData,
  UpdateSiteImageData,
  ReorderSiteImagesData,
  CreateProjectData,
  UpdateProjectData,
  SiteSection,
} from "@/app/src/types/website-content";

// ============================================================
// SITE IMAGES
// ============================================================

export async function getAdminSiteImages(
  section?: SiteSection,
): Promise<SiteImagesResponse> {
  const query = section ? `?section=${section}` : "";

  return api.get<SiteImagesResponse>(`/website-content/admin/images${query}`);
}

export async function getPublicHeroImages(): Promise<SiteImagesResponse> {
  return api.get<SiteImagesResponse>("/website-content/hero");
}

export async function getPublicAboutImages(): Promise<SiteImagesResponse> {
  return api.get<SiteImagesResponse>("/website-content/about");
}

export async function createSiteImage(
  data: CreateSiteImageData,
): Promise<SiteImageResponse> {
  const formData = new FormData();

  formData.append("section", data.section);
  formData.append("image", data.image);

  if (data.alt !== undefined) {
    formData.append("alt", data.alt);
  }

  if (data.displayOrder !== undefined) {
    formData.append("displayOrder", String(data.displayOrder));
  }

  return api.post<SiteImageResponse>("/website-content/admin/images", formData);
}

export async function updateSiteImage(
  imageId: string,
  data: UpdateSiteImageData,
): Promise<SiteImageResponse> {
  const formData = new FormData();

  if (data.alt !== undefined) {
    formData.append("alt", data.alt);
  }

  if (data.displayOrder !== undefined) {
    formData.append("displayOrder", String(data.displayOrder));
  }

  if (data.isActive !== undefined) {
    formData.append("isActive", String(data.isActive));
  }

  if (data.image) {
    formData.append("image", data.image);
  }

  return api.patch<SiteImageResponse>(
    `/website-content/admin/images/${imageId}`,
    formData,
  );
}

export async function deleteSiteImage(
  imageId: string,
): Promise<DeleteContentResponse> {
  return api.delete<DeleteContentResponse>(
    `/website-content/admin/images/${imageId}`,
  );
}

export async function reorderSiteImages(
  data: ReorderSiteImagesData,
): Promise<DeleteContentResponse> {
  return api.patch<DeleteContentResponse>(
    "/website-content/admin/images/reorder",
    data,
  );
}

// ============================================================
// PROJECTS
// ============================================================

export async function getAdminProjects(): Promise<ProjectsResponse> {
  return api.get<ProjectsResponse>("/website-content/admin/projects");
}

export async function getPublicProjects(): Promise<ProjectsResponse> {
  return api.get<ProjectsResponse>("/website-content/projects");
}

export async function createProject(
  data: CreateProjectData,
): Promise<ProjectResponse> {
  const formData = new FormData();

  formData.append("title", data.title);
  formData.append("description", data.description);
  formData.append("icon", data.icon);
  formData.append("image", data.image);

  if (data.displayOrder !== undefined) {
    formData.append("displayOrder", String(data.displayOrder));
  }

  return api.post<ProjectResponse>("/website-content/admin/projects", formData);
}

export async function updateProject(
  projectId: string,
  data: UpdateProjectData,
): Promise<ProjectResponse> {
  const formData = new FormData();

  if (data.title !== undefined) {
    formData.append("title", data.title);
  }

  if (data.description !== undefined) {
    formData.append("description", data.description);
  }

  if (data.icon !== undefined) {
    formData.append("icon", data.icon);
  }

  if (data.displayOrder !== undefined) {
    formData.append("displayOrder", String(data.displayOrder));
  }

  if (data.image) {
    formData.append("image", data.image);
  }

  return api.patch<ProjectResponse>(
    `/website-content/admin/projects/${projectId}`,
    formData,
  );
}

export async function updateProjectPublishStatus(
  projectId: string,
  published: boolean,
): Promise<ProjectResponse> {
  return api.patch<ProjectResponse>(
    `/website-content/admin/projects/${projectId}/publish`,
    { published },
  );
}

export async function deleteProject(
  projectId: string,
): Promise<DeleteContentResponse> {
  return api.delete<DeleteContentResponse>(
    `/website-content/admin/projects/${projectId}`,
  );
}
