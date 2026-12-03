"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  Filter,
  Images,
  ImageIcon,
  FolderKanban,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Loader2,
  Upload,
  Sun,
  Zap,
  Snowflake,
  Settings,
  Building2,
  BatteryCharging,
  type LucideIcon,
} from "lucide-react";

import { ApiError } from "@/app/src/lib/api";

import {
  getAdminSiteImages,
  createSiteImage,
  updateSiteImage,
  deleteSiteImage,
  reorderSiteImages,
  getAdminProjects,
  createProject,
  updateProject,
  updateProjectPublishStatus,
  deleteProject,
} from "@/app/src/services/admin/website-content.service";

import type {
  SiteImage,
  SiteSection,
  Project,
  ProjectIconName,
} from "@/app/src/types/website-content";

import DataTable, { type TableColumn } from "@/app/_components/ui/DataTable";

import Button from "@/app/_components/ui/Button";

import {
  SelectInput,
  TextInput,
  FormField,
  TextAreaInput,
} from "@/app/_components/ui/FormFields";

// ============================================================
// TYPES
// ============================================================

type ContentTab = "HERO" | "ABOUT" | "PROJECTS";
type ModalType = "image" | "project" | null;

interface ContentForm {
  title: string;
  description: string;
  alt: string;
  displayOrder: string;
  icon: ProjectIconName;
}

const initialForm: ContentForm = {
  title: "",
  description: "",
  alt: "",
  displayOrder: "0",
  icon: "Sun",
};

// ============================================================
// PROJECT ICONS
// ============================================================

const projectIconOptions: {
  label: string;
  value: ProjectIconName;
  Icon: LucideIcon;
}[] = [
  { label: "Sun", value: "Sun", Icon: Sun },
  { label: "Zap", value: "Zap", Icon: Zap },
  { label: "Snowflake", value: "Snowflake", Icon: Snowflake },
  { label: "Settings", value: "Settings", Icon: Settings },
  { label: "Building", value: "Building2", Icon: Building2 },
  {
    label: "Battery Charging",
    value: "BatteryCharging",
    Icon: BatteryCharging,
  },
];

const projectIconMap: Record<ProjectIconName, LucideIcon> = {
  Sun,
  Zap,
  Snowflake,
  Settings,
  Building2,
  BatteryCharging,
};

const projectIconDescriptions: Record<ProjectIconName, string> = {
  Sun: "Suitable for solar energy and renewable power projects.",
  Zap: "Suitable for electrical installations and power systems.",
  Snowflake: "Suitable for air conditioning and HVAC projects.",
  Settings: "Suitable for mechanical installations and machinery.",
  Building2:
    "Suitable for industrial facilities and power distribution projects.",
  BatteryCharging:
    "Suitable for inverter installations and battery backup systems.",
};

// ============================================================
// HELPERS
// ============================================================

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ProjectIconDisplay({
  icon,
  size = 20,
}: {
  icon?: ProjectIconName;
  size?: number;
}) {
  const Icon = icon ? (projectIconMap[icon] ?? Sun) : Sun;

  return <Icon size={size} strokeWidth={1.8} />;
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function WebsiteContentPage() {
  const [activeTab, setActiveTab] = useState<ContentTab>("HERO");

  const [images, setImages] = useState<SiteImage[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Form modal
  const [modal, setModal] = useState<ModalType>(null);
  const [editingImage, setEditingImage] = useState<SiteImage | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [form, setForm] = useState<ContentForm>(initialForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [formError, setFormError] = useState("");

  // Delete confirmation
  const [deletingImage, setDeletingImage] = useState<SiteImage | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Row action loading
  const [actionId, setActionId] = useState<string | null>(null);

  // ============================================================
  // FEEDBACK
  // ============================================================

  function showSuccess(message: string) {
    setSuccessMessage(message);
    setPageError("");
  }

  function showError(message: string) {
    setPageError(message);
    setSuccessMessage("");
  }

  // ============================================================
  // LOAD CONTENT
  // ============================================================

  const loadContent = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const [imageResponse, projectResponse] = await Promise.all([
        getAdminSiteImages(),
        getAdminProjects(),
      ]);

      setImages(imageResponse.images ?? []);
      setProjects(projectResponse.projects ?? []);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  // ============================================================
  // FILTERED DATA
  // ============================================================

  const currentImages = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return images
      .filter((image) => {
        const matchesSection = image.section === activeTab;

        const matchesSearch =
          !searchValue ||
          (image.alt || "").toLowerCase().includes(searchValue) ||
          image.id.toLowerCase().includes(searchValue);

        const matchesStatus =
          statusFilter === "ALL" ||
          (statusFilter === "ACTIVE" && image.isActive) ||
          (statusFilter === "INACTIVE" && !image.isActive);

        return matchesSection && matchesSearch && matchesStatus;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [images, activeTab, search, statusFilter]);

  const filteredProjects = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return projects
      .filter((project) => {
        const matchesSearch =
          !searchValue ||
          project.title.toLowerCase().includes(searchValue) ||
          project.description.toLowerCase().includes(searchValue) ||
          project.projectId.toLowerCase().includes(searchValue);

        const matchesStatus =
          statusFilter === "ALL" ||
          (statusFilter === "PUBLISHED" && project.published) ||
          (statusFilter === "UNPUBLISHED" && !project.published);

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [projects, search, statusFilter]);

  // ============================================================
  // STATISTICS
  // ============================================================

  const stats = useMemo(
    () => ({
      heroImages: images.filter((image) => image.section === "HERO").length,
      aboutImages: images.filter((image) => image.section === "ABOUT").length,
      activeImages: images.filter((image) => image.isActive).length,
      totalProjects: projects.length,
      publishedProjects: projects.filter((project) => project.published).length,
      drafts: projects.filter((project) => !project.published).length,
    }),
    [images, projects],
  );

  // About section supports a maximum of three images.
  // Count all About images, including inactive images.
  const aboutImageLimitReached = stats.aboutImages >= 3;

  // ============================================================
  // OPEN / CLOSE MODAL
  // ============================================================

  function openCreateImageModal() {
    if (activeTab === "ABOUT" && aboutImageLimitReached) {
      showError("You can only upload a maximum of 3 About images.");
      return;
    }

    setEditingImage(null);
    setEditingProject(null);
    setForm({
      ...initialForm,
      displayOrder: String(
        images.filter((image) => image.section === activeTab).length,
      ),
    });
    setImageFile(null);
    setImagePreview("");
    setFormError("");
    setModal("image");
  }

  function openEditImageModal(image: SiteImage) {
    setEditingImage(image);
    setEditingProject(null);
    setForm({
      ...initialForm,
      alt: image.alt || "",
      displayOrder: String(image.displayOrder),
    });
    setImageFile(null);
    setImagePreview(image.imageUrl);
    setFormError("");
    setModal("image");
  }

  function openCreateProjectModal() {
    setEditingImage(null);
    setEditingProject(null);
    setForm({
      ...initialForm,
      displayOrder: String(projects.length),
      icon: "Sun",
    });
    setImageFile(null);
    setImagePreview("");
    setFormError("");
    setModal("project");
  }

  function openEditProjectModal(project: Project) {
    setEditingImage(null);
    setEditingProject(project);
    setForm({
      ...initialForm,
      title: project.title,
      description: project.description,
      displayOrder: String(project.displayOrder),
      icon: project.icon ?? "Sun",
    });
    setImageFile(null);
    setImagePreview(project.imageUrl);
    setFormError("");
    setModal("project");
  }

  function closeModal() {
    if (saving) return;

    setModal(null);
    setEditingImage(null);
    setEditingProject(null);
    setForm(initialForm);
    setImageFile(null);
    setImagePreview("");
    setFormError("");
  }

  // ============================================================
  // IMAGE FILE HANDLING
  // ============================================================

  function handleImageChange(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFormError("Only JPEG, PNG and WEBP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image size must not exceed 5MB.");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setFormError("");
  }

  // ============================================================
  // FORM SUBMISSION
  // ============================================================

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const order = Number(form.displayOrder);

    if (!Number.isInteger(order) || order < 0) {
      setFormError("Display order must be a whole number of zero or greater.");
      return;
    }

    if (modal === "image") {
      // Enforce the About image limit even if an upload modal was already open.
      if (
        !editingImage &&
        activeTab === "ABOUT" &&
        images.filter((image) => image.section === "ABOUT").length >= 3
      ) {
        setFormError("You can only upload a maximum of 3 About images.");
        return;
      }

      if (!editingImage && !imageFile) {
        setFormError("Please select an image.");
        return;
      }

      setSaving(true);

      try {
        if (editingImage) {
          await updateSiteImage(editingImage.id, {
            alt: form.alt.trim(),
            displayOrder: order,
            ...(imageFile ? { image: imageFile } : {}),
          });

          showSuccess("Website image updated successfully.");
        } else {
          await createSiteImage({
            section: activeTab as SiteSection,
            alt: form.alt.trim(),
            displayOrder: order,
            image: imageFile!,
          });

          showSuccess("Website image uploaded successfully.");
        }

        closeModal();
        await loadContent();
      } catch (error) {
        setFormError(getErrorMessage(error));
      } finally {
        setSaving(false);
      }

      return;
    }

    if (modal === "project") {
      if (!form.title.trim() || form.title.trim().length < 2) {
        setFormError("Project title must contain at least 2 characters.");
        return;
      }

      if (!form.description.trim() || form.description.trim().length < 5) {
        setFormError("Project description must contain at least 5 characters.");
        return;
      }

      if (!form.icon) {
        setFormError("Please select a project icon.");
        return;
      }

      if (!editingProject && !imageFile) {
        setFormError("Please upload a project image.");
        return;
      }

      setSaving(true);

      try {
        if (editingProject) {
          await updateProject(editingProject.projectId, {
            title: form.title.trim(),
            description: form.description.trim(),
            displayOrder: order,
            icon: form.icon,
            ...(imageFile ? { image: imageFile } : {}),
          });

          showSuccess("Project updated successfully.");
        } else {
          await createProject({
            title: form.title.trim(),
            description: form.description.trim(),
            displayOrder: order,
            icon: form.icon,
            image: imageFile!,
          });

          showSuccess("Project created successfully. Publish it when ready.");
        }

        closeModal();
        await loadContent();
      } catch (error) {
        setFormError(getErrorMessage(error));
      } finally {
        setSaving(false);
      }
    }
  }

  // ============================================================
  // IMAGE STATUS
  // ============================================================

  async function handleImageStatus(image: SiteImage) {
    setActionId(image.id);
    setPageError("");

    try {
      await updateSiteImage(image.id, {
        isActive: !image.isActive,
      });

      showSuccess(
        image.isActive
          ? "Image deactivated successfully."
          : "Image activated successfully.",
      );

      await loadContent();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setActionId(null);
    }
  }

  // ============================================================
  // PROJECT STATUS
  // ============================================================

  async function handleProjectStatus(project: Project) {
    setActionId(project.projectId);
    setPageError("");

    try {
      await updateProjectPublishStatus(project.projectId, !project.published);

      showSuccess(
        project.published
          ? "Project unpublished successfully."
          : "Project published successfully.",
      );

      await loadContent();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setActionId(null);
    }
  }

  // ============================================================
  // DELETE IMAGE
  // ============================================================

  async function handleDeleteImage() {
    if (!deletingImage) return;

    setDeleting(true);
    setPageError("");

    try {
      await deleteSiteImage(deletingImage.id);

      setDeletingImage(null);
      showSuccess("Website image deleted successfully.");

      await loadContent();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  // ============================================================
  // DELETE PROJECT
  // ============================================================

  async function handleDeleteProject() {
    if (!deletingProject) return;

    setDeleting(true);
    setPageError("");

    try {
      await deleteProject(deletingProject.projectId);

      setDeletingProject(null);
      showSuccess("Project deleted successfully.");

      await loadContent();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  // ============================================================
  // REORDER IMAGES
  // ============================================================

  async function moveImage(image: SiteImage, direction: -1 | 1) {
    const list = [...currentImages];
    const index = list.findIndex((item) => item.id === image.id);
    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= list.length) return;

    [list[index], list[nextIndex]] = [list[nextIndex], list[index]];

    setActionId(image.id);

    try {
      await reorderSiteImages({
        items: list.map((item, position) => ({
          id: item.id,
          displayOrder: position,
        })),
      });

      showSuccess("Image order updated.");
      await loadContent();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setActionId(null);
    }
  }

  // ============================================================
  // REORDER PROJECTS
  // ============================================================

  async function moveProject(project: Project, direction: -1 | 1) {
    const list = [...projects].sort((a, b) => a.displayOrder - b.displayOrder);

    const index = list.findIndex(
      (item) => item.projectId === project.projectId,
    );

    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= list.length) return;

    [list[index], list[nextIndex]] = [list[nextIndex], list[index]];

    setActionId(project.projectId);

    try {
      await Promise.all(
        list.map((item, position) =>
          updateProject(item.projectId, {
            displayOrder: position,
          }),
        ),
      );

      showSuccess("Project order updated.");
      await loadContent();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setActionId(null);
    }
  }

  // ============================================================
  // IMAGE TABLE COLUMNS
  // ============================================================

  const imageColumns: TableColumn<SiteImage>[] = [
    {
      header: "Image",
      className: "min-w-64",
      render: (image) => (
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
            <Image
              src={image.imageUrl}
              alt={image.alt || "Website image"}
              fill
              unoptimized
              sizes="80px"
              className="object-cover"
            />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#151F30]">
              {image.alt || "Untitled image"}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Added {formatDate(image.createdAt)}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Section",
      render: (image) => (
        <span className="text-sm text-gray-600">
          {image.section === "HERO" ? "Homepage Hero" : "About"}
        </span>
      ),
    },
    {
      header: "Position",
      render: (image) => (
        <span className="text-sm text-gray-600">{image.displayOrder + 1}</span>
      ),
    },
    {
      header: "Status",
      render: (image) => (
        <StatusBadge
          label={image.isActive ? "Active" : "Inactive"}
          type={image.isActive ? "success" : "warning"}
        />
      ),
    },
    {
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      render: (image) => {
        const busy = actionId === image.id;

        return (
          <div className="flex items-center justify-end gap-1">
            <ActionButton
              title="Move up"
              disabled={busy || image.displayOrder === 0}
              onClick={() => void moveImage(image, -1)}
            >
              <ArrowUp size={16} />
            </ActionButton>

            <ActionButton
              title="Move down"
              disabled={busy}
              onClick={() => void moveImage(image, 1)}
            >
              <ArrowDown size={16} />
            </ActionButton>

            <ActionButton
              title="Edit image"
              onClick={() => openEditImageModal(image)}
            >
              <Pencil size={16} />
            </ActionButton>

            <ActionButton
              title={image.isActive ? "Deactivate image" : "Activate image"}
              disabled={busy}
              onClick={() => void handleImageStatus(image)}
            >
              {busy ? (
                <Loader2 size={16} className="animate-spin" />
              ) : image.isActive ? (
                <EyeOff size={16} />
              ) : (
                <Eye size={16} />
              )}
            </ActionButton>

            <ActionButton
              title="Delete image"
              danger
              onClick={() => setDeletingImage(image)}
            >
              <Trash2 size={16} />
            </ActionButton>
          </div>
        );
      },
    },
  ];

  // ============================================================
  // PROJECT TABLE COLUMNS
  // ============================================================

  const projectColumns: TableColumn<Project>[] = [
    {
      header: "Project",
      className: "min-w-72",
      render: (project) => (
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
            <Image
              src={project.imageUrl}
              alt={project.title}
              fill
              unoptimized
              sizes="80px"
              className="object-cover"
            />
          </div>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#082B78] text-white">
            <ProjectIconDisplay icon={project.icon} size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#151F30]">
              {project.title}
            </p>
            <p className="mt-1 line-clamp-2 max-w-xs text-xs text-gray-400">
              {project.description}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Date Added",
      render: (project) => (
        <span className="whitespace-nowrap text-sm text-gray-600">
          {formatDate(project.createdAt)}
        </span>
      ),
    },
    {
      header: "Position",
      render: (project) => (
        <span className="text-sm text-gray-600">
          {project.displayOrder + 1}
        </span>
      ),
    },
    {
      header: "Visibility",
      render: (project) => (
        <StatusBadge
          label={project.published ? "Published" : "Unpublished"}
          type={project.published ? "success" : "warning"}
        />
      ),
    },
    {
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      render: (project) => {
        const busy = actionId === project.projectId;

        return (
          <div className="flex items-center justify-end gap-1">
            <ActionButton
              title="Move up"
              disabled={busy || project.displayOrder === 0}
              onClick={() => void moveProject(project, -1)}
            >
              <ArrowUp size={16} />
            </ActionButton>

            <ActionButton
              title="Move down"
              disabled={busy}
              onClick={() => void moveProject(project, 1)}
            >
              <ArrowDown size={16} />
            </ActionButton>

            <ActionButton
              title="Edit project"
              onClick={() => openEditProjectModal(project)}
            >
              <Pencil size={16} />
            </ActionButton>

            <ActionButton
              title={
                project.published ? "Unpublish project" : "Publish project"
              }
              disabled={busy}
              onClick={() => void handleProjectStatus(project)}
            >
              {busy ? (
                <Loader2 size={16} className="animate-spin" />
              ) : project.published ? (
                <EyeOff size={16} />
              ) : (
                <Eye size={16} />
              )}
            </ActionButton>

            <ActionButton
              title="Delete project"
              danger
              onClick={() => setDeletingProject(project)}
            >
              <Trash2 size={16} />
            </ActionButton>
          </div>
        );
      },
    },
  ];

  // ============================================================
  // PAGE UI
  // ============================================================

  return (
    <div className="min-h-screen bg-[#F5F7FC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#151F30]">
              Website Content
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your website images and projects.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => void loadContent()}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </Button>

            {!(activeTab === "ABOUT" && aboutImageLimitReached) && (
              <Button
                onClick={
                  activeTab === "PROJECTS"
                    ? openCreateProjectModal
                    : openCreateImageModal
                }
              >
                <Plus size={18} />
                {activeTab === "PROJECTS" ? "Add Project" : "Upload Image"}
              </Button>
            )}
          </div>
        </div>

        {/* FEEDBACK */}
        {pageError && (
          <FeedbackMessage
            message={pageError}
            type="error"
            onClose={() => setPageError("")}
          />
        )}

        {successMessage && (
          <FeedbackMessage
            message={successMessage}
            type="success"
            onClose={() => setSuccessMessage("")}
          />
        )}

        {/* STATISTICS */}
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard
            title="Hero Images"
            value={stats.heroImages}
            icon={<Images size={21} />}
          />

          <StatCard
            title="About Images"
            value={stats.aboutImages}
            icon={<ImageIcon size={21} />}
          />

          <StatCard
            title="Published Projects"
            value={stats.publishedProjects}
            icon={<Eye size={21} />}
          />

          <StatCard
            title="Project Drafts"
            value={stats.drafts}
            icon={<FolderKanban size={21} />}
          />
        </div>

        {/* TABS */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <TabButton
            active={activeTab === "HERO"}
            title="Hero Images"
            description="Homepage background slideshow"
            count={stats.heroImages}
            icon={<Images size={20} />}
            onClick={() => {
              setActiveTab("HERO");
              setSearch("");
              setStatusFilter("ALL");
            }}
          />

          <TabButton
            active={activeTab === "ABOUT"}
            title="About Images"
            description="Homepage and About page"
            count={stats.aboutImages}
            icon={<ImageIcon size={20} />}
            onClick={() => {
              setActiveTab("ABOUT");
              setSearch("");
              setStatusFilter("ALL");
            }}
          />

          <TabButton
            active={activeTab === "PROJECTS"}
            title="Projects"
            description="Engineering project portfolio"
            count={stats.totalProjects}
            icon={<FolderKanban size={20} />}
            onClick={() => {
              setActiveTab("PROJECTS");
              setSearch("");
              setStatusFilter("ALL");
            }}
          />
        </div>

        {/* TABLE CONTAINER */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {/* TABLE HEADER */}
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-semibold text-[#151F30]">
                {activeTab === "HERO"
                  ? "Homepage Hero Images"
                  : activeTab === "ABOUT"
                    ? "About Images"
                    : "Projects Catalogue"}
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                {activeTab === "PROJECTS"
                  ? `${filteredProjects.length} project(s) found`
                  : `${currentImages.length} image(s) found`}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <TextInput
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={
                    activeTab === "PROJECTS"
                      ? "Search projects..."
                      : "Search images..."
                  }
                  className="pl-10 sm:w-60"
                />
              </div>

              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <SelectInput
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="appearance-none pl-9 pr-8 sm:w-44"
                >
                  <option value="ALL">All Statuses</option>

                  {activeTab === "PROJECTS" ? (
                    <>
                      <option value="PUBLISHED">Published</option>
                      <option value="UNPUBLISHED">Unpublished</option>
                    </>
                  ) : (
                    <>
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </>
                  )}
                </SelectInput>
              </div>
            </div>
          </div>

          {/* DESKTOP TABLE */}
          <div className="hidden lg:block">
            {activeTab === "PROJECTS" ? (
              <DataTable
                columns={projectColumns}
                data={filteredProjects}
                getRowKey={(project) => project.projectId}
                loading={loading}
                emptyMessage={
                  projects.length === 0
                    ? "You have not added any projects yet."
                    : "No projects match your search or filters."
                }
              />
            ) : (
              <DataTable
                columns={imageColumns}
                data={currentImages}
                getRowKey={(image) => image.id}
                loading={loading}
                emptyMessage={
                  images.filter((image) => image.section === activeTab)
                    .length === 0
                    ? "You have not uploaded any images for this section."
                    : "No images match your search or filters."
                }
              />
            )}
          </div>

          {/* MOBILE CONTENT */}
          <div className="divide-y divide-gray-100 lg:hidden">
            {loading ? (
              <div className="flex min-h-64 items-center justify-center">
                <Loader2 size={30} className="animate-spin text-[#082B78]" />
              </div>
            ) : activeTab === "PROJECTS" ? (
              filteredProjects.length === 0 ? (
                <EmptyState
                  message="No projects found."
                  onAdd={openCreateProjectModal}
                />
              ) : (
                filteredProjects.map((project) => (
                  <div key={project.projectId} className="space-y-3 p-4">
                    <div className="flex gap-3">
                      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                        <Image
                          src={project.imageUrl}
                          alt={project.title}
                          fill
                          unoptimized
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#082B78] text-white">
                            <ProjectIconDisplay icon={project.icon} size={15} />
                          </span>

                          <h3 className="text-sm font-semibold text-[#151F30]">
                            {project.title}
                          </h3>
                        </div>

                        <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                          {project.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        label={project.published ? "Published" : "Unpublished"}
                        type={project.published ? "success" : "warning"}
                      />

                      <span className="text-xs text-gray-400">
                        Position {project.displayOrder + 1}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditProjectModal(project)}
                      >
                        <Pencil size={14} />
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void handleProjectStatus(project)}
                      >
                        {project.published ? (
                          <EyeOff size={14} />
                        ) : (
                          <Eye size={14} />
                        )}
                        {project.published ? "Unpublish" : "Publish"}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDeletingProject(project)}
                      >
                        <Trash2 size={14} />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))
              )
            ) : currentImages.length === 0 ? (
              <EmptyState
                message="No images found."
                onAdd={openCreateImageModal}
              />
            ) : (
              currentImages.map((image) => (
                <div key={image.id} className="space-y-3 p-4">
                  <div className="flex gap-3">
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      <Image
                        src={image.imageUrl}
                        alt={image.alt || "Website image"}
                        fill
                        unoptimized
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-[#151F30]">
                        {image.alt || "Untitled image"}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        Position {image.displayOrder + 1}
                      </p>
                      <div className="mt-2">
                        <StatusBadge
                          label={image.isActive ? "Active" : "Inactive"}
                          type={image.isActive ? "success" : "warning"}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditImageModal(image)}
                    >
                      <Pencil size={14} />
                      Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void handleImageStatus(image)}
                    >
                      {image.isActive ? (
                        <EyeOff size={14} />
                      ) : (
                        <Eye size={14} />
                      )}
                      {image.isActive ? "Deactivate" : "Activate"}
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDeletingImage(image)}
                    >
                      <Trash2 size={14} />
                      Delete
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {modal && (
        <ContentModal
          title={
            modal === "image"
              ? editingImage
                ? "Edit Website Image"
                : "Upload Website Image"
              : editingProject
                ? "Edit Project"
                : "Add Project"
          }
          onClose={closeModal}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* IMAGE UPLOAD */}
            <FormField label={modal === "image" ? "Image" : "Project Image"}>
              <label className="flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 transition hover:border-[#3459E6]">
                {imagePreview ? (
                  <div className="relative aspect-video w-full">
                    <Image
                      src={imagePreview}
                      alt="Preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    <span className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-3 py-1.5 text-xs text-white">
                      Change image
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center px-6 py-10 text-center">
                    <Upload size={28} className="mb-3 text-gray-400" />
                    <p className="text-sm font-semibold text-gray-700">
                      Click to upload an image
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      JPEG, PNG or WEBP. Maximum 5MB.
                    </p>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) =>
                    handleImageChange(event.target.files?.[0])
                  }
                />
              </label>
            </FormField>

            {/* IMAGE ALT TEXT */}
            {modal === "image" && (
              <FormField label="Image description (alt text)">
                <TextInput
                  value={form.alt}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      alt: event.target.value,
                    }))
                  }
                  placeholder="e.g. Industrial engineering installation"
                />
              </FormField>
            )}

            {/* PROJECT FIELDS */}
            {modal === "project" && (
              <>
                <FormField label="Project title">
                  <TextInput
                    value={form.title}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        title: event.target.value,
                      }))
                    }
                    placeholder="e.g. Solar Power Installation"
                  />
                </FormField>

                <FormField label="Project description">
                  <TextAreaInput
                    value={form.description}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        description: event.target.value,
                      }))
                    }
                    rows={5}
                    placeholder="Describe the engineering project..."
                  />
                </FormField>

                {/* PROJECT ICON SELECTOR */}
                <FormField label="Project icon">
                  <div className="space-y-3">
                    <SelectInput
                      value={form.icon}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          icon: event.target.value as ProjectIconName,
                        }))
                      }
                    >
                      {projectIconOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </SelectInput>

                    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#082B78] text-white">
                        <ProjectIconDisplay icon={form.icon} size={23} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-[#151F30]">
                          {
                            projectIconOptions.find(
                              (option) => option.value === form.icon,
                            )?.label
                          }
                        </p>
                        <p className="text-xs text-gray-500">
                          {projectIconDescriptions[form.icon]}
                        </p>
                      </div>
                    </div>
                  </div>
                </FormField>
              </>
            )}

            {/* DISPLAY ORDER */}
            <FormField label="Display order">
              <TextInput
                type="number"
                min="0"
                value={form.displayOrder}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    displayOrder: event.target.value,
                  }))
                }
              />
              <p className="mt-1 text-xs text-gray-500">
                Lower numbers appear first on the website.
              </p>
            </FormField>

            {modal === "project" && !editingProject && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                New projects are created as drafts. You can publish them after
                creation.
              </div>
            )}

            {formError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {formError}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={closeModal}
                disabled={saving}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Plus size={16} />
                )}
                {editingImage || editingProject
                  ? "Save Change"
                  : modal === "image"
                    ? "Upload Image"
                    : "Create Project"}
              </Button>
            </div>
          </form>
        </ContentModal>
      )}

      {/* DELETE IMAGE CONFIRMATION */}
      {deletingImage && (
        <ConfirmModal
          title="Delete Website Image"
          description="Are you sure you want to delete this image? This action cannot be undone."
          loading={deleting}
          onCancel={() => setDeletingImage(null)}
          onConfirm={() => void handleDeleteImage()}
        />
      )}

      {/* DELETE PROJECT CONFIRMATION */}
      {deletingProject && (
        <ConfirmModal
          title="Delete Project"
          description={`Are you sure you want to delete "${deletingProject.title}"? This action cannot be undone.`}
          loading={deleting}
          onCancel={() => setDeletingProject(null)}
          onConfirm={() => void handleDeleteProject()}
        />
      )}
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-[#151F30]">{value}</p>
        </div>

        <div className="rounded-xl bg-blue-50 p-3 text-[#3459E6]">{icon}</div>
      </div>
    </div>
  );
}

// ============================================================
// TAB BUTTON
// ============================================================

function TabButton({
  active,
  title,
  description,
  count,
  icon,
  onClick,
}: {
  active: boolean;
  title: string;
  description: string;
  count: number;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
        active
          ? "border-[#3459E6] bg-blue-50"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <div
        className={`rounded-xl p-3 ${
          active ? "bg-[#3459E6] text-white" : "bg-gray-100 text-gray-600"
        }`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#151F30]">{title}</p>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>

      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
        {count}
      </span>
    </button>
  );
}

// ============================================================
// STATUS BADGE
// ============================================================

function StatusBadge({
  label,
  type,
}: {
  label: string;
  type: "success" | "warning" | "danger";
}) {
  const styles = {
    success: "bg-green-50 text-green-700",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${styles[type]}`}
    >
      {label}
    </span>
  );
}

// ============================================================
// ACTION BUTTON
// ============================================================

function ActionButton({
  children,
  onClick,
  title,
  danger = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-30 ${
        danger
          ? "text-red-500 hover:bg-red-50"
          : "text-gray-500 hover:bg-gray-100 hover:text-[#3459E6]"
      }`}
    >
      {children}
    </button>
  );
}

// ============================================================
// FEEDBACK MESSAGE
// ============================================================

function FeedbackMessage({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "error" | "success";
  onClose: () => void;
}) {
  return (
    <div
      className={`flex items-center justify-between rounded-lg border p-4 text-sm ${
        type === "error"
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-green-200 bg-green-50 text-green-700"
      }`}
    >
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss message">
        ×
      </button>
    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

function EmptyState({
  message,
  onAdd,
}: {
  message: string;
  onAdd: () => void;
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
      <div className="mb-4 rounded-full bg-gray-100 p-4 text-gray-400">
        <FolderKanban size={28} />
      </div>

      <p className="text-sm text-gray-500">{message}</p>

      <Button className="mt-4" size="sm" onClick={onAdd}>
        <Plus size={16} />
        Add Content
      </Button>
    </div>
  );
}

// ============================================================
// CONTENT MODAL
// ============================================================

function ContentModal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-bold text-[#151F30]">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-xl text-gray-500 hover:bg-gray-100"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <div className="max-h-[calc(100vh-130px)] overflow-y-auto p-5">
          {children}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// DELETE CONFIRMATION MODAL
// ============================================================

function ConfirmModal({
  title,
  description,
  loading,
  onCancel,
  onConfirm,
}: {
  title: string;
  description: string;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-bold text-[#151F30]">{title}</h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">{description}</p>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>

          <Button variant="danger" onClick={onConfirm} disabled={loading}>
            {loading && <Loader2 size={16} className="animate-spin" />}
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}
