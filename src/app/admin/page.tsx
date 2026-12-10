"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Download,
  Upload,
  Shield,
  Check,
  AlertCircle,
  Sparkles,
  ChevronRight,
  Briefcase,
  GraduationCap,
  Award,
  Sliders,
  User,
  Compass,
  RotateCcw,
  X,
  LogOut,
  FolderKanban,
  CheckCircle2,
  Mail,
  Video,
  Image as ImageIcon,
  Edit3,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  PortfolioContentData,
  DEFAULT_PORTFOLIO_CONTENT,
  CMS_SEED_VERSION,
} from "@/lib/portfolioModel";
import {
  Project,
  ProjectPreviewConfig,
  HERO_VIDEO_PRESETS,
} from "@/data/portfolioData";

export default function AdminPage() {
  // Auth state
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // CMS state
  const [activeTab, setActiveTab] = useState<
    | "profile"
    | "projects"
    | "flagship"
    | "supporting"
    | "about"
    | "telemetry"
    | "experience"
    | "education"
    | "skills"
    | "credentials"
    | "contact"
    | "settings"
  >("profile");

  const [data, setData] = useState<PortfolioContentData>(DEFAULT_PORTFOLIO_CONTENT);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Modals
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwModalError, setPwModalError] = useState("");
  const [pwModalSuccess, setPwModalSuccess] = useState("");
  const [pwSubmitting, setPwSubmitting] = useState(false);

  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Dedicated Project Management State
  const [projectFilter, setProjectFilter] = useState<"all" | "featured" | "supporting">("all");
  const [showSectionSettings, setShowSectionSettings] = useState(false);
  const [searchProjectQuery, setSearchProjectQuery] = useState("");

  // Preview Modal State
  const [selectedProjectForPreview, setSelectedProjectForPreview] = useState<{
    project: Project;
    isFeatured: boolean;
    index: number;
  } | null>(null);
  const [previewWorkingConfig, setPreviewWorkingConfig] = useState<ProjectPreviewConfig>({
    type: "static",
    src: "",
    alt: "",
    isExpandable: true,
  });
  const [activeCarouselViewIdx, setActiveCarouselViewIdx] = useState(0);
  const [uploadingAsset, setUploadingAsset] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Add / Edit Project Modal State
  const [editingProject, setEditingProject] = useState<{
    project: Partial<Project>;
    isFeatured: boolean;
    index: number;
    isNew: boolean;
  } | null>(null);

  // Delete Project Confirmation Modal State
  const [deleteConfirmProject, setDeleteConfirmProject] = useState<{
    project: Project;
    isFeatured: boolean;
    index: number;
  } | null>(null);

  // GitHub Sync Integration State
  const [gitHubToken, setGitHubToken] = useState("");
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [gitHubTesting, setGitHubTesting] = useState(false);
  const [gitHubStatus, setGitHubStatus] = useState<{
    tested: boolean;
    valid?: boolean;
    message?: string;
    hasPushAccess?: boolean;
    repo?: string;
  }>({ tested: false });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper for toasts
  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch live portfolio content
  const loadPortfolioContent = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/portfolio-data", { cache: "no-store" });
      if (res.ok) {
        const fetched = await res.json();

        // Check if local browser cache has newer edits that were saved
        if (typeof window !== "undefined") {
          try {
            const cached = localStorage.getItem("portfolio_cached_data");
            if (cached) {
              const localData = JSON.parse(cached);
              const localTime = localData?.updatedAt ? new Date(localData.updatedAt).getTime() : 0;
              const serverTime = fetched?.updatedAt ? new Date(fetched.updatedAt).getTime() : 0;
              if (localData?.cmsSeedVersion === CMS_SEED_VERSION && localTime > serverTime) {
                setData(localData);
                setIsDirty(false);
                setLoadingData(false);
                showToast("Restored your latest saved portfolio edits from browser cache", "success");
                return;
              }
            }
          } catch {
            // ignore
          }
        }

        setData(fetched);
        setIsDirty(false);
      }
    } catch {
      showToast("Failed to load portfolio content from server", "error");
    } finally {
      setLoadingData(false);
    }
  }, []);

  // Check auth and stored token on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedToken = localStorage.getItem("portfolio_github_token") || "";
      if (storedToken) {
        setGitHubToken(storedToken);
        setGitHubStatus({
          tested: true,
          valid: true,
          message: "Configured from browser storage",
        });
      }
    }

    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/check", { cache: "no-store" });
        const resData = await res.json();
        if (res.ok && resData.authenticated) {
          setIsAuthenticated(true);
          loadPortfolioContent();
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      } finally {
        setAuthChecking(false);
      }
    }
    checkAuth();
  }, [loadPortfolioContent]);

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: loginPassword }),
      });

      const resData = await res.json();
      if (!res.ok) {
        setLoginError(resData.error || "Authentication failed");
      } else {
        setIsAuthenticated(true);
        setLoginPassword("");
        loadPortfolioContent();
      }
    } catch {
      setLoginError("Network connection error");
    } finally {
      setLoginLoading(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      setIsAuthenticated(false);
    } catch {
      setIsAuthenticated(false);
    }
  };

  // Save all changes
  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("portfolio_github_token") || gitHubToken.trim();
        if (token) {
          headers["x-github-token"] = token;
        }
      }

      const payloadWithSeed = {
        ...data,
        cmsSeedVersion: CMS_SEED_VERSION,
      };

      const res = await fetch("/api/admin/portfolio-data", {
        method: "POST",
        headers,
        body: JSON.stringify(payloadWithSeed),
      });

      const resData = await res.json();
      if (!res.ok) {
        showToast(resData.error || "Failed to save portfolio data", "error");
      } else {
        setIsDirty(false);
        const savedTime = resData.savedAt || new Date().toISOString();
        const updatedWithTimestamp = {
          ...payloadWithSeed,
          updatedAt: savedTime,
        };
        setData(updatedWithTimestamp);

        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("portfolio_cached_data", JSON.stringify(updatedWithTimestamp));
            if (updatedWithTimestamp.personalInfo?.heroVideoUrl) {
              localStorage.setItem("portfolio_hero_video", updatedWithTimestamp.personalInfo.heroVideoUrl);
              document.cookie = `portfolio_hero_video=${encodeURIComponent(
                updatedWithTimestamp.personalInfo.heroVideoUrl
              )}; path=/; max-age=31536000; SameSite=Lax`;
            }
          } catch {
            // Ignore
          }
          window.dispatchEvent(
            new CustomEvent("portfolio_data_updated", { detail: updatedWithTimestamp })
          );
        }

        if (resData.syncedToGitHub) {
          showToast("Saved & automatically committed to GitHub repository! Vercel is redeploying.", "success");
        } else if (resData.isEphemeral) {
          showToast(
            "Saved to local session buffer! (Tip: Set GitHub Token in Settings for permanent multi-device sync)",
            "success"
          );
        } else {
          showToast("Portfolio changes successfully saved and applied to live site!", "success");
        }
      }
    } catch {
      showToast("Network error while saving changes", "error");
    } finally {
      setSaving(false);
    }
  };

  // GitHub test & management handlers
  const handleTestGitHub = async () => {
    const token = gitHubToken.trim();
    if (!token) {
      showToast("Please enter a GitHub Personal Access Token first", "error");
      return;
    }
    setGitHubTesting(true);
    setGitHubStatus({ tested: false });
    try {
      const res = await fetch("/api/admin/check-github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const resData = await res.json();
      if (res.ok && resData.success) {
        setGitHubStatus({
          tested: true,
          valid: true,
          hasPushAccess: resData.hasPushAccess,
          repo: resData.repo,
          message: `Connected to ${resData.repo} (Branch: ${resData.defaultBranch}, Push: ${resData.hasPushAccess ? "Authorized" : "Denied"})`,
        });
        if (typeof window !== "undefined") {
          localStorage.setItem("portfolio_github_token", token);
        }
        showToast("GitHub Token verified and saved in browser!", "success");
      } else {
        setGitHubStatus({
          tested: true,
          valid: false,
          message: resData.error || "GitHub verification failed",
        });
        showToast(resData.error || "GitHub verification failed", "error");
      }
    } catch {
      setGitHubStatus({
        tested: true,
        valid: false,
        message: "Network error checking GitHub",
      });
      showToast("Network error verifying GitHub Token", "error");
    } finally {
      setGitHubTesting(false);
    }
  };

  const handleClearGitHubToken = () => {
    setGitHubToken("");
    setGitHubStatus({ tested: false });
    if (typeof window !== "undefined") {
      localStorage.removeItem("portfolio_github_token");
    }
    showToast("GitHub Token removed from browser storage");
  };

  // Change Password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwModalError("");
    setPwModalSuccess("");

    if (newPw !== confirmPw) {
      setPwModalError("New passwords do not match.");
      return;
    }

    if (newPw.length < 6) {
      setPwModalError("Password must be at least 6 characters.");
      return;
    }

    setPwSubmitting(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });

      const resData = await res.json();
      if (!res.ok) {
        setPwModalError(resData.error || "Failed to update password");
      } else {
        setPwModalSuccess("Password changed and encrypted successfully!");
        setCurrentPw("");
        setNewPw("");
        setConfirmPw("");
        setTimeout(() => {
          setShowPasswordModal(false);
          setPwModalSuccess("");
        }, 1500);
      }
    } catch {
      setPwModalError("Error changing password.");
    } finally {
      setPwSubmitting(false);
    }
  };

  // Reset to default
  const handleResetToDefault = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/admin/reset", { method: "POST" });
      const resData = await res.json();
      if (!res.ok) {
        showToast(resData.error || "Failed to reset content", "error");
      } else {
        if (typeof window !== "undefined") {
          try {
            localStorage.removeItem("portfolio_cached_data");
          } catch {
            // Ignore storage errors
          }
        }
        setData(resData.data || DEFAULT_PORTFOLIO_CONTENT);
        setIsDirty(false);
        setShowResetConfirmModal(false);
        showToast("Portfolio content restored to original defaults.");
        window.dispatchEvent(new Event("portfolio_data_updated"));
      }
    } catch {
      showToast("Error resetting portfolio content", "error");
    } finally {
      setResetting(false);
    }
  };

  // Export JSON backup
  const handleExportBackup = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Portfolio backup JSON downloaded.");
  };

  // Import JSON backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.personalInfo && parsed.featuredProjects) {
          setData(parsed);
          setIsDirty(true);
          showToast("Backup JSON loaded into editor. Click Save All Changes to apply.");
        } else {
          showToast("Invalid backup file structure.", "error");
        }
      } catch {
        showToast("Error parsing JSON file.", "error");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Rotating Headline helpers
  const getHeadlines = (): string[] => {
    if (
      data.personalInfo.heroRotatingHeadlines &&
      data.personalInfo.heroRotatingHeadlines.length > 0
    ) {
      return data.personalInfo.heroRotatingHeadlines;
    }
    return [
      data.personalInfo.heroHeadline || "Turning Complex Data into Clear, Defensible Decisions.",
      "Investigating Data. Validating the Signal. Driving Action.",
      "Engineering Data Systems for Better Decisions.",
    ];
  };

  const updateHeadline = (index: number, value: string) => {
    const list = [...getHeadlines()];
    list[index] = value;
    setData({
      ...data,
      personalInfo: {
        ...data.personalInfo,
        heroRotatingHeadlines: list,
        heroHeadline: list[0] || value,
      },
    });
    setIsDirty(true);
  };

  const moveHeadline = (index: number, direction: "up" | "down") => {
    const list = [...getHeadlines()];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    setData({
      ...data,
      personalInfo: {
        ...data.personalInfo,
        heroRotatingHeadlines: list,
        heroHeadline: list[0],
      },
    });
    setIsDirty(true);
  };

  const addHeadline = () => {
    const list = [...getHeadlines(), "New high-impact rotating headline sentence."];
    setData({
      ...data,
      personalInfo: {
        ...data.personalInfo,
        heroRotatingHeadlines: list,
        heroHeadline: list[0],
      },
    });
    setIsDirty(true);
  };

  const deleteHeadline = (index: number) => {
    const current = getHeadlines();
    if (current.length <= 1) return;
    const list = current.filter((_, i) => i !== index);
    setData({
      ...data,
      personalInfo: {
        ...data.personalInfo,
        heroRotatingHeadlines: list,
        heroHeadline: list[0] || "",
      },
    });
    setIsDirty(true);
  };

  // Project helpers
  const moveProject = (index: number, direction: "up" | "down", isFeatured: boolean) => {
    const listKey = isFeatured ? "featuredProjects" : "supportingProjects";
    const list = [...data[listKey]];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;

    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;

    setData({ ...data, [listKey]: list });
    setIsDirty(true);
  };

  // Dedicated Project Management & Independent Preview Helpers
  const openPreviewManager = (project: Project, isFeatured: boolean, index: number) => {
    let initialConfig: ProjectPreviewConfig;

    if (project.preview) {
      initialConfig = JSON.parse(JSON.stringify(project.preview));
    } else if (project.id === "dunnhumby-promotional-analytics") {
      initialConfig = {
        type: "carousel",
        isExpandable: true,
        views: [
          {
            id: "overview",
            label: "Overview",
            src: "/projects/customer-segmentation-overview.png",
            alt: "Dunnhumby Customer Segmentation — Executive Overview Dashboard",
            description: "Executive Overview Dashboard (Household sales, department volume, campaign reach)",
          },
          {
            id: "segmentation",
            label: "Customer Segmentation",
            src: "/projects/customer-segmentation-segmentation.png",
            alt: "Dunnhumby Customer Segmentation — Category & Segment Insights Dashboard",
            description: "Category & Household Segment Insights (Demographics, income brackets, basket sizes)",
          },
          {
            id: "promotional",
            label: "Promotional Analysis",
            src: "/projects/customer-segmentation-promotional.png",
            alt: "Dunnhumby Customer Segmentation — Promotional Opportunity & Affinity Diagnostic",
            description: "Promotional Opportunity Diagnostic (High-affinity uncampaigned households, lift models)",
          },
        ],
      };
    } else if (project.id === "payment-status-recovery") {
      initialConfig = {
        type: "gif",
        src: "/Payment%20Status%20Recovery%20Walkthrough.gif",
        alt: "Payment Status Recovery Walkthrough Interface Animation",
        isExpandable: true,
      };
    } else if (project.id === "gst-anomaly-detection") {
      initialConfig = {
        type: "static",
        src: "/projects/gst-invoice-anomaly-dashboard.png",
        alt: "GST Invoice Anomaly Detection Forensic Tableau Dashboard",
        isExpandable: true,
      };
    } else if (project.id === "ewaybill-data-reliability") {
      initialConfig = {
        type: "static",
        src: "/projects/ewaybill-architecture-pipeline.jpg",
        alt: "E-Way Bill Data Reliability Pipeline Architecture Diagram",
        isExpandable: true,
      };
    } else {
      initialConfig = {
        type: "none",
        src: "",
        alt: project.title,
        isExpandable: true,
      };
    }

    setPreviewWorkingConfig(initialConfig);
    setActiveCarouselViewIdx(0);
    setUploadError("");
    setSelectedProjectForPreview({ project, isFeatured, index });
  };

  const handleUploadPreviewAsset = async (file: File, targetViewIndex?: number) => {
    setUploadingAsset(true);
    setUploadError("");
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || "Failed to upload asset");
      }

      const uploadedUrl = result.url;

      if (previewWorkingConfig.type === "carousel" && targetViewIndex !== undefined) {
        const updatedViews = [...(previewWorkingConfig.views || [])];
        if (updatedViews[targetViewIndex]) {
          updatedViews[targetViewIndex] = {
            ...updatedViews[targetViewIndex],
            src: uploadedUrl,
          };
        }
        setPreviewWorkingConfig({
          ...previewWorkingConfig,
          views: updatedViews,
        });
        showToast(`Dashboard image #${targetViewIndex + 1} updated successfully!`, "success");
      } else {
        const detectedType: "static" | "gif" | "video" = file.type.startsWith("video/")
          ? "video"
          : file.type === "image/gif"
          ? "gif"
          : "static";

        setPreviewWorkingConfig({
          ...previewWorkingConfig,
          src: uploadedUrl,
          type: detectedType,
        });
        showToast(`Asset uploaded successfully (${result.filename})`, "success");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload error";
      setUploadError(msg);
      showToast(msg, "error");
    } finally {
      setUploadingAsset(false);
    }
  };

  const handleSavePreviewModal = async () => {
    if (!selectedProjectForPreview) return;
    const { project, isFeatured } = selectedProjectForPreview;
    const listKey = isFeatured ? "featuredProjects" : "supportingProjects";

    const updatedList = (data[listKey] || []).map((p) => {
      if (p.id === project.id) {
        return {
          ...p,
          preview: previewWorkingConfig,
        };
      }
      return p;
    });

    const updatedData: PortfolioContentData = {
      ...data,
      cmsSeedVersion: CMS_SEED_VERSION,
      updatedAt: new Date().toISOString(),
      [listKey]: updatedList,
    };

    setData(updatedData);
    setIsDirty(true);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("portfolio_cached_data", JSON.stringify(updatedData));
      } catch {}
    }

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token = localStorage.getItem("portfolio_github_token") || gitHubToken.trim();
      if (token) headers["x-github-token"] = token;

      await fetch("/api/admin/portfolio-data", {
        method: "POST",
        headers,
        body: JSON.stringify(updatedData),
      });
      showToast(`Preview configuration for "${project.title}" saved successfully!`, "success");
    } catch {
      showToast(`Preview updated in local session. Remember to click "Save All Changes".`, "success");
    }

    setSelectedProjectForPreview(null);
  };

  const openAddProject = (isFeaturedDefault: boolean = true) => {
    setEditingProject({
      project: {
        id: `custom-proj-${Date.now()}`,
        title: "",
        category: "Analytics & Product",
        targetRoleRelevance: ["Analytics", "Decision Systems"],
        tagline: "",
        description: "",
        architectureHighlights: [
          "Engineered an automated data pipeline and deterministic validation system.",
          "Applied statistical evaluation and quality metrics across historical records.",
        ],
        metrics: [
          { label: "Accuracy / Efficiency", value: "99.8%" },
          { label: "Records Audited", value: "50K+" },
        ],
        tags: ["Python", "SQL", "PostgreSQL", "Analytics"],
        githubUrl: "https://github.com/Saksham3124",
        liveUrl: "",
        featured: isFeaturedDefault,
        preview: {
          type: "static",
          src: "",
          alt: "",
          isExpandable: true,
        },
      },
      isFeatured: isFeaturedDefault,
      index: -1,
      isNew: true,
    });
  };

  const openEditProject = (project: Project, isFeatured: boolean, index: number) => {
    setEditingProject({
      project: JSON.parse(JSON.stringify(project)),
      isFeatured,
      index,
      isNew: false,
    });
  };

  const handleSaveEditedProject = async () => {
    if (!editingProject || !editingProject.project.title?.trim()) {
      showToast("Please provide a project title.", "error");
      return;
    }

    const { project, isFeatured: originalIsFeatured, index, isNew } = editingProject;
    const targetIsFeatured = project.featured !== undefined ? project.featured : originalIsFeatured;

    let updatedFeatured = [...(data.featuredProjects || [])];
    let updatedSupporting = [...(data.supportingProjects || [])];

    const finalProject: Project = {
      id: project.id || `proj-${Date.now()}`,
      title: project.title || "Untitled Project",
      category: project.category || "Analytics & Product",
      targetRoleRelevance: project.targetRoleRelevance || ["Analytics", "Decision Systems"],
      tagline: project.tagline || "",
      description: project.description || "",
      architectureHighlights: (project.architectureHighlights || []).filter((h) => h.trim().length > 0),
      metrics: (project.metrics || []).filter((m) => m.label.trim().length > 0 || m.value.trim().length > 0),
      tags: project.tags || [],
      githubUrl: project.githubUrl || undefined,
      tableauUrl: project.tableauUrl || undefined,
      liveUrl: project.liveUrl || undefined,
      featured: targetIsFeatured,
      preview: project.preview,
    };

    if (isNew) {
      if (targetIsFeatured) {
        updatedFeatured.push(finalProject);
      } else {
        updatedSupporting.push(finalProject);
      }
    } else {
      if (originalIsFeatured === targetIsFeatured) {
        if (targetIsFeatured) {
          updatedFeatured[index] = finalProject;
        } else {
          updatedSupporting[index] = finalProject;
        }
      } else {
        if (originalIsFeatured) {
          updatedFeatured = updatedFeatured.filter((_, i) => i !== index);
          updatedSupporting.push(finalProject);
        } else {
          updatedSupporting = updatedSupporting.filter((_, i) => i !== index);
          updatedFeatured.push(finalProject);
        }
      }
    }

    const updatedData: PortfolioContentData = {
      ...data,
      cmsSeedVersion: CMS_SEED_VERSION,
      updatedAt: new Date().toISOString(),
      featuredProjects: updatedFeatured,
      supportingProjects: updatedSupporting,
    };

    setData(updatedData);
    setIsDirty(true);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("portfolio_cached_data", JSON.stringify(updatedData));
      } catch {}
    }

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token = localStorage.getItem("portfolio_github_token") || gitHubToken.trim();
      if (token) headers["x-github-token"] = token;

      await fetch("/api/admin/portfolio-data", {
        method: "POST",
        headers,
        body: JSON.stringify(updatedData),
      });
      showToast(`Project "${finalProject.title}" saved successfully!`, "success");
    } catch {
      showToast(`Project saved to local session. Click "Save All Changes" to persist.`, "success");
    }

    setEditingProject(null);
  };

  const handleConfirmDeleteProject = async () => {
    if (!deleteConfirmProject) return;
    const { project, isFeatured, index } = deleteConfirmProject;
    const listKey = isFeatured ? "featuredProjects" : "supportingProjects";

    const updatedList = (data[listKey] || []).filter((_, i) => i !== index);
    const updatedData: PortfolioContentData = {
      ...data,
      cmsSeedVersion: CMS_SEED_VERSION,
      updatedAt: new Date().toISOString(),
      [listKey]: updatedList,
    };

    setData(updatedData);
    setIsDirty(true);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("portfolio_cached_data", JSON.stringify(updatedData));
      } catch {}
    }

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token = localStorage.getItem("portfolio_github_token") || gitHubToken.trim();
      if (token) headers["x-github-token"] = token;

      await fetch("/api/admin/portfolio-data", {
        method: "POST",
        headers,
        body: JSON.stringify(updatedData),
      });
      showToast(`Deleted project "${project.title}"`, "success");
    } catch {
      showToast(`Project removed in local session.`, "success");
    }

    setDeleteConfirmProject(null);
  };

  const toggleProjectStatus = async (index: number, currentlyFeatured: boolean) => {
    const sourceKey = currentlyFeatured ? "featuredProjects" : "supportingProjects";
    const targetKey = currentlyFeatured ? "supportingProjects" : "featuredProjects";
    const project = data[sourceKey][index];
    if (!project) return;

    const updatedProject = { ...project, featured: !currentlyFeatured };
    const updatedSource = data[sourceKey].filter((_, i) => i !== index);
    const updatedTarget = [...data[targetKey], updatedProject];

    const updatedData: PortfolioContentData = {
      ...data,
      cmsSeedVersion: CMS_SEED_VERSION,
      updatedAt: new Date().toISOString(),
      [sourceKey]: updatedSource,
      [targetKey]: updatedTarget,
    };

    setData(updatedData);
    setIsDirty(true);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("portfolio_cached_data", JSON.stringify(updatedData));
      } catch {}
    }

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token =
        (typeof window !== "undefined" ? localStorage.getItem("portfolio_github_token") : null) ||
        gitHubToken.trim();
      if (token) headers["x-github-token"] = token;

      const res = await fetch("/api/admin/portfolio-data", {
        method: "POST",
        headers,
        body: JSON.stringify(updatedData),
      });
      if (!res.ok) {
        throw new Error("Failed to persist project status");
      }
      showToast(`Moved "${project.title}" to ${!currentlyFeatured ? "Flagship" : "Supporting"} projects`, "success");
    } catch {
      showToast(
        `Moved "${project.title}" in local session. Click "Save All Changes" to persist.`,
        "success"
      );
    }
  };

  // Experience helpers
  const addExperience = () => {
    const newExp = {
      id: `exp-${Date.now()}`,
      role: "Research / Analytics Fellow",
      organization: "Institution / Organization",
      period: "2024 – Present",
      location: "Location",
      program: "Research Program / Fellowship",
      type: "Research",
      summary: "Executive summary of analytical problem, methodologies, and outcomes delivered.",
      researchAreas: [
        {
          id: `ra-${Date.now()}-1`,
          title: "DATA PROCESSING",
          highlight: "Simulation outputs into structured analytical datasets",
          description: "Processed quantitative datasets through modular workflows, converting outputs into structured data for analysis.",
        },
        {
          id: `ra-${Date.now()}-2`,
          title: "CONFIGURATION ANALYSIS",
          highlight: "Configuration modeling and comparative evaluation",
          description: "Compared multi-parameter configurations to identify patterns associated with improved performance.",
        },
        {
          id: `ra-${Date.now()}-3`,
          title: "VALIDATION",
          highlight: "Verification against simulated benchmarks",
          description: "Cross-checked experimental findings against analytical benchmarks and refined reproducible workflows.",
        },
      ],
      outcomes: [
        {
          value: "20K+",
          label: "Signatures Evaluated",
          sub: "Automated Pipeline",
        },
        {
          value: "66% → 80%",
          label: "Performance Optimization",
          sub: "Empirical Gain",
        },
        {
          value: "4",
          label: "Configurations Tested",
          sub: "Comparative Study",
        },
      ],
      highlights: [
        "Formulated mathematical and computational framework for high-dimensional data evaluation.",
        "Delivered reproducible workflows with verifiable performance metrics.",
      ],
      tags: ["Python", "MATLAB", "Simulation", "Algorithms"],
    };
    setData({ ...data, experience: [...data.experience, newExp] });
    setIsDirty(true);
  };

  const moveExperience = (index: number, direction: "up" | "down") => {
    const list = [...data.experience];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    setData({ ...data, experience: list });
    setIsDirty(true);
  };

  const deleteExperience = (index: number) => {
    if (data.experience.length <= 1) return;
    const list = data.experience.filter((_, i) => i !== index);
    setData({ ...data, experience: list });
    setIsDirty(true);
  };

  // Education helpers
  const getEducationList = () => {
    if (data.educationList && data.educationList.length > 0) return data.educationList;
    return [data.education];
  };

  const updateEducationList = (newList: typeof data.education[]) => {
    setData({
      ...data,
      educationList: newList,
      education: newList[0] || data.education,
    });
    setIsDirty(true);
  };

  const addEducationItem = () => {
    const list = getEducationList();
    const newItem = {
      degree: "Bachelor of Technology / Master of Science",
      institution: "University / Institute Name",
      period: "2020 – 2024",
      location: "City, Country",
      framing: "Comprehensive academic foundation emphasizing quantitative analysis and engineering rigor.",
      coursework: [
        "Probability & Stochastic Processes",
        "Mathematical Modeling & Optimization",
        "Statistical Analysis",
        "Systems Thinking",
        "Research & Experimental Validation",
      ],
      focusAreas: [
        {
          title: "Quantitative Reasoning",
          desc: "Applying mathematical and statistical thinking to evaluate problems and interpret results.",
        },
        {
          title: "Analytical Problem-Solving",
          desc: "Breaking complex problems into structured steps and evaluating possible solutions.",
        },
        {
          title: "Research & Validation",
          desc: "Testing assumptions, comparing results, and investigating discrepancies to improve analytical reliability.",
        },
      ],
    };
    updateEducationList([...list, newItem]);
  };

  const moveEducationItem = (index: number, direction: "up" | "down") => {
    const list = [...getEducationList()];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    updateEducationList(list);
  };

  const deleteEducationItem = (index: number) => {
    const list = getEducationList();
    if (list.length <= 1) return;
    const filtered = list.filter((_, i) => i !== index);
    updateEducationList(filtered);
  };

  // Skill Group helpers
  const addSkillGroup = () => {
    const newGroup = {
      name: "New Technical Skill Domain",
      description: "Functional scope and operational capabilities",
      skills: ["Core Tool 1", "Framework 2", "Methodology 3"],
    };
    setData({ ...data, skillGroups: [...data.skillGroups, newGroup] });
    setIsDirty(true);
  };

  const moveSkillGroup = (index: number, direction: "up" | "down") => {
    const list = [...data.skillGroups];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    setData({ ...data, skillGroups: list });
    setIsDirty(true);
  };

  const deleteSkillGroup = (index: number) => {
    if (data.skillGroups.length <= 1) return;
    const list = data.skillGroups.filter((_, i) => i !== index);
    setData({ ...data, skillGroups: list });
    setIsDirty(true);
  };

  // Certification Category helpers
  const addCertCategory = () => {
    const newCat = {
      category: "New Credential Category",
      items: [
        {
          name: "Certified Specialist / Practitioner",
          issuer: "Issuing Body (e.g. AWS, Stanford, Google)",
          year: new Date().getFullYear().toString(),
          highlight: "Professional Credential",
          verifyUrl: "https://",
        },
      ],
    };
    setData({ ...data, certifications: [...data.certifications, newCat] });
    setIsDirty(true);
  };

  const moveCertCategory = (index: number, direction: "up" | "down") => {
    const list = [...data.certifications];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    setData({ ...data, certifications: list });
    setIsDirty(true);
  };

  const deleteCertCategory = (index: number) => {
    if (data.certifications.length <= 1) return;
    const list = data.certifications.filter((_, i) => i !== index);
    setData({ ...data, certifications: list });
    setIsDirty(true);
  };

  const addCertItem = (catIdx: number) => {
    const updated = [...data.certifications];
    updated[catIdx].items = [
      ...updated[catIdx].items,
      {
        name: "New Certificate",
        issuer: "Issuing Organization",
        year: new Date().getFullYear().toString(),
        highlight: "Verified",
        verifyUrl: "https://",
      },
    ];
    setData({ ...data, certifications: updated });
    setIsDirty(true);
  };

  const deleteCertItem = (catIdx: number, itemIdx: number) => {
    const updated = [...data.certifications];
    if (updated[catIdx].items.length <= 1) return;
    updated[catIdx].items = updated[catIdx].items.filter((_, i) => i !== itemIdx);
    setData({ ...data, certifications: updated });
    setIsDirty(true);
  };

  // Achievement helpers
  const addAchievement = () => {
    const newAch = {
      id: `ach-${Date.now()}`,
      title: "New Hackathon / Competition Distinction",
      context: "Competitive Engineering / Analytics Hackathon",
      badge: "Winner / Top Finalist",
      year: new Date().getFullYear().toString(),
      description: "Description of the challenge, engineering or analytical solution, and competitive outcome.",
      impactMetrics: "Competitive Distinction",
    };
    setData({ ...data, achievements: [...data.achievements, newAch] });
    setIsDirty(true);
  };

  const moveAchievement = (index: number, direction: "up" | "down") => {
    const list = [...data.achievements];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    setData({ ...data, achievements: list });
    setIsDirty(true);
  };

  const deleteAchievement = (index: number) => {
    if (data.achievements.length <= 1) return;
    const list = data.achievements.filter((_, i) => i !== index);
    setData({ ...data, achievements: list });
    setIsDirty(true);
  };

  // LOADING SCREEN
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#030304] text-zinc-100 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-6 h-6 text-zinc-400 animate-spin" />
          <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
            Verifying Admin Session...
          </span>
        </div>
      </div>
    );
  }

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#030304] text-zinc-100 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md bg-[#0a0a0e] border border-white/[0.08] rounded-2xl p-8 shadow-2xl relative z-10 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white">
              <Lock className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white tracking-tight">Portfolio Admin Studio</h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
                Encrypted CMS Portal
              </p>
            </div>
          </div>

          <p className="text-xs text-zinc-400 leading-relaxed mb-6">
            Enter your admin password to edit, add, or configure portfolio projects, narrative copy, and credentials directly.
          </p>

          {loginError && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 tracking-wider mb-2">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter administrator password..."
                  required
                  autoFocus
                  className="w-full px-4 py-2.5 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-blue-400/60 focus:ring-1 focus:ring-blue-400/30 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading || !loginPassword}
              className="w-full py-2.5 px-4 rounded-xl bg-white text-zinc-950 font-semibold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {loginLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Verifying Encrypted PBKDF2 Hash...</span>
                </>
              ) : (
                <>
                  <Shield className="w-3.5 h-3.5" />
                  <span>Unlock Studio</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-500 font-mono">
            <span>Default key: admin123</span>
            <Link href="/" className="hover:text-zinc-300 transition-colors flex items-center gap-1">
              <span>View Live Site</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED CMS DASHBOARD
  return (
    <div className="min-h-screen bg-[#030304] text-zinc-100 font-sans selection:bg-blue-500/20 selection:text-white">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-xs font-medium backdrop-blur-md animate-fade-in ${
            toast.type === "error"
              ? "bg-red-950/80 border-red-500/30 text-red-200"
              : "bg-emerald-950/80 border-emerald-500/30 text-emerald-200"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* TOP HEADER BAR */}
      <header className="sticky top-0 z-40 bg-[#07070a]/90 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm tracking-tight text-white">
                  Kumar Saksham
                </span>
                {gitHubStatus.valid ? (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    GitHub Sync Active
                  </span>
                ) : (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-zinc-400 border border-white/5">
                    Studio CMS
                  </span>
                )}
                {loadingData && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                    <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                    Syncing...
                  </span>
                )}
                {isDirty && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    Unsaved edits
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400 font-mono">
                Real-time dynamic content configuration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-colors"
              title="Preview Live Portfolio"
            >
              <span>View Site</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
            </Link>

            <button
              onClick={() => setShowPasswordModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-colors"
              title="Change Admin Password"
            >
              <KeyRound className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden md:inline">Password</span>
            </button>

            <button
              onClick={handleSaveAll}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold bg-white text-zinc-950 hover:bg-zinc-200 transition-all shadow-md disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save All Changes</span>
                </>
              )}
            </button>

            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-colors"
              title="Logout from Admin"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* NAVIGATION TABS (SIDEBAR) */}
          <aside className="lg:col-span-3">
            <div className="sticky top-24 space-y-1.5 bg-[#08080c] border border-white/[0.06] rounded-2xl p-3">
              <div className="px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Studio Sections
              </div>

              {[
                { id: "profile", label: "Profile & Hero", icon: User },
                { id: "projects", label: "Project Management", icon: FolderKanban },
                { id: "about", label: "About & Narrative", icon: Compass },
                { id: "telemetry", label: "Telemetry & Scale", icon: Sliders },
                { id: "experience", label: "Experience & LNMIIT", icon: Briefcase },
                { id: "education", label: "Education & Degrees", icon: GraduationCap },
                { id: "skills", label: "Skills & Interests", icon: Sparkles },
                { id: "credentials", label: "Credentials & Honors", icon: Award },
                { id: "contact", label: "Contact & Inquiries", icon: Mail },
                { id: "settings", label: "Settings & Backups", icon: Shield },
              ].map((tab) => {
                const IconComponent = tab.icon;
                const isActive =
                  tab.id === "projects"
                    ? activeTab === "projects" || activeTab === "flagship" || activeTab === "supporting"
                    : activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? "bg-white/10 text-white font-semibold border border-white/15 shadow-sm"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <IconComponent className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-zinc-500"}`} />
                      <span>{tab.label}</span>
                    </div>
                    {isActive && <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* MAIN EDITING WORKSPACE */}
          <main className="lg:col-span-9 space-y-6">
            {/* 1. PROFILE & HERO TAB */}
            {activeTab === "profile" && (
              <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-white tracking-tight">Profile & Hero Section</h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Configure your primary hero headline, professional positioning, narrative bio, and public contact coordinates.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider block mb-1.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={data.personalInfo.name}
                      onChange={(e) => {
                        setData({
                          ...data,
                          personalInfo: { ...data.personalInfo, name: e.target.value },
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider block mb-1.5">
                      Hero Primary Positioning
                    </label>
                    <input
                      type="text"
                      value={data.personalInfo.roleTitle}
                      onChange={(e) => {
                        setData({
                          ...data,
                          personalInfo: { ...data.personalInfo, roleTitle: e.target.value },
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30 font-mono text-xs"
                      placeholder="e.g. PRODUCT · GROWTH · STRATEGY · ANALYTICS"
                    />
                  </div>
                </div>

                {/* Hero Rotating Headlines (Typewriter Sequence) */}
                <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.06]">
                    <div>
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-mono uppercase text-zinc-300 tracking-wider font-semibold">
                          Rotating Typewriter Headlines
                        </label>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">
                          {getHeadlines().length} Sentences
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        These sentences type out and rotate automatically on the live portfolio hero section. You can edit any sentence, change their rotation order, or add/delete lines.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={addHeadline}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-white transition-all shrink-0 self-start sm:self-auto"
                    >
                      <Plus className="w-3.5 h-3.5 text-blue-400" />
                      <span>Add Headline</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {getHeadlines().map((hl, hlIdx) => (
                      <div
                        key={hlIdx}
                        className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/10 transition-colors"
                      >
                        <span className="text-[11px] font-mono text-zinc-400 px-2.5 py-1 rounded bg-white/[0.04] border border-white/5 shrink-0">
                          #{hlIdx + 1}
                        </span>
                        <input
                          type="text"
                          value={hl}
                          onChange={(e) => updateHeadline(hlIdx, e.target.value)}
                          placeholder={`Headline sentence #${hlIdx + 1}`}
                          className="flex-1 px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30"
                        />
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveHeadline(hlIdx, "up")}
                            disabled={hlIdx === 0}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30 disabled:hover:bg-transparent"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveHeadline(hlIdx, "down")}
                            disabled={hlIdx === getHeadlines().length - 1}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30 disabled:hover:bg-transparent"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteHeadline(hlIdx)}
                            disabled={getHeadlines().length <= 1}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-20 disabled:hover:bg-transparent"
                            title="Delete Headline"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider block mb-1.5">
                    Hero Subtitle
                  </label>
                  <textarea
                    rows={3}
                    value={
                      data.personalInfo.heroSubtitle ??
                      data.personalInfo.heroSupporting ??
                      "I combine user empathy, structured problem-solving, and data analysis to uncover opportunities, build practical solutions, and drive measurable growth."
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      setData({
                        ...data,
                        personalInfo: {
                          ...data.personalInfo,
                          heroSubtitle: val,
                          heroSupporting: val,
                        },
                      });
                      setIsDirty(true);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30 leading-relaxed"
                  />
                  <p className="text-[11px] text-zinc-500 font-mono mt-1">
                    Editable narrative displayed immediately beneath the primary hero headline.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider block mb-1.5">
                    Core Professional Narrative (Editorial Summary)
                  </label>
                  <textarea
                    rows={3}
                    value={data.personalInfo.coreNarrative}
                    onChange={(e) => {
                      setData({
                        ...data,
                        personalInfo: { ...data.personalInfo, coreNarrative: e.target.value },
                      });
                      setIsDirty(true);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30 leading-relaxed"
                  />
                </div>

                {/* Hero Background Video Settings & Switcher */}
                <div className="p-5 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
                        <Video className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-mono uppercase text-zinc-200 tracking-wider font-semibold">
                            Hero Background Ambient Video
                          </label>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
                            {data.personalInfo.heroVideoEnabled !== false ? "Enabled" : "Disabled"}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Select from 5 curated ambient video loops or specify a custom video URL.
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={data.personalInfo.heroVideoEnabled !== false}
                        onChange={(e) => {
                          setData({
                            ...data,
                            personalInfo: {
                              ...data.personalInfo,
                              heroVideoEnabled: e.target.checked,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  {/* Preset Video Cards Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-300 font-semibold">
                        Choose a Video Preset
                      </label>
                      <span className="text-[11px] font-mono text-zinc-500">
                        Click any card to switch
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {HERO_VIDEO_PRESETS.map((preset) => {
                        const isSelected =
                          (data.personalInfo.heroVideoUrl || "/videos/hero-background.mp4") ===
                          preset.url;
                        return (
                          <div
                            key={preset.id}
                            onClick={() => {
                              setData({
                                ...data,
                                personalInfo: {
                                  ...data.personalInfo,
                                  heroVideoUrl: preset.url,
                                  heroVideoEnabled: true,
                                },
                              });
                              setIsDirty(true);
                            }}
                            className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                              isSelected
                                ? "bg-blue-500/[0.08] border-blue-500/50 shadow-lg ring-1 ring-blue-500/30"
                                : "bg-white/[0.02] border-white/[0.08] hover:border-white/20 hover:bg-white/[0.04]"
                            }`}
                          >
                            <div>
                              {/* Video Mini Preview Thumbnail */}
                              <div className="relative w-full h-24 rounded-lg overflow-hidden bg-black/60 border border-white/10 mb-3">
                                <video
                                  src={preset.url}
                                  autoPlay
                                  loop
                                  muted
                                  playsInline
                                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity pointer-events-none"
                                />
                                {isSelected && (
                                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-mono font-semibold flex items-center gap-1 shadow-md">
                                    <Check className="w-3 h-3" />
                                    <span>Active</span>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 mb-1.5">
                                <span className="text-[10px] font-mono text-zinc-400 px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/5">
                                  {preset.category}
                                </span>
                              </div>

                              <h4 className="text-xs font-semibold text-white tracking-tight group-hover:text-blue-300 transition-colors">
                                {preset.title}
                              </h4>
                              <p className="text-[11px] text-zinc-400 mt-1 leading-snug line-clamp-2">
                                {preset.description}
                              </p>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono">
                              <span className="text-zinc-500 truncate max-w-[140px]">{preset.url}</span>
                              <span
                                className={
                                  isSelected
                                    ? "text-blue-400 font-semibold"
                                    : "text-zinc-400 group-hover:text-zinc-200"
                                }
                              >
                                {isSelected ? "Selected ✓" : "Select →"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom URL Input */}
                  <div className="pt-3 border-t border-white/[0.06]">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1.5 font-semibold">
                      Custom Video URL or Local File Path
                    </label>
                    <input
                      type="text"
                      value={data.personalInfo.heroVideoUrl || "/videos/hero-background.mp4"}
                      onChange={(e) => {
                        setData({
                          ...data,
                          personalInfo: {
                            ...data.personalInfo,
                            heroVideoUrl: e.target.value,
                          },
                        });
                        setIsDirty(true);
                      }}
                      placeholder="/videos/hero-background.mp4 or https://your-cdn.com/video.mp4"
                      className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30 font-mono"
                    />
                    <p className="text-[11px] text-zinc-500 mt-1.5 font-mono">
                      Current Active Source: <code className="text-zinc-300 font-bold">{data.personalInfo.heroVideoUrl || "/videos/hero-background.mp4"}</code>
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/[0.06]">
                  <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider mb-4">
                    Public Contact Coordinates & Links
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={data.personalInfo.contact.email}
                        onChange={(e) => {
                          setData({
                            ...data,
                            personalInfo: {
                              ...data.personalInfo,
                              contact: { ...data.personalInfo.contact, email: e.target.value },
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="text"
                        value={data.personalInfo.contact.phone}
                        onChange={(e) => {
                          setData({
                            ...data,
                            personalInfo: {
                              ...data.personalInfo,
                              contact: { ...data.personalInfo.contact, phone: e.target.value },
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                        GitHub Profile URL
                      </label>
                      <input
                        type="url"
                        value={data.personalInfo.contact.github}
                        onChange={(e) => {
                          setData({
                            ...data,
                            personalInfo: {
                              ...data.personalInfo,
                              contact: { ...data.personalInfo.contact, github: e.target.value },
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                        LinkedIn Profile URL
                      </label>
                      <input
                        type="url"
                        value={data.personalInfo.contact.linkedin}
                        onChange={(e) => {
                          setData({
                            ...data,
                            personalInfo: {
                              ...data.personalInfo,
                              contact: { ...data.personalInfo.contact, linkedin: e.target.value },
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. PROJECT MANAGEMENT TAB */}
            {(activeTab === "projects" || activeTab === "flagship" || activeTab === "supporting") && (
              <div className="space-y-6">
                {/* Header & Primary Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#08080c] border border-white/[0.06] rounded-2xl p-6">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1">
                      <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                        <FolderKanban className="w-5 h-5" />
                      </div>
                      <h2 className="text-lg font-semibold text-white tracking-tight">Project Management</h2>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                      Central studio for viewing, editing, reordering, and independently configuring media previews and interactive carousels.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
                    <button
                      type="button"
                      onClick={() => setShowSectionSettings(!showSectionSettings)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                        showSectionSettings
                          ? "bg-white/10 text-white border-white/20"
                          : "bg-white/[0.03] text-zinc-300 border-white/[0.08] hover:bg-white/[0.06]"
                      }`}
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Section Headers</span>
                      {showSectionSettings ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openAddProject(projectFilter !== "supporting")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition-all shadow-md shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Project</span>
                    </button>
                  </div>
                </div>

                {/* Section Header Controls Accordion */}
                {showSectionSettings && (
                  <div className="bg-[#08080c] border border-white/[0.08] rounded-2xl p-6 space-y-5 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                      <h3 className="text-xs font-mono uppercase text-zinc-300 tracking-wider font-semibold flex items-center gap-2">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Public Portfolio Section Headings & Eyebrow Pills</span>
                      </h3>
                      <span className="text-[11px] font-mono text-zinc-500">Live on main portfolio</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Flagship Section Settings */}
                      <div className="space-y-3 p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <div className="text-[11px] font-mono uppercase text-cyan-400 font-semibold">Flagship Projects Section</div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Eyebrow Pill</label>
                          <input
                            type="text"
                            value={data.featuredProjectsPill || ""}
                            placeholder="Flagship Projects"
                            onChange={(e) => {
                              setData({ ...data, featuredProjectsPill: e.target.value });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Section Heading</label>
                          <input
                            type="text"
                            value={data.featuredProjectsHeading || ""}
                            placeholder="Work & Flagship Projects"
                            onChange={(e) => {
                              setData({ ...data, featuredProjectsHeading: e.target.value });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Section Subheading</label>
                          <textarea
                            rows={2}
                            value={data.featuredProjectsSubtitle || ""}
                            placeholder="Selected projects where I have applied product thinking, AI workflows, and growth analytics..."
                            onChange={(e) => {
                              setData({ ...data, featuredProjectsSubtitle: e.target.value });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                          />
                        </div>
                      </div>

                      {/* Supporting Section Settings */}
                      <div className="space-y-3 p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <div className="text-[11px] font-mono uppercase text-violet-400 font-semibold">Additional Projects Drawer</div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Section Heading</label>
                          <input
                            type="text"
                            value={data.supportingProjectsHeading ?? "Additional Projects & Builds"}
                            onChange={(e) => {
                              setData({ ...data, supportingProjectsHeading: e.target.value });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Expandable Button Text</label>
                          <input
                            type="text"
                            value={data.supportingProjectsButtonText ?? "Explore Additional Projects"}
                            onChange={(e) => {
                              setData({ ...data, supportingProjectsButtonText: e.target.value });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Section Context Note</label>
                          <textarea
                            rows={2}
                            value={data.supportingProjectsSubtitle ?? "Selected product prototypes, operational systems, and analytics builds across domains."}
                            onChange={(e) => {
                              setData({ ...data, supportingProjectsSubtitle: e.target.value });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Filter and Search Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#08080c] border border-white/[0.06] rounded-2xl p-4">
                  {/* Filter Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                    <button
                      type="button"
                      onClick={() => setProjectFilter("all")}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                        projectFilter === "all"
                          ? "bg-white/10 text-white font-semibold border border-white/15"
                          : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03]"
                      }`}
                    >
                      All Projects ({data.featuredProjects.length + data.supportingProjects.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setProjectFilter("featured")}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 flex items-center gap-1.5 ${
                        projectFilter === "featured"
                          ? "bg-cyan-500/15 text-cyan-300 font-semibold border border-cyan-500/30"
                          : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03]"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      <span>Flagship ({data.featuredProjects.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setProjectFilter("supporting")}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 flex items-center gap-1.5 ${
                        projectFilter === "supporting"
                          ? "bg-violet-500/15 text-violet-300 font-semibold border border-violet-500/30"
                          : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03]"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                      <span>Supporting ({data.supportingProjects.length})</span>
                    </button>
                  </div>

                  {/* Search Input */}
                  <div className="sm:w-64">
                    <input
                      type="text"
                      value={searchProjectQuery}
                      onChange={(e) => setSearchProjectQuery(e.target.value)}
                      placeholder="Search title, category, tags..."
                      className="w-full px-3 py-1.5 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400/40"
                    />
                  </div>
                </div>

                {/* Projects List */}
                <div className="space-y-4">
                  {(() => {
                    const allWithMeta: { project: Project; isFeatured: boolean; index: number }[] = [
                      ...data.featuredProjects.map((p, idx) => ({ project: p, isFeatured: true, index: idx })),
                      ...data.supportingProjects.map((p, idx) => ({ project: p, isFeatured: false, index: idx })),
                    ];

                    const filtered = allWithMeta.filter(({ project, isFeatured }) => {
                      if (projectFilter === "featured" && !isFeatured) return false;
                      if (projectFilter === "supporting" && isFeatured) return false;
                      if (searchProjectQuery.trim()) {
                        const q = searchProjectQuery.toLowerCase();
                        const matchTitle = project.title.toLowerCase().includes(q);
                        const matchCat = (project.category || "").toLowerCase().includes(q);
                        const matchDesc = (project.description || "").toLowerCase().includes(q);
                        const matchTags = (project.tags || []).some((t) => t.toLowerCase().includes(q));
                        if (!matchTitle && !matchCat && !matchDesc && !matchTags) return false;
                      }
                      return true;
                    });

                    if (filtered.length === 0) {
                      return (
                        <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-12 text-center space-y-3">
                          <FolderKanban className="w-8 h-8 text-zinc-600 mx-auto" />
                          <p className="text-sm text-zinc-400 font-medium">No projects found matching filter</p>
                          <button
                            type="button"
                            onClick={() => {
                              setProjectFilter("all");
                              setSearchProjectQuery("");
                            }}
                            className="text-xs text-cyan-400 hover:underline"
                          >
                            Reset filters
                          </button>
                        </div>
                      );
                    }

                    return filtered.map(({ project, isFeatured, index }) => {
                      const preview = project.preview;
                      const isCarousel = preview?.type === "carousel" || project.id === "dunnhumby-promotional-analytics";
                      const isGif = preview?.type === "gif" || project.id === "payment-status-recovery";
                      const isVideo = preview?.type === "video";

                      let thumbSrc = "";
                      if (isCarousel) {
                        thumbSrc =
                          preview?.views?.[0]?.src ||
                          (project.id === "dunnhumby-promotional-analytics"
                            ? "/projects/customer-segmentation-overview.png"
                            : "");
                      } else if (preview?.src) {
                        thumbSrc = preview.src;
                      } else if (project.id === "gst-anomaly-detection") {
                        thumbSrc = "/projects/gst-invoice-anomaly-dashboard.png";
                      } else if (project.id === "ewaybill-data-reliability") {
                        thumbSrc = "/projects/ewaybill-architecture-pipeline.jpg";
                      } else if (project.id === "payment-status-recovery") {
                        thumbSrc = "/Payment%20Status%20Recovery%20Walkthrough.gif";
                      }

                      return (
                        <div
                          key={project.id}
                          className="bg-[#08080c] border border-white/[0.06] hover:border-white/[0.12] transition-colors rounded-2xl p-5 sm:p-6 space-y-5"
                        >
                          {/* Card Top Row: Meta, Status, and Action Controls */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="w-6 h-6 rounded-full bg-white/[0.05] border border-white/10 text-zinc-400 font-mono text-xs flex items-center justify-center shrink-0">
                                {index + 1}
                              </span>
                              <div>
                                <h3 className="text-base font-semibold text-white tracking-tight">{project.title}</h3>
                                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                  <span className="text-[11px] font-mono text-zinc-400">{project.category}</span>
                                  <span className="text-zinc-600">•</span>
                                  {isFeatured ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                                      Flagship (Primary Grid)
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-300 border border-violet-500/20">
                                      <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                                      Supporting (Deep-Dive)
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Card Top Actions: Preview button, Edit button, Reorder, Delete */}
                            <div className="flex items-center gap-2 shrink-0 flex-wrap">
                              {/* Dedicated Manage Preview Button */}
                              <button
                                type="button"
                                onClick={() => openPreviewManager(project, isFeatured, index)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-medium transition-all"
                                title="Manage Preview Asset & Lightbox"
                              >
                                <ImageIcon className="w-3.5 h-3.5" />
                                <span>Manage Preview</span>
                              </button>

                              {/* Edit Project Button */}
                              <button
                                type="button"
                                onClick={() => openEditProject(project, isFeatured, index)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/10 text-xs font-medium transition-all"
                                title="Edit Project Details"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit Details</span>
                              </button>

                              {/* Switch Publication Status Button */}
                              <button
                                type="button"
                                onClick={() => toggleProjectStatus(index, isFeatured)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.05]"
                                title={isFeatured ? "Move to Supporting Projects" : "Promote to Flagship Projects"}
                              >
                                <SlidersHorizontal className="w-3.5 h-3.5" />
                              </button>

                              {/* Reorder Buttons */}
                              <button
                                type="button"
                                onClick={() => moveProject(index, "up", isFeatured)}
                                disabled={index === 0}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-20 disabled:hover:bg-transparent"
                                title="Move Up"
                              >
                                <ArrowUp className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveProject(index, "down", isFeatured)}
                                disabled={index === (isFeatured ? data.featuredProjects.length : data.supportingProjects.length) - 1}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-20 disabled:hover:bg-transparent"
                                title="Move Down"
                              >
                                <ArrowDown className="w-4 h-4" />
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmProject({ project, isFeatured, index })}
                                className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 ml-0.5"
                                title="Delete Project"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Card Content Grid: Thumbnail Preview + Detailed Info */}
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                            {/* Left: Thumbnail Preview with Quick Manage Overlay */}
                            <div className="lg:col-span-4">
                              <div
                                onClick={() => openPreviewManager(project, isFeatured, index)}
                                className="group relative w-full aspect-video rounded-xl bg-black border border-white/10 overflow-hidden cursor-pointer shadow-inner"
                              >
                                {thumbSrc ? (
                                  isVideo ? (
                                    <video src={thumbSrc} className="w-full h-full object-contain pointer-events-none" muted playsInline />
                                  ) : (
                                    <img src={thumbSrc} alt={project.title} className="w-full h-full object-contain pointer-events-none group-hover:scale-105 transition-transform duration-300" />
                                  )
                                ) : (
                                  <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 space-y-1 px-4 text-center">
                                    <ImageIcon className="w-7 h-7 text-cyan-400/60" />
                                    <span className="text-[10px] font-mono uppercase tracking-wider">
                                      {project.id === "propflow" || project.id === "composio-app-research"
                                        ? "UI Mockup Active · Click to Upload Screenshot"
                                        : "No Preview Configured"}
                                    </span>
                                  </div>
                                )}

                                {/* Hover Overlay */}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white">
                                  <ImageIcon className="w-4 h-4 text-cyan-400" />
                                  <span className="text-xs font-semibold">Change Preview</span>
                                </div>

                                {/* Preview Type Pill */}
                                <div className="absolute bottom-2 left-2 z-10">
                                  <span className="px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-sm border border-white/10 text-[9.5px] font-mono text-zinc-300">
                                    {isCarousel
                                      ? "Carousel (3 Views)"
                                      : isGif
                                      ? "Animated GIF"
                                      : isVideo
                                      ? "Video"
                                      : "Static Image"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Right: Narrative, Highlights, Metrics, Tags */}
                            <div className="lg:col-span-8 space-y-3.5">
                              {project.tagline && (
                                <p className="text-xs font-medium text-cyan-200/90 leading-snug">
                                  {project.tagline}
                                </p>
                              )}

                              <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2">
                                {project.description}
                              </p>

                              {/* Metrics summary */}
                              {project.metrics && project.metrics.length > 0 && (
                                <div className="flex items-center gap-2 flex-wrap">
                                  {project.metrics.map((met, mIdx) => (
                                    <div
                                      key={mIdx}
                                      className="px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.08] text-[11px] flex items-center gap-1.5"
                                    >
                                      <span className="font-semibold text-white">{met.value}</span>
                                      <span className="text-zinc-400 font-mono text-[10px]">{met.label}</span>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Highlights preview */}
                              {project.architectureHighlights && project.architectureHighlights.length > 0 && (
                                <div className="space-y-1 text-xs text-zinc-400">
                                  <div className="text-[10px] font-mono uppercase text-zinc-500 tracking-wider">Key Highlights:</div>
                                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-zinc-300">
                                    {project.architectureHighlights.slice(0, 2).map((hl, hlIdx) => (
                                      <li key={hlIdx} className="truncate">{hl}</li>
                                    ))}
                                    {project.architectureHighlights.length > 2 && (
                                      <li className="text-zinc-500 list-none text-[10px] pl-3">
                                        +{project.architectureHighlights.length - 2} more technical highlight points
                                      </li>
                                    )}
                                  </ul>
                                </div>
                              )}

                              {/* Tech tags and URLs */}
                              <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.04] flex-wrap">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {(project.tags || []).map((tag, tIdx) => (
                                    <span
                                      key={tIdx}
                                      className="px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/[0.06] text-[10px] font-mono text-zinc-400"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>

                                <div className="flex items-center gap-3 text-xs text-zinc-400">
                                  {project.githubUrl && (
                                    <a
                                      href={project.githubUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="hover:text-white flex items-center gap-1 text-[11px]"
                                    >
                                      <span>GitHub</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                  {project.liveUrl && (
                                    <a
                                      href={project.liveUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="hover:text-cyan-400 flex items-center gap-1 text-[11px]"
                                    >
                                      <span>Live</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                  {project.tableauUrl && (
                                    <a
                                      href={project.tableauUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="hover:text-blue-400 flex items-center gap-1 text-[11px]"
                                    >
                                      <span>Tableau</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {/* 4. ABOUT & NARRATIVE TAB */}
            {activeTab === "about" && (
              <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-white tracking-tight">About & Narrative</h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Editorial positioning paragraphs and the 3-step &quot;How I Think & Build&quot; operating framework.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                      Section Header Pill
                    </label>
                    <input
                      type="text"
                      value={data.about.pill}
                      onChange={(e) => {
                        setData({ ...data, about: { ...data.about, pill: e.target.value } });
                        setIsDirty(true);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={data.about.heading}
                      onChange={(e) => {
                        setData({ ...data, about: { ...data.about, heading: e.target.value } });
                        setIsDirty(true);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                    Section Subheading
                  </label>
                  <textarea
                    rows={3}
                    value={
                      data.about?.subheading ??
                      "How I break down ambiguous business and user problems into clear hypotheses, fast prototypes, and measurable outcomes."
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      setData({
                        ...data,
                        about: { ...data.about, subheading: val },
                      });
                      setIsDirty(true);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none leading-relaxed"
                  />
                  <p className="text-[10px] text-zinc-500 font-mono mt-1">
                    Editable narrative displayed directly beneath &apos;{data.about.heading}&apos; on the portfolio.
                  </p>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                    Narrative Paragraph 1
                  </label>
                  <textarea
                    rows={4}
                    value={data.about.narrativeParagraph1}
                    onChange={(e) => {
                      setData({
                        ...data,
                        about: { ...data.about, narrativeParagraph1: e.target.value },
                      });
                      setIsDirty(true);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                    Narrative Paragraph 2
                  </label>
                  <textarea
                    rows={4}
                    value={data.about.narrativeParagraph2}
                    onChange={(e) => {
                      setData({
                        ...data,
                        about: { ...data.about, narrativeParagraph2: e.target.value },
                      });
                      setIsDirty(true);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none leading-relaxed"
                  />
                </div>

                <div className="pt-4 border-t border-white/[0.06]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Framework Eyebrow Label
                      </label>
                      <input
                        type="text"
                        value={data.about.pillarsEyebrow || ""}
                        placeholder="OPERATING FRAMEWORK"
                        onChange={(e) => {
                          setData({
                            ...data,
                            about: { ...data.about, pillarsEyebrow: e.target.value },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs font-mono text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Framework Section Heading
                      </label>
                      <input
                        type="text"
                        value={data.about.pillarsHeading || ""}
                        placeholder="How I Think & Build"
                        onChange={(e) => {
                          setData({
                            ...data,
                            about: { ...data.about, pillarsHeading: e.target.value },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider mb-4">
                    3 Operating Framework Cards (How I Think & Build)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {(data.about.pillars || []).slice(0, 3).map((pillar, pilIdx) => (
                      <div
                        key={pilIdx}
                        className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.08] space-y-2.5"
                      >
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Step 0{pilIdx + 1} Title
                          </label>
                          <input
                            type="text"
                            value={pillar.title}
                            onChange={(e) => {
                              const updated = [...data.about.pillars];
                              updated[pilIdx].title = e.target.value;
                              setData({ ...data, about: { ...data.about, pillars: updated } });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Description
                          </label>
                          <textarea
                            rows={3}
                            value={pillar.description}
                            onChange={(e) => {
                              const updated = [...data.about.pillars];
                              updated[pilIdx].description = e.target.value;
                              setData({ ...data, about: { ...data.about, pillars: updated } });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. TELEMETRY & SCALE TAB */}
            {activeTab === "telemetry" && (
              <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-white tracking-tight">Evidence & Scale Telemetry</h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    The 4 quantified evidence counter cards rendered in the Evidence & Scale section.
                  </p>
                </div>

                {/* Section Header Controls */}
                <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] space-y-4">
                  <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider font-semibold">
                    Section Header & Context
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Eyebrow Pill
                      </label>
                      <input
                        type="text"
                        value={data.telemetrySection?.pill || ""}
                        placeholder="Evidence & Scale"
                        onChange={(e) => {
                          setData({
                            ...data,
                            telemetrySection: {
                              ...data.telemetrySection,
                              pill: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Section Heading
                      </label>
                      <input
                        type="text"
                        value={data.telemetrySection?.heading || ""}
                        placeholder="Audited Portfolio Telemetry & Impact"
                        onChange={(e) => {
                          setData({
                            ...data,
                            telemetrySection: {
                              ...data.telemetrySection,
                              heading: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                      Section Subheading
                    </label>
                    <textarea
                      rows={2}
                      value={data.telemetrySection?.subheading || ""}
                      placeholder="Real operational scale and product impact across business workflows, AI ecosystem audits, and multi-million transaction retail datasets."
                      onChange={(e) => {
                        setData({
                          ...data,
                          telemetrySection: {
                            ...data.telemetrySection,
                            subheading: e.target.value,
                          },
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {data.telemetry.map((tel, tIdx) => (
                    <div
                      key={tIdx}
                      className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.08] space-y-3"
                    >
                      <div className="text-xs font-mono text-blue-400 uppercase">Metric #{tIdx + 1}</div>

                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Prefix (e.g. +, $)
                          </label>
                          <input
                            type="text"
                            value={tel.prefix || ""}
                            onChange={(e) => {
                              const updated = [...data.telemetry];
                              updated[tIdx].prefix = e.target.value;
                              setData({ ...data, telemetry: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-white focus:outline-none font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            End Number
                          </label>
                          <input
                            type="number"
                            step="any"
                            value={tel.end}
                            onChange={(e) => {
                              const updated = [...data.telemetry];
                              updated[tIdx].end = parseFloat(e.target.value) || 0;
                              setData({ ...data, telemetry: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-white focus:outline-none font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Suffix (e.g. M+, +, hrs)
                          </label>
                          <input
                            type="text"
                            value={tel.suffix || ""}
                            onChange={(e) => {
                              const updated = [...data.telemetry];
                              updated[tIdx].suffix = e.target.value;
                              setData({ ...data, telemetry: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-white focus:outline-none font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                          Label
                        </label>
                        <input
                          type="text"
                          value={tel.label}
                          onChange={(e) => {
                            const updated = [...data.telemetry];
                            updated[tIdx].label = e.target.value;
                            setData({ ...data, telemetry: updated });
                            setIsDirty(true);
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                          Supporting Context
                        </label>
                        <input
                          type="text"
                          value={tel.sub}
                          onChange={(e) => {
                            const updated = [...data.telemetry];
                            updated[tIdx].sub = e.target.value;
                            setData({ ...data, telemetry: updated });
                            setIsDirty(true);
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-zinc-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. EXPERIENCE TAB */}
            {activeTab === "experience" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#08080c] border border-white/[0.06] rounded-2xl p-6">
                  <div>
                    <h2 className="text-lg font-semibold text-white tracking-tight">Work & Research Experience</h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Manage fellowship positions, roles, institutional research, summary, domains, and achievements.
                    </p>
                  </div>
                  <button
                    onClick={addExperience}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition-all shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Experience Item</span>
                  </button>
                </div>

                {/* Section Header Controls */}
                <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 space-y-4">
                  <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider font-semibold">
                    Section Header & Context
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Eyebrow Pill
                      </label>
                      <input
                        type="text"
                        value={data.experienceSection?.pill || ""}
                        placeholder="Professional Experience"
                        onChange={(e) => {
                          setData({
                            ...data,
                            experienceSection: {
                              ...data.experienceSection,
                              pill: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Section Heading
                      </label>
                      <input
                        type="text"
                        value={data.experienceSection?.heading || ""}
                        placeholder="Research & Industry Experience"
                        onChange={(e) => {
                          setData({
                            ...data,
                            experienceSection: {
                              ...data.experienceSection,
                              heading: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                      Section Subheading
                    </label>
                    <textarea
                      rows={2}
                      value={data.experienceSection?.subheading || ""}
                      placeholder="Rigorous hands-on algorithmic problem solving, electromagnetic simulation, and quantitative research."
                      onChange={(e) => {
                        setData({
                          ...data,
                          experienceSection: {
                            ...data.experienceSection,
                            subheading: e.target.value,
                          },
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  {data.experience.map((exp, eIdx) => (
                    <div
                      key={exp.id}
                      className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-4 pb-3 border-b border-white/[0.06]">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-white/[0.05] border border-white/10 text-zinc-400 font-mono text-xs flex items-center justify-center shrink-0">
                            {eIdx + 1}
                          </span>
                          <div>
                            <h3 className="text-sm font-semibold text-white">{exp.role || "Untitled Role"}</h3>
                            <span className="text-[11px] font-mono text-zinc-400">{exp.organization}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveExperience(eIdx, "up")}
                            disabled={eIdx === 0}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30"
                            title="Move Up"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveExperience(eIdx, "down")}
                            disabled={eIdx === data.experience.length - 1}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30"
                            title="Move Down"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteExperience(eIdx)}
                            disabled={data.experience.length <= 1}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-20"
                            title="Delete Experience"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                            Role Title
                          </label>
                          <input
                            type="text"
                            value={exp.role}
                            onChange={(e) => {
                              const updated = [...data.experience];
                              updated[eIdx].role = e.target.value;
                              setData({ ...data, experience: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                            Organization / Institution
                          </label>
                          <input
                            type="text"
                            value={exp.organization}
                            onChange={(e) => {
                              const updated = [...data.experience];
                              updated[eIdx].organization = e.target.value;
                              setData({ ...data, experience: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Period
                          </label>
                          <input
                            type="text"
                            value={exp.period}
                            onChange={(e) => {
                              const updated = [...data.experience];
                              updated[eIdx].period = e.target.value;
                              setData({ ...data, experience: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Location
                          </label>
                          <input
                            type="text"
                            value={exp.location}
                            onChange={(e) => {
                              const updated = [...data.experience];
                              updated[eIdx].location = e.target.value;
                              setData({ ...data, experience: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Program / Track
                          </label>
                          <input
                            type="text"
                            value={exp.program}
                            onChange={(e) => {
                              const updated = [...data.experience];
                              updated[eIdx].program = e.target.value;
                              setData({ ...data, experience: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                          Executive Summary
                        </label>
                        <textarea
                          rows={3}
                          value={exp.summary}
                          onChange={(e) => {
                            const updated = [...data.experience];
                            updated[eIdx].summary = e.target.value;
                            setData({ ...data, experience: updated });
                            setIsDirty(true);
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                          Technologies & Tools (Comma-separated)
                        </label>
                        <input
                          type="text"
                          value={(exp.tags || []).join(", ")}
                          onChange={(e) => {
                            const updated = [...data.experience];
                            updated[eIdx].tags = e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean);
                            setData({ ...data, experience: updated });
                            setIsDirty(true);
                          }}
                          placeholder="e.g. MATLAB, CST Studio Suite, Signal Processing"
                          className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                        />
                      </div>

                      {/* Research Areas / Focus Blocks */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-[11px] font-mono text-zinc-400 uppercase">
                            Research Areas & Focus Blocks (Cards)
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...data.experience];
                              updated[eIdx].researchAreas = [
                                ...(updated[eIdx].researchAreas || []),
                                {
                                  id: `ra-${Date.now()}`,
                                  title: "NEW RESEARCH FOCUS",
                                  highlight: "Key Focus Area",
                                  description: "Detailed description of research methods and deliverables.",
                                },
                              ];
                              setData({ ...data, experience: updated });
                              setIsDirty(true);
                            }}
                            className="text-[10px] font-mono text-blue-400 hover:text-blue-300 flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add Research Area
                          </button>
                        </div>
                        <div className="space-y-3">
                          {(exp.researchAreas || []).map((area, raIdx) => (
                            <div
                              key={area.id || raIdx}
                              className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2 relative"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-mono text-zinc-500">Area 0{raIdx + 1}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...data.experience];
                                    updated[eIdx].researchAreas = updated[eIdx].researchAreas.filter((_, i) => i !== raIdx);
                                    setData({ ...data, experience: updated });
                                    setIsDirty(true);
                                  }}
                                  disabled={exp.researchAreas.length <= 1}
                                  className="p-1 text-zinc-500 hover:text-red-400 disabled:opacity-20"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <input
                                type="text"
                                value={area.title}
                                placeholder="Area Title"
                                onChange={(e) => {
                                  const updated = [...data.experience];
                                  updated[eIdx].researchAreas[raIdx].title = e.target.value;
                                  setData({ ...data, experience: updated });
                                  setIsDirty(true);
                                }}
                                className="w-full px-2.5 py-1 rounded bg-white/[0.03] border border-white/10 text-xs font-semibold text-white focus:outline-none uppercase font-mono"
                              />
                              <textarea
                                rows={2}
                                value={area.description}
                                placeholder="Detailed description of research methodology and outcomes"
                                onChange={(e) => {
                                  const updated = [...data.experience];
                                  updated[eIdx].researchAreas[raIdx].description = e.target.value;
                                  setData({ ...data, experience: updated });
                                  setIsDirty(true);
                                }}
                                className="w-full px-2.5 py-1 rounded bg-white/[0.03] border border-white/10 text-xs text-zinc-300 focus:outline-none"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-[11px] font-mono text-zinc-400 uppercase">
                            Key Highlights & Achievements (Bullets)
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...data.experience];
                              updated[eIdx].highlights = [
                                ...(updated[eIdx].highlights || []),
                                "New research or technical milestone",
                              ];
                              setData({ ...data, experience: updated });
                              setIsDirty(true);
                            }}
                            className="text-[10px] font-mono text-blue-400 hover:text-blue-300 flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add Highlight Bullet
                          </button>
                        </div>
                        <div className="space-y-2">
                          {(exp.highlights || []).map((hl, hlIdx) => (
                            <div key={hlIdx} className="flex items-center gap-2">
                              <span className="text-zinc-600 text-xs">•</span>
                              <input
                                type="text"
                                value={hl}
                                onChange={(e) => {
                                  const updated = [...data.experience];
                                  updated[eIdx].highlights[hlIdx] = e.target.value;
                                  setData({ ...data, experience: updated });
                                  setIsDirty(true);
                                }}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = [...data.experience];
                                  updated[eIdx].highlights = updated[eIdx].highlights.filter(
                                    (_, i) => i !== hlIdx
                                  );
                                  setData({ ...data, experience: updated });
                                  setIsDirty(true);
                                }}
                                className="p-1 text-zinc-500 hover:text-red-400"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Research Outcomes / Metric Counters */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-white/[0.06]">
                          <label className="text-[11px] font-mono text-zinc-400 uppercase font-semibold">
                            Research Outcomes & Metrics (Counters)
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...data.experience];
                              updated[eIdx].outcomes = [
                                ...(updated[eIdx].outcomes || []),
                                {
                                  value: "10K+",
                                  label: "New Metric",
                                  sub: "Outcome context description",
                                },
                              ];
                              setData({ ...data, experience: updated });
                              setIsDirty(true);
                            }}
                            className="text-[10px] font-mono text-blue-400 hover:text-blue-300 flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add Outcome Metric
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {(exp.outcomes || []).map((outc, oIdx) => (
                            <div
                              key={oIdx}
                              className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2 relative"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono text-zinc-500">Metric 0{oIdx + 1}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...data.experience];
                                    updated[eIdx].outcomes = updated[eIdx].outcomes.filter((_, i) => i !== oIdx);
                                    setData({ ...data, experience: updated });
                                    setIsDirty(true);
                                  }}
                                  disabled={exp.outcomes.length <= 1}
                                  className="p-1 text-zinc-500 hover:text-red-400 disabled:opacity-20"
                                  title="Delete Metric"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div>
                                <label className="text-[9px] font-mono text-zinc-500 uppercase block mb-0.5">Value (Display)</label>
                                <input
                                  type="text"
                                  value={outc.value}
                                  placeholder="e.g. 20K+, 66% → 80%, 4"
                                  onChange={(e) => {
                                    const updated = [...data.experience];
                                    updated[eIdx].outcomes[oIdx].value = e.target.value;
                                    setData({ ...data, experience: updated });
                                    setIsDirty(true);
                                  }}
                                  className="w-full px-2.5 py-1 rounded bg-white/[0.03] border border-white/10 text-xs font-bold text-white focus:outline-none font-mono"
                                />
                              </div>
                              <div>
                                <label className="text-[9px] font-mono text-zinc-500 uppercase block mb-0.5">Label</label>
                                <input
                                  type="text"
                                  value={outc.label}
                                  placeholder="e.g. RFID Signatures Processed"
                                  onChange={(e) => {
                                    const updated = [...data.experience];
                                    updated[eIdx].outcomes[oIdx].label = e.target.value;
                                    setData({ ...data, experience: updated });
                                    setIsDirty(true);
                                  }}
                                  className="w-full px-2.5 py-1 rounded bg-white/[0.03] border border-white/10 text-xs text-zinc-200 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="text-[9px] font-mono text-zinc-500 uppercase block mb-0.5">Subtitle</label>
                                <input
                                  type="text"
                                  value={outc.sub}
                                  placeholder="e.g. Converted simulation outputs..."
                                  onChange={(e) => {
                                    const updated = [...data.experience];
                                    updated[eIdx].outcomes[oIdx].sub = e.target.value;
                                    setData({ ...data, experience: updated });
                                    setIsDirty(true);
                                  }}
                                  className="w-full px-2.5 py-1 rounded bg-white/[0.03] border border-white/10 text-xs text-zinc-400 focus:outline-none"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. EDUCATION TAB */}
            {activeTab === "education" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#08080c] border border-white/[0.06] rounded-2xl p-6">
                  <div>
                    <h2 className="text-lg font-semibold text-white tracking-tight">Academic Education & Degrees</h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Manage university degree credentials, graduation periods, locations, and academic context narratives.
                    </p>
                  </div>
                  <button
                    onClick={addEducationItem}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition-all shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Degree / Program</span>
                  </button>
                </div>

                {/* Section Header Controls */}
                <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 space-y-4">
                  <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider font-semibold">
                    Section Header & Context
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Eyebrow Pill
                      </label>
                      <input
                        type="text"
                        value={data.educationSection?.pill || ""}
                        placeholder="Academic Foundation"
                        onChange={(e) => {
                          setData({
                            ...data,
                            educationSection: {
                              ...data.educationSection,
                              pill: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Section Heading
                      </label>
                      <input
                        type="text"
                        value={data.educationSection?.heading || ""}
                        placeholder="Education"
                        onChange={(e) => {
                          setData({
                            ...data,
                            educationSection: {
                              ...data.educationSection,
                              heading: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                      Section Subheading
                    </label>
                    <textarea
                      rows={2}
                      value={data.educationSection?.subheading || ""}
                      placeholder="Quantitative grounding in mathematical analysis, systems thinking, and structured problem-solving."
                      onChange={(e) => {
                        setData({
                          ...data,
                          educationSection: {
                            ...data.educationSection,
                            subheading: e.target.value,
                          },
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  {getEducationList().map((edu, edIdx) => (
                    <div
                      key={edIdx}
                      className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-4 pb-3 border-b border-white/[0.06]">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-white/[0.05] border border-white/10 text-zinc-400 font-mono text-xs flex items-center justify-center shrink-0">
                            {edIdx + 1}
                          </span>
                          <div>
                            <h3 className="text-sm font-semibold text-white">{edu.degree || "Untitled Degree"}</h3>
                            <span className="text-[11px] font-mono text-zinc-400">{edu.institution}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveEducationItem(edIdx, "up")}
                            disabled={edIdx === 0}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30"
                            title="Move Up"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveEducationItem(edIdx, "down")}
                            disabled={edIdx === getEducationList().length - 1}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30"
                            title="Move Down"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEducationItem(edIdx)}
                            disabled={getEducationList().length <= 1}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-20"
                            title="Delete Degree"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                            Degree Title
                          </label>
                          <input
                            type="text"
                            value={edu.degree}
                            onChange={(e) => {
                              const updated = [...getEducationList()];
                              updated[edIdx] = { ...updated[edIdx], degree: e.target.value };
                              updateEducationList(updated);
                            }}
                            className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                            Institution / University
                          </label>
                          <input
                            type="text"
                            value={edu.institution}
                            onChange={(e) => {
                              const updated = [...getEducationList()];
                              updated[edIdx] = { ...updated[edIdx], institution: e.target.value };
                              updateEducationList(updated);
                            }}
                            className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Graduation Period
                          </label>
                          <input
                            type="text"
                            value={edu.period}
                            onChange={(e) => {
                              const updated = [...getEducationList()];
                              updated[edIdx] = { ...updated[edIdx], period: e.target.value };
                              updateEducationList(updated);
                            }}
                            className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Campus Location
                          </label>
                          <input
                            type="text"
                            value={edu.location}
                            onChange={(e) => {
                              const updated = [...getEducationList()];
                              updated[edIdx] = { ...updated[edIdx], location: e.target.value };
                              updateEducationList(updated);
                            }}
                            className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                          Academic Framing & Technical Context
                        </label>
                        <textarea
                          rows={3}
                          value={edu.framing}
                          onChange={(e) => {
                            const updated = [...getEducationList()];
                            updated[edIdx] = { ...updated[edIdx], framing: e.target.value };
                            updateEducationList(updated);
                          }}
                          className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none leading-relaxed"
                        />
                      </div>

                      {/* Academic Foundations & Coursework Tags */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-mono text-zinc-400 uppercase">
                            Academic Foundations & Coursework Tags (Comma-separated)
                          </label>
                          <span className="text-[10px] font-mono text-zinc-500">
                            {(edu.coursework || []).length} Tags
                          </span>
                        </div>
                        <textarea
                          rows={2}
                          value={(edu.coursework || []).join(", ")}
                          onChange={(e) => {
                            const updated = [...getEducationList()];
                            updated[edIdx] = {
                              ...updated[edIdx],
                              coursework: e.target.value
                                .split(",")
                                .map((t) => t.trim())
                                .filter(Boolean),
                            };
                            updateEducationList(updated);
                          }}
                          placeholder="e.g. Probability & Stochastic Processes, Mathematical Modeling & Optimization, Statistical Analysis"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono leading-relaxed"
                        />
                        {/* Live Tag Chips Preview */}
                        {(edu.coursework || []).length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {edu.coursework.map((tag, tIdx) => (
                              <span
                                key={tIdx}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-white/[0.04] border border-white/10 text-zinc-300"
                              >
                                {tag}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...getEducationList()];
                                    updated[edIdx] = {
                                      ...updated[edIdx],
                                      coursework: updated[edIdx].coursework.filter((_, i) => i !== tIdx),
                                    };
                                    updateEducationList(updated);
                                  }}
                                  className="text-zinc-500 hover:text-red-400 ml-0.5"
                                  title="Remove tag"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Transferable Skill Pillars / Highlight Cards */}
                      <div>
                        <div className="flex items-center justify-between mb-2 pb-1 border-b border-white/[0.06]">
                          <label className="text-[11px] font-mono text-zinc-400 uppercase font-semibold">
                            Transferable Skill Highlight Cards
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...getEducationList()];
                              updated[edIdx] = {
                                ...updated[edIdx],
                                focusAreas: [
                                  ...(updated[edIdx].focusAreas || [
                                    {
                                      title: "Quantitative Reasoning",
                                      desc: "Applying mathematical and statistical thinking to evaluate problems and interpret results.",
                                    },
                                    {
                                      title: "Analytical Problem-Solving",
                                      desc: "Breaking complex problems into structured steps and evaluating possible solutions.",
                                    },
                                    {
                                      title: "Research & Validation",
                                      desc: "Testing assumptions, comparing results, and investigating discrepancies to improve analytical reliability.",
                                    },
                                  ]),
                                  {
                                    title: "New Skill Pillar",
                                    desc: "Description of analytical capability or methodology.",
                                  },
                                ],
                              };
                              updateEducationList(updated);
                            }}
                            className="text-[10px] font-mono text-blue-400 hover:text-blue-300 flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add Highlight Card
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {(edu.focusAreas || [
                            {
                              title: "Quantitative Reasoning",
                              desc: "Applying mathematical and statistical thinking to evaluate problems and interpret results.",
                            },
                            {
                              title: "Analytical Problem-Solving",
                              desc: "Breaking complex problems into structured steps and evaluating possible solutions.",
                            },
                            {
                              title: "Research & Validation",
                              desc: "Testing assumptions, comparing results, and investigating discrepancies to improve analytical reliability.",
                            },
                          ]).map((area, fIdx, arr) => (
                            <div
                              key={fIdx}
                              className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2 relative"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono text-zinc-500">Card #{fIdx + 1}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...getEducationList()];
                                    const currentAreas = updated[edIdx].focusAreas || arr;
                                    updated[edIdx] = {
                                      ...updated[edIdx],
                                      focusAreas: currentAreas.filter((_, i) => i !== fIdx),
                                    };
                                    updateEducationList(updated);
                                  }}
                                  disabled={arr.length <= 1}
                                  className="p-1 text-zinc-500 hover:text-red-400 disabled:opacity-20"
                                  title="Delete Card"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <input
                                type="text"
                                value={area.title}
                                placeholder="Card Title"
                                onChange={(e) => {
                                  const updated = [...getEducationList()];
                                  const currentAreas = [...(updated[edIdx].focusAreas || arr)];
                                  currentAreas[fIdx] = { ...currentAreas[fIdx], title: e.target.value };
                                  updated[edIdx] = { ...updated[edIdx], focusAreas: currentAreas };
                                  updateEducationList(updated);
                                }}
                                className="w-full px-2.5 py-1 rounded bg-white/[0.03] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                              />
                              <textarea
                                rows={2}
                                value={area.desc}
                                placeholder="Card Description"
                                onChange={(e) => {
                                  const updated = [...getEducationList()];
                                  const currentAreas = [...(updated[edIdx].focusAreas || arr)];
                                  currentAreas[fIdx] = { ...currentAreas[fIdx], desc: e.target.value };
                                  updated[edIdx] = { ...updated[edIdx], focusAreas: currentAreas };
                                  updateEducationList(updated);
                                }}
                                className="w-full px-2.5 py-1 rounded bg-white/[0.03] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 8. SKILLS & INTERESTS TAB */}
            {activeTab === "skills" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#08080c] border border-white/[0.06] rounded-2xl p-6">
                  <div>
                    <h2 className="text-lg font-semibold text-white tracking-tight">Skills & Domains of Interest</h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Manage technical skill categories, specialized tooling, and areas of interest chips.
                    </p>
                  </div>
                  <button
                    onClick={addSkillGroup}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition-all shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Skill Category</span>
                  </button>
                </div>

                {/* Section Header Controls */}
                <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 space-y-4">
                  <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider font-semibold">
                    Section Header & Context
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Eyebrow Pill
                      </label>
                      <input
                        type="text"
                        value={data.skillsSection?.pill || ""}
                        placeholder="Capabilities & Stack"
                        onChange={(e) => {
                          setData({
                            ...data,
                            skillsSection: {
                              ...data.skillsSection,
                              pill: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Section Heading
                      </label>
                      <input
                        type="text"
                        value={data.skillsSection?.heading || ""}
                        placeholder="Skills & Capabilities"
                        onChange={(e) => {
                          setData({
                            ...data,
                            skillsSection: {
                              ...data.skillsSection,
                              heading: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                      Section Subheading
                    </label>
                    <textarea
                      rows={2}
                      value={data.skillsSection?.subheading || ""}
                      placeholder="Cross-functional toolkit spanning product execution, AI-native workflows, rapid prototyping, and growth analytics."
                      onChange={(e) => {
                        setData({
                          ...data,
                          skillsSection: {
                            ...data.skillsSection,
                            subheading: e.target.value,
                          },
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider">
                    Core Technical Skill Categories
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {data.skillGroups.map((grp, gIdx) => (
                      <div
                        key={gIdx}
                        className="p-5 rounded-2xl bg-[#08080c] border border-white/[0.08] space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3 pb-2 border-b border-white/[0.06]">
                          <span className="text-xs font-mono font-semibold text-blue-400 uppercase">
                            Category #{gIdx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveSkillGroup(gIdx, "up")}
                              disabled={gIdx === 0}
                              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSkillGroup(gIdx, "down")}
                              disabled={gIdx === data.skillGroups.length - 1}
                              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSkillGroup(gIdx)}
                              disabled={data.skillGroups.length <= 1}
                              className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-20"
                              title="Delete Category"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Category Name
                          </label>
                          <input
                            type="text"
                            value={grp.name}
                            onChange={(e) => {
                              const updated = [...data.skillGroups];
                              updated[gIdx].name = e.target.value;
                              setData({ ...data, skillGroups: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs font-semibold text-white focus:outline-none font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Description
                          </label>
                          <input
                            type="text"
                            value={grp.description}
                            onChange={(e) => {
                              const updated = [...data.skillGroups];
                              updated[gIdx].description = e.target.value;
                              setData({ ...data, skillGroups: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-zinc-300 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Skills List (Comma-separated)
                          </label>
                          <textarea
                            rows={3}
                            value={grp.skills.join(", ")}
                            onChange={(e) => {
                              const updated = [...data.skillGroups];
                              updated[gIdx].skills = e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean);
                              setData({ ...data, skillGroups: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 space-y-4">
                  <div>
                    <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider font-semibold mb-1">
                      Domain Alignment & Areas of Interest
                    </h3>
                    <p className="text-xs text-zinc-500 mb-3">
                      Focus areas displayed as interactive chips on the portfolio and under the domain alignment highlight.
                    </p>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                      Domain Alignment Supporting Description / Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={
                        data.areasOfInterestSubtitle ||
                        "Focus areas spanning product execution, analytical problem-solving, risk evaluation, and operational improvement."
                      }
                      onChange={(e) => {
                        setData({
                          ...data,
                          areasOfInterestSubtitle: e.target.value,
                        });
                        setIsDirty(true);
                      }}
                      placeholder="Focus areas spanning product execution, analytical problem-solving, risk evaluation, and operational improvement."
                      className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-mono text-zinc-500 uppercase">
                        Areas of Interest Tags (Comma-separated)
                      </label>
                      <span className="text-[10px] font-mono text-zinc-500">
                        {data.areasOfInterest.length} Tags
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={data.areasOfInterest.join(", ")}
                      onChange={(e) => {
                        setData({
                          ...data,
                          areasOfInterest: e.target.value
                            .split(",")
                            .map((a) => a.trim())
                            .filter(Boolean),
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none leading-relaxed font-mono text-xs"
                    />
                    {data.areasOfInterest.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {data.areasOfInterest.map((interest, iIdx) => (
                          <span
                            key={iIdx}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-white/[0.04] border border-white/10 text-zinc-300"
                          >
                            {interest}
                            <button
                              type="button"
                              onClick={() => {
                                setData({
                                  ...data,
                                  areasOfInterest: data.areasOfInterest.filter((_, i) => i !== iIdx),
                                });
                                setIsDirty(true);
                              }}
                              className="text-zinc-500 hover:text-red-400 ml-0.5"
                              title="Remove tag"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 9. CREDENTIALS & ACHIEVEMENTS TAB */}
            {activeTab === "credentials" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#08080c] border border-white/[0.06] rounded-2xl p-6">
                  <div>
                    <h2 className="text-lg font-semibold text-white tracking-tight">Credentials & Honors</h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Manage industry certifications, tracks, credentials, and competitive hackathon milestones.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={addCertCategory}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition-all shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Cert Category</span>
                    </button>
                    <button
                      onClick={addAchievement}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-white transition-all shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5 text-amber-400" />
                      <span>Add Achievement</span>
                    </button>
                  </div>
                </div>

                {/* Section Header Controls */}
                <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 space-y-4">
                  <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider font-semibold">
                    Section Header & Context
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Eyebrow Pill
                      </label>
                      <input
                        type="text"
                        value={data.credentialsSection?.pill || ""}
                        placeholder="Verified Qualifications & Honors"
                        onChange={(e) => {
                          setData({
                            ...data,
                            credentialsSection: {
                              ...data.credentialsSection,
                              pill: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                        Section Heading
                      </label>
                      <input
                        type="text"
                        value={data.credentialsSection?.heading || ""}
                        placeholder="Credentials & Achievements"
                        onChange={(e) => {
                          setData({
                            ...data,
                            credentialsSection: {
                              ...data.credentialsSection,
                              heading: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                      Section Subheading
                    </label>
                    <textarea
                      rows={2}
                      value={data.credentialsSection?.subheading || ""}
                      placeholder="Selective industry credentials reinforcing cloud architectures, relational querying, and competitive engineering milestones."
                      onChange={(e) => {
                        setData({
                          ...data,
                          credentialsSection: {
                            ...data.credentialsSection,
                            subheading: e.target.value,
                          },
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-zinc-300 focus:outline-none leading-relaxed"
                    />
                  </div>
                </div>

                {/* Certifications Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider">
                      Certifications & Professional Credentials
                    </h3>
                  </div>

                  {data.certifications.map((cat, cIdx) => (
                    <div
                      key={cIdx}
                      className="p-5 rounded-2xl bg-[#08080c] border border-white/[0.08] space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.06]">
                        <div className="flex-1 max-w-md">
                          <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                            Track Category Title
                          </label>
                          <input
                            type="text"
                            value={cat.category}
                            onChange={(e) => {
                              const updated = [...data.certifications];
                              updated[cIdx].category = e.target.value;
                              setData({ ...data, certifications: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs font-semibold text-blue-400 focus:outline-none font-mono"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => addCertItem(cIdx)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/20 text-xs font-medium transition-all"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add Cert</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => moveCertCategory(cIdx, "up")}
                            disabled={cIdx === 0}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30"
                            title="Move Category Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveCertCategory(cIdx, "down")}
                            disabled={cIdx === data.certifications.length - 1}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30"
                            title="Move Category Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCertCategory(cIdx)}
                            disabled={data.certifications.length <= 1}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-20"
                            title="Delete Category"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {cat.items.map((it, itIdx) => (
                          <div
                            key={itIdx}
                            className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2.5 relative group"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-mono text-zinc-500">#{itIdx + 1}</span>
                              <button
                                type="button"
                                onClick={() => deleteCertItem(cIdx, itIdx)}
                                disabled={cat.items.length <= 1}
                                className="p-1 text-zinc-500 hover:text-red-400 disabled:opacity-20"
                                title="Delete Certificate"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <input
                              type="text"
                              value={it.name}
                              placeholder="Certificate name"
                              onChange={(e) => {
                                const updated = [...data.certifications];
                                updated[cIdx].items[itIdx].name = e.target.value;
                                setData({ ...data, certifications: updated });
                                setIsDirty(true);
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={it.issuer}
                                placeholder="Issuer (e.g. AWS)"
                                onChange={(e) => {
                                  const updated = [...data.certifications];
                                  updated[cIdx].items[itIdx].issuer = e.target.value;
                                  setData({ ...data, certifications: updated });
                                  setIsDirty(true);
                                }}
                                className="w-full px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/10 text-[11px] text-zinc-300 focus:outline-none"
                              />
                              <input
                                type="text"
                                value={it.year}
                                placeholder="Year"
                                onChange={(e) => {
                                  const updated = [...data.certifications];
                                  updated[cIdx].items[itIdx].year = e.target.value;
                                  setData({ ...data, certifications: updated });
                                  setIsDirty(true);
                                }}
                                className="w-full px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/10 text-[11px] text-zinc-300 focus:outline-none font-mono"
                              />
                            </div>
                            <input
                              type="text"
                              value={it.highlight || ""}
                              placeholder="Highlight note (e.g. Top Percentile)"
                              onChange={(e) => {
                                const updated = [...data.certifications];
                                updated[cIdx].items[itIdx].highlight = e.target.value;
                                setData({ ...data, certifications: updated });
                                setIsDirty(true);
                              }}
                              className="w-full px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/10 text-[10px] text-zinc-400 focus:outline-none"
                            />
                            <input
                              type="url"
                              value={it.verifyUrl || ""}
                              placeholder="Verification URL (optional)"
                              onChange={(e) => {
                                const updated = [...data.certifications];
                                updated[cIdx].items[itIdx].verifyUrl = e.target.value;
                                setData({ ...data, certifications: updated });
                                setIsDirty(true);
                              }}
                              className="w-full px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/10 text-[10px] text-zinc-500 focus:outline-none font-mono"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Achievements Section */}
                <div className="space-y-4 pt-4 border-t border-white/[0.06]">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider">
                      Competitive Achievements & Hackathons
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {data.achievements.map((ach, aIdx) => (
                      <div
                        key={ach.id}
                        className="p-5 rounded-2xl bg-[#08080c] border border-white/[0.08] space-y-3"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                          <span className="text-xs font-mono font-semibold text-amber-400">
                            Milestone #{aIdx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveAchievement(aIdx, "up")}
                              disabled={aIdx === 0}
                              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveAchievement(aIdx, "down")}
                              disabled={aIdx === data.achievements.length - 1}
                              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteAchievement(aIdx)}
                              disabled={data.achievements.length <= 1}
                              className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-20"
                              title="Delete Achievement"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="text"
                            value={ach.title}
                            placeholder="Title"
                            onChange={(e) => {
                              const updated = [...data.achievements];
                              updated[aIdx].title = e.target.value;
                              setData({ ...data, achievements: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                          />
                          <input
                            type="text"
                            value={ach.badge}
                            placeholder="Badge label"
                            onChange={(e) => {
                              const updated = [...data.achievements];
                              updated[aIdx].badge = e.target.value;
                              setData({ ...data, achievements: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-amber-300 focus:outline-none font-mono"
                          />
                          <input
                            type="text"
                            value={ach.year}
                            placeholder="Year"
                            onChange={(e) => {
                              const updated = [...data.achievements];
                              updated[aIdx].year = e.target.value;
                              setData({ ...data, achievements: updated });
                              setIsDirty(true);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-zinc-400 focus:outline-none font-mono"
                          />
                        </div>

                        <textarea
                          rows={2}
                          value={ach.description}
                          placeholder="Description narrative"
                          onChange={(e) => {
                            const updated = [...data.achievements];
                            updated[aIdx].description = e.target.value;
                            setData({ ...data, achievements: updated });
                            setIsDirty(true);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-zinc-300 focus:outline-none"
                        />

                        <input
                          type="text"
                          value={ach.impactMetrics || ""}
                          placeholder="Impact metrics (e.g. 50+ Global Teams)"
                          onChange={(e) => {
                            const updated = [...data.achievements];
                            updated[aIdx].impactMetrics = e.target.value;
                            setData({ ...data, achievements: updated });
                            setIsDirty(true);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-zinc-400 focus:outline-none font-mono"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 10. CONTACT & INQUIRIES TAB */}
            {activeTab === "contact" && (
              <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-white tracking-tight">Contact & Inquiries Section</h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Configure the public contact call-to-action, section heading, supporting copy, and resume request card.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider block mb-1.5">
                      Section Pill Label
                    </label>
                    <input
                      type="text"
                      value={data.contactSection?.pill ?? "Get in Touch"}
                      onChange={(e) => {
                        setData({
                          ...data,
                          contactSection: {
                            pill: e.target.value,
                            heading: data.contactSection?.heading ?? "Start a Conversation",
                            subheading: data.contactSection?.subheading ?? "",
                            resumeCardTitle: data.contactSection?.resumeCardTitle ?? "",
                            resumeCardDescription: data.contactSection?.resumeCardDescription ?? "",
                            resumeButtonText: data.contactSection?.resumeButtonText ?? "",
                          },
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider block mb-1.5">
                      Section Main Heading
                    </label>
                    <input
                      type="text"
                      value={data.contactSection?.heading ?? "Start a Conversation"}
                      onChange={(e) => {
                        setData({
                          ...data,
                          contactSection: {
                            pill: data.contactSection?.pill ?? "Get in Touch",
                            heading: e.target.value,
                            subheading: data.contactSection?.subheading ?? "",
                            resumeCardTitle: data.contactSection?.resumeCardTitle ?? "",
                            resumeCardDescription: data.contactSection?.resumeCardDescription ?? "",
                            resumeButtonText: data.contactSection?.resumeButtonText ?? "",
                          },
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider block mb-1.5">
                    Supporting Subheading / Callout Narrative
                  </label>
                  <textarea
                    rows={2}
                    value={
                      data.contactSection?.subheading ??
                      "Open to analytics, risk, product, operations, and data-focused opportunities. Reach out directly or send a message."
                    }
                    onChange={(e) => {
                      setData({
                        ...data,
                        contactSection: {
                          pill: data.contactSection?.pill ?? "Get in Touch",
                          heading: data.contactSection?.heading ?? "Start a Conversation",
                          subheading: e.target.value,
                          resumeCardTitle: data.contactSection?.resumeCardTitle ?? "",
                          resumeCardDescription: data.contactSection?.resumeCardDescription ?? "",
                          resumeButtonText: data.contactSection?.resumeButtonText ?? "",
                        },
                      });
                      setIsDirty(true);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none leading-relaxed"
                  />
                </div>

                {/* Resume Request Card Configuration */}
                <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase text-zinc-300 tracking-wider font-semibold">
                      Official Résumé Request Card
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                        Card Title
                      </label>
                      <input
                        type="text"
                        value={data.contactSection?.resumeCardTitle ?? "Need an Official Résumé?"}
                        onChange={(e) => {
                          setData({
                            ...data,
                            contactSection: {
                              pill: data.contactSection?.pill ?? "Get in Touch",
                              heading: data.contactSection?.heading ?? "Start a Conversation",
                              subheading: data.contactSection?.subheading ?? "",
                              resumeCardTitle: e.target.value,
                              resumeCardDescription: data.contactSection?.resumeCardDescription ?? "",
                              resumeButtonText: data.contactSection?.resumeButtonText ?? "",
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-semibold"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                        Button Action Label
                      </label>
                      <input
                        type="text"
                        value={data.contactSection?.resumeButtonText ?? "Request Résumé Form"}
                        onChange={(e) => {
                          setData({
                            ...data,
                            contactSection: {
                              pill: data.contactSection?.pill ?? "Get in Touch",
                              heading: data.contactSection?.heading ?? "Start a Conversation",
                              subheading: data.contactSection?.subheading ?? "",
                              resumeCardTitle: data.contactSection?.resumeCardTitle ?? "",
                              resumeCardDescription: data.contactSection?.resumeCardDescription ?? "",
                              resumeButtonText: e.target.value,
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                      Card Explanatory Description
                    </label>
                    <textarea
                      rows={2}
                      value={
                        data.contactSection?.resumeCardDescription ??
                        "To provide tailored versions aligned with specific role requirements, resumes are shared directly upon verified request."
                      }
                      onChange={(e) => {
                        setData({
                          ...data,
                          contactSection: {
                            pill: data.contactSection?.pill ?? "Get in Touch",
                            heading: data.contactSection?.heading ?? "Start a Conversation",
                            subheading: data.contactSection?.subheading ?? "",
                            resumeCardTitle: data.contactSection?.resumeCardTitle ?? "",
                            resumeCardDescription: e.target.value,
                            resumeButtonText: data.contactSection?.resumeButtonText ?? "",
                          },
                        });
                        setIsDirty(true);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none leading-relaxed"
                    />
                  </div>
                </div>

                {/* Direct Contact Coordinates */}
                <div className="pt-4 border-t border-white/[0.06]">
                  <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider mb-4">
                    Direct Contact Coordinates (Syncs with Global Profile)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={data.personalInfo.contact.email}
                        onChange={(e) => {
                          setData({
                            ...data,
                            personalInfo: {
                              ...data.personalInfo,
                              contact: { ...data.personalInfo.contact, email: e.target.value },
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="text"
                        value={data.personalInfo.contact.phone}
                        onChange={(e) => {
                          setData({
                            ...data,
                            personalInfo: {
                              ...data.personalInfo,
                              contact: { ...data.personalInfo.contact, phone: e.target.value },
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                        Location / Timezone
                      </label>
                      <input
                        type="text"
                        value={data.personalInfo.contact.location}
                        onChange={(e) => {
                          setData({
                            ...data,
                            personalInfo: {
                              ...data.personalInfo,
                              contact: { ...data.personalInfo.contact, location: e.target.value },
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-zinc-500 uppercase block mb-1">
                        LinkedIn Profile
                      </label>
                      <input
                        type="url"
                        value={data.personalInfo.contact.linkedin}
                        onChange={(e) => {
                          setData({
                            ...data,
                            personalInfo: {
                              ...data.personalInfo,
                              contact: { ...data.personalInfo.contact, linkedin: e.target.value },
                            },
                          });
                          setIsDirty(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-sm text-white focus:outline-none font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 10. SETTINGS & BACKUPS TAB */}
            {activeTab === "settings" && (
              <div className="space-y-6">
                {/* Security Card */}
                <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 sm:p-8 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                      <KeyRound className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-white">Password & Security</h2>
                      <p className="text-xs text-zinc-400">
                        Admin sessions are protected with PBKDF2 salting and timing-safe authentication.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-white transition-all"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-blue-400" />
                    <span>Change Admin Password</span>
                  </button>
                </div>

                {/* Backups & Persistence Card */}
                <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 sm:p-8 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                      <Download className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-white">Backup & Portability</h2>
                      <p className="text-xs text-zinc-400">
                        Download full portfolio JSON backups or restore a previous snapshot at any time.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={handleExportBackup}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition-all shadow-md"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download JSON Backup</span>
                    </button>

                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-white transition-all"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Import JSON Backup</span>
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImportBackup}
                      accept=".json"
                      className="hidden"
                    />
                  </div>
                </div>

                {/* GitHub Cloud Sync Card */}
                <div className="bg-[#08080c] border border-white/[0.06] rounded-2xl p-6 sm:p-8 space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                        <FolderKanban className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-semibold text-white">Permanent GitHub Cloud Sync</h2>
                          {gitHubStatus.valid ? (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              Active
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              Disconnected
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Automatically commits content changes directly to <code className="text-zinc-300 font-mono text-[11px]">Saksham3124/Portfolio</code> on GitHub, triggering Vercel to redeploy permanently across all devices.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider block mb-1.5">
                        GitHub Personal Access Token (PAT)
                      </label>
                      <div className="relative">
                        <input
                          type={showTokenInput ? "text" : "password"}
                          value={gitHubToken}
                          onChange={(e) => {
                            setGitHubToken(e.target.value);
                            setGitHubStatus({ tested: false });
                          }}
                          placeholder="ghp_xxxxxxxxxxxxxxxxxxxx or github_pat_xxxxxxxx"
                          className="w-full pl-3.5 pr-10 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-white/30"
                        />
                        <button
                          type="button"
                          onClick={() => setShowTokenInput(!showTokenInput)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                        >
                          {showTokenInput ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <p className="text-[11px] text-zinc-500 mt-1">
                        Token is securely saved only in your local browser session and sent encrypted via HTTPS. Needs <strong>Contents (Read & Write)</strong> permission on your repository.
                      </p>
                    </div>

                    {gitHubStatus.message && (
                      <div className={`p-3 rounded-xl text-xs font-mono border ${gitHubStatus.valid ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" : "bg-red-500/10 border-red-500/20 text-red-300"}`}>
                        {gitHubStatus.message}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleTestGitHub}
                        disabled={gitHubTesting || !gitHubToken}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-all disabled:opacity-50 shadow-sm"
                      >
                        {gitHubTesting ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Verifying Connection...</span>
                          </>
                        ) : (
                          <>
                            <Shield className="w-3.5 h-3.5" />
                            <span>Test & Save Token</span>
                          </>
                        )}
                      </button>

                      {gitHubToken && (
                        <button
                          type="button"
                          onClick={handleClearGitHubToken}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-all"
                        >
                          <span>Remove Token</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleSaveAll}
                        disabled={saving}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-white transition-all ml-auto"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Commit Portfolio to GitHub Now</span>
                      </button>
                    </div>

                    <div className="pt-2 text-[11px] text-zinc-500 font-mono space-y-1">
                      <div>Tip: Alternatively, you can add <code className="text-zinc-400">GITHUB_TOKEN</code> to your Vercel Project Environment Variables.</div>
                    </div>
                  </div>
                </div>

                {/* Danger Zone: Reset to Factory Defaults */}
                <div className="bg-[#08080c] border border-red-500/20 rounded-2xl p-6 sm:p-8 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                      <RotateCcw className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-red-400">Danger Zone</h2>
                      <p className="text-xs text-zinc-400">
                        Reset all portfolio data back to the clean, original hardcoded defaults.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowResetConfirmModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs font-semibold text-red-300 transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset All Data to Original State</span>
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* CHANGE PASSWORD MODAL */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0a0a0e] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => {
                setShowPasswordModal(false);
                setPwModalError("");
                setPwModalSuccess("");
              }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Change Admin Password</h3>
                <p className="text-xs text-zinc-400">Encrypted with salted PBKDF2</p>
              </div>
            </div>

            {pwModalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pwModalError}</span>
              </div>
            )}

            {pwModalSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{pwModalSuccess}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="text-xs font-mono uppercase text-zinc-400 tracking-wider block mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-blue-400/50"
                />
              </div>

              <div>
                <label className="text-xs font-mono uppercase text-zinc-400 tracking-wider block mb-1.5">
                  New Password (min 6 characters)
                </label>
                <input
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-blue-400/50"
                />
              </div>

              <div>
                <label className="text-xs font-mono uppercase text-zinc-400 tracking-wider block mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-blue-400/50"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] text-xs font-medium text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwSubmitting}
                  className="px-4 py-2 rounded-xl bg-white text-zinc-950 font-semibold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-all flex items-center gap-1.5"
                >
                  {pwSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Encrypting...</span>
                    </>
                  ) : (
                    <span>Update Password</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM RESET MODAL */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0a0a0e] border border-red-500/20 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Reset All Portfolio Data?</h3>
                <p className="text-xs text-zinc-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Are you sure you want to restore the entire portfolio content back to the original hardcoded template? Any customized project metrics, narrative changes, or highlights will be replaced.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setShowResetConfirmModal(false)}
                className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] text-xs font-medium text-zinc-300"
              >
                Cancel
              </button>
              <button
                onClick={handleResetToDefault}
                disabled={resetting}
                className="px-4 py-2 rounded-xl bg-red-500 text-white font-semibold text-xs uppercase tracking-wider hover:bg-red-600 transition-all flex items-center gap-1.5"
              >
                {resetting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Resetting...</span>
                  </>
                ) : (
                  <span>Yes, Reset to Default</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. DEDICATED PREVIEW MANAGER MODAL */}
      {selectedProjectForPreview && (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-4xl bg-[#08080c] border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto my-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">Manage Project Preview</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {selectedProjectForPreview.project.title} • <span className="font-mono text-cyan-300">{(previewWorkingConfig.type || "STATIC").toUpperCase()}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProjectForPreview(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Type Selector Tabs */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">
                Preview Presentation Format
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { type: "carousel", label: "Dashboard Carousel" },
                  { type: "static", label: "Static Image" },
                  { type: "gif", label: "Animated GIF" },
                  { type: "video", label: "Video Clip" },
                  { type: "none", label: "None / Disabled" },
                ].map((t) => (
                  <button
                    key={t.type}
                    type="button"
                    onClick={() => {
                      const newType = t.type as ProjectPreviewConfig["type"];
                      if (newType === "carousel" && (!previewWorkingConfig.views || previewWorkingConfig.views.length === 0)) {
                        setPreviewWorkingConfig({
                          ...previewWorkingConfig,
                          type: newType,
                          views: [
                            {
                              id: "overview",
                              label: "Overview",
                              src: previewWorkingConfig.src || "/projects/customer-segmentation-overview.png",
                              description: "Executive Overview Dashboard",
                            },
                            {
                              id: "segmentation",
                              label: "Customer Segmentation",
                              src: "/projects/customer-segmentation-segmentation.png",
                              description: "Customer Segmentation & Category Insights",
                            },
                            {
                              id: "promotional",
                              label: "Promotional Analysis",
                              src: "/projects/customer-segmentation-promotional.png",
                              description: "Promotional Lift & Opportunity Diagnostic",
                            },
                          ],
                        });
                      } else {
                        setPreviewWorkingConfig({
                          ...previewWorkingConfig,
                          type: newType,
                        });
                      }
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border text-center transition-all ${
                      previewWorkingConfig.type === t.type
                        ? "bg-cyan-500/15 text-cyan-300 border-cyan-500/40 font-semibold shadow-[0_0_12px_rgba(34,211,238,0.15)]"
                        : "bg-white/[0.02] text-zinc-400 border-white/[0.06] hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Error Message if any */}
            {uploadError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* A. CAROUSEL PREVIEW MANAGER (Customer Segmentation 3 Views) */}
            {previewWorkingConfig.type === "carousel" && (
              <div className="space-y-5 p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08]">
                <div className="p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs text-cyan-200/90 leading-relaxed">
                  <span className="font-semibold">Customer Segmentation Multi-View Carousel:</span> This project displays 3 rotating dashboards in the portfolio card and lightbox. You can independently select, view, replace, and upload each dashboard image below.
                </div>

                {/* 3 Dashboard View Selector Tabs */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">
                    Select Dashboard View to Inspect or Replace:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(previewWorkingConfig.views || []).map((view, vIdx) => {
                      const isActive = vIdx === activeCarouselViewIdx;
                      return (
                        <button
                          key={view.id || vIdx}
                          type="button"
                          onClick={() => setActiveCarouselViewIdx(vIdx)}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            isActive
                              ? "bg-cyan-500/20 border-cyan-400 text-white font-semibold shadow-md"
                              : "bg-white/[0.03] border-white/[0.06] text-zinc-400 hover:bg-white/[0.06]"
                          }`}
                        >
                          <div className="text-[10px] font-mono uppercase text-cyan-400">View #{vIdx + 1}</div>
                          <div className="text-xs truncate">{view.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active View Editor Card */}
                {(() => {
                  const currentView = (previewWorkingConfig.views || [])[activeCarouselViewIdx] || {
                    id: "view",
                    label: "View",
                    src: "",
                    description: "",
                  };

                  return (
                    <div className="space-y-4 pt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                            Dashboard Tab Label
                          </label>
                          <input
                            type="text"
                            value={currentView.label}
                            onChange={(e) => {
                              const updatedViews = [...(previewWorkingConfig.views || [])];
                              updatedViews[activeCarouselViewIdx] = {
                                ...updatedViews[activeCarouselViewIdx],
                                label: e.target.value,
                              };
                              setPreviewWorkingConfig({ ...previewWorkingConfig, views: updatedViews });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                            Image Path or URL
                          </label>
                          <input
                            type="text"
                            value={currentView.src}
                            onChange={(e) => {
                              const updatedViews = [...(previewWorkingConfig.views || [])];
                              updatedViews[activeCarouselViewIdx] = {
                                ...updatedViews[activeCarouselViewIdx],
                                src: e.target.value,
                              };
                              setPreviewWorkingConfig({ ...previewWorkingConfig, views: updatedViews });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                          View Narrative / Modal Subtitle
                        </label>
                        <input
                          type="text"
                          value={currentView.description || ""}
                          onChange={(e) => {
                            const updatedViews = [...(previewWorkingConfig.views || [])];
                            updatedViews[activeCarouselViewIdx] = {
                              ...updatedViews[activeCarouselViewIdx],
                              description: e.target.value,
                            };
                            setPreviewWorkingConfig({ ...previewWorkingConfig, views: updatedViews });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                        />
                      </div>

                      {/* Upload new image for this specific view */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">
                          Replace Dashboard Image #{activeCarouselViewIdx + 1}
                        </label>
                        <div className="flex items-center gap-3">
                          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 text-xs font-semibold text-white cursor-pointer transition-all">
                            {uploadingAsset ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                <span>Uploading...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                                <span>Upload New Screenshot for {currentView.label}</span>
                              </>
                            )}
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              disabled={uploadingAsset}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleUploadPreviewAsset(file, activeCarouselViewIdx);
                                }
                              }}
                            />
                          </label>
                          <span className="text-[11px] text-zinc-500 font-mono">PNG, JPG, or WEBP up to 25MB</span>
                        </div>
                      </div>

                      {/* Live Image Preview of Current View */}
                      <div className="space-y-1.5 pt-2">
                        <div className="text-[10px] font-mono uppercase text-zinc-500">Live View Preview ({currentView.label}):</div>
                        <div className="relative w-full aspect-video rounded-xl bg-black border border-white/10 overflow-hidden flex items-center justify-center">
                          {currentView.src ? (
                            <img
                              src={currentView.src}
                              alt={currentView.label}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <span className="text-xs text-zinc-600 font-mono">No Image Configured</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* B. STATIC / GIF / VIDEO PREVIEW MANAGER */}
            {previewWorkingConfig.type !== "carousel" && previewWorkingConfig.type !== "none" && (
              <div className="space-y-5 p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08]">
                {/* Upload Section */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">
                    Upload New Media Asset
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 text-xs font-semibold text-white cursor-pointer transition-all">
                      {uploadingAsset ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading to Server...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Choose File from Computer</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm"
                        className="hidden"
                        disabled={uploadingAsset}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleUploadPreviewAsset(file);
                          }
                        }}
                      />
                    </label>
                    <span className="text-[11px] text-zinc-500 font-mono">
                      Accepts PNG, JPG, GIF walkthroughs, or MP4 videos up to 25MB
                    </span>
                  </div>
                </div>

                {/* Source Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                      Asset Path or URL
                    </label>
                    <input
                      type="text"
                      value={previewWorkingConfig.src || ""}
                      onChange={(e) =>
                        setPreviewWorkingConfig({
                          ...previewWorkingConfig,
                          src: e.target.value,
                        })
                      }
                      placeholder="/projects/filename.png or /Payment%20Status%20Recovery.gif"
                      className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                      Alt / Accessibility Text
                    </label>
                    <input
                      type="text"
                      value={previewWorkingConfig.alt || ""}
                      onChange={(e) =>
                        setPreviewWorkingConfig({
                          ...previewWorkingConfig,
                          alt: e.target.value,
                        })
                      }
                      placeholder="Descriptive image label"
                      className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Expandable Lightbox Toggle */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="isExpandableToggle"
                    checked={previewWorkingConfig.isExpandable !== false}
                    onChange={(e) =>
                      setPreviewWorkingConfig({
                        ...previewWorkingConfig,
                        isExpandable: e.target.checked,
                      })
                    }
                    className="rounded border-white/20 bg-white/[0.05] text-cyan-500 focus:ring-0"
                  />
                  <label htmlFor="isExpandableToggle" className="text-xs text-zinc-300 font-medium cursor-pointer">
                    Enable Expandable Lightbox (opens high-res modal upon clicking preview in portfolio)
                  </label>
                </div>

                {/* Live Asset Preview */}
                <div className="space-y-1.5 pt-2">
                  <div className="text-[10px] font-mono uppercase text-zinc-500">Live Preview Output:</div>
                  <div className="relative w-full aspect-video rounded-xl bg-black border border-white/10 overflow-hidden flex items-center justify-center">
                    {previewWorkingConfig.src ? (
                      previewWorkingConfig.type === "video" ? (
                        <video
                          src={previewWorkingConfig.src}
                          controls
                          autoPlay
                          loop
                          muted
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <img
                          src={previewWorkingConfig.src}
                          alt={previewWorkingConfig.alt || "Preview"}
                          className="w-full h-full object-contain"
                        />
                      )
                    ) : (
                      <span className="text-xs text-zinc-600 font-mono">No Asset URL Provided</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setSelectedProjectForPreview(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-zinc-300 transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePreviewModal}
                className="px-5 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition-all shadow-md flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Preview Configuration</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. DELETE PROJECT CONFIRMATION MODAL */}
      {deleteConfirmProject && (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0a0a0e] border border-red-500/20 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Delete Project?</h3>
                <p className="text-xs text-zinc-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-white">&ldquo;{deleteConfirmProject.project.title}&rdquo;</strong> from the {deleteConfirmProject.isFeatured ? "Flagship" : "Supporting"} projects section?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmProject(null)}
                className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] text-xs font-medium text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteProject}
                className="px-4 py-2 rounded-xl bg-red-500 text-white font-semibold text-xs uppercase tracking-wider hover:bg-red-600 transition-all flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Project</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. ADD / EDIT PROJECT MODAL */}
      {editingProject && (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-4xl bg-[#08080c] border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto my-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white/10 border border-white/15 text-white">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">
                    {editingProject.isNew ? "Add New Project" : "Edit Project Details"}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {editingProject.project.title || "Configure project metadata, metrics, highlights, and links."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Publication Status & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                  Publication Status
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProject({
                        ...editingProject,
                        project: { ...editingProject.project, featured: true },
                      })
                    }
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      editingProject.project.featured !== false
                        ? "bg-cyan-500/20 text-cyan-300 border-cyan-400"
                        : "bg-white/[0.02] text-zinc-400 border-white/[0.06]"
                    }`}
                  >
                    Flagship (Primary Grid)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProject({
                        ...editingProject,
                        project: { ...editingProject.project, featured: false },
                      })
                    }
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      editingProject.project.featured === false
                        ? "bg-violet-500/20 text-violet-300 border-violet-400"
                        : "bg-white/[0.02] text-zinc-400 border-white/[0.06]"
                    }`}
                  >
                    Supporting (Deep-Dive)
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                  Project Category
                </label>
                <input
                  type="text"
                  value={editingProject.project.category || ""}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      project: { ...editingProject.project, category: e.target.value },
                    })
                  }
                  placeholder="e.g. Risk Analytics & AI"
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  value={editingProject.project.title || ""}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      project: { ...editingProject.project, title: e.target.value },
                    })
                  }
                  placeholder="e.g. GST Invoice Anomaly Detection"
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                  Tagline / Core Hook
                </label>
                <input
                  type="text"
                  value={editingProject.project.tagline || ""}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      project: { ...editingProject.project, tagline: e.target.value },
                    })
                  }
                  placeholder="Short impact-focused summary hook"
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Description Narrative */}
            <div>
              <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                Project Narrative & Methodology
              </label>
              <textarea
                rows={3}
                value={editingProject.project.description || ""}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    project: { ...editingProject.project, description: e.target.value },
                  })
                }
                placeholder="Comprehensive description of the problem, analytics methodology, and business outcome..."
                className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none leading-relaxed"
              />
            </div>

            {/* Metrics Key/Value Pairs */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-mono text-zinc-400 uppercase">
                  Key Metrics (Stat Boxes)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const currentMetrics = editingProject.project.metrics || [];
                    setEditingProject({
                      ...editingProject,
                      project: {
                        ...editingProject.project,
                        metrics: [...currentMetrics, { label: "New Metric", value: "100%" }],
                      },
                    });
                  }}
                  className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Metric
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(editingProject.project.metrics || []).map((met, mIdx) => (
                  <div key={mIdx} className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.08] relative group">
                    <button
                      type="button"
                      onClick={() => {
                        const updatedMetrics = (editingProject.project.metrics || []).filter((_, i) => i !== mIdx);
                        setEditingProject({
                          ...editingProject,
                          project: { ...editingProject.project, metrics: updatedMetrics },
                        });
                      }}
                      className="absolute top-2 right-2 text-zinc-500 hover:text-red-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <div className="space-y-1.5 pr-4">
                      <input
                        type="text"
                        value={met.value}
                        placeholder="Value (e.g. 50K+)"
                        onChange={(e) => {
                          const updated = [...(editingProject.project.metrics || [])];
                          updated[mIdx] = { ...updated[mIdx], value: e.target.value };
                          setEditingProject({
                            ...editingProject,
                            project: { ...editingProject.project, metrics: updated },
                          });
                        }}
                        className="w-full px-2 py-1 rounded bg-white/[0.03] border border-white/10 text-xs font-semibold text-white focus:outline-none"
                      />
                      <input
                        type="text"
                        value={met.label}
                        placeholder="Label"
                        onChange={(e) => {
                          const updated = [...(editingProject.project.metrics || [])];
                          updated[mIdx] = { ...updated[mIdx], label: e.target.value };
                          setEditingProject({
                            ...editingProject,
                            project: { ...editingProject.project, metrics: updated },
                          });
                        }}
                        className="w-full px-2 py-1 rounded bg-white/[0.03] border border-white/10 text-[11px] text-zinc-400 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Technical Highlights (Bullets) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-mono text-zinc-400 uppercase">
                  Architecture & Technical Highlights
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const currentHl = editingProject.project.architectureHighlights || [];
                    setEditingProject({
                      ...editingProject,
                      project: {
                        ...editingProject.project,
                        architectureHighlights: [...currentHl, "New architecture highlight point"],
                      },
                    });
                  }}
                  className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Highlight
                </button>
              </div>

              <div className="space-y-2">
                {(editingProject.project.architectureHighlights || []).map((hl, hlIdx) => (
                  <div key={hlIdx} className="flex items-center gap-2">
                    <span className="text-zinc-600 text-xs">•</span>
                    <input
                      type="text"
                      value={hl}
                      onChange={(e) => {
                        const updated = [...(editingProject.project.architectureHighlights || [])];
                        updated[hlIdx] = e.target.value;
                        setEditingProject({
                          ...editingProject,
                          project: { ...editingProject.project, architectureHighlights: updated },
                        });
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = (editingProject.project.architectureHighlights || []).filter((_, i) => i !== hlIdx);
                        setEditingProject({
                          ...editingProject,
                          project: { ...editingProject.project, architectureHighlights: updated },
                        });
                      }}
                      className="p-1 text-zinc-500 hover:text-red-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Technology Tags & URLs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                  Tech Tags (Comma Separated)
                </label>
                <input
                  type="text"
                  value={(editingProject.project.tags || []).join(", ")}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      project: {
                        ...editingProject.project,
                        tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean),
                      },
                    })
                  }
                  placeholder="Python, SQL, Tableau"
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                  GitHub Repository Link
                </label>
                <input
                  type="url"
                  value={editingProject.project.githubUrl || ""}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      project: { ...editingProject.project, githubUrl: e.target.value },
                    })
                  }
                  placeholder="https://github.com/..."
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-zinc-400 uppercase block mb-1">
                  Live Demo / Dashboard URL
                </label>
                <input
                  type="url"
                  value={editingProject.project.liveUrl || editingProject.project.tableauUrl || ""}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      project: { ...editingProject.project, liveUrl: e.target.value },
                    })
                  }
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Quick Preview Config */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-mono uppercase text-zinc-300 font-semibold">
                  Quick Preview Setup
                </label>
                <span className="text-[10px] font-mono text-zinc-500">
                  You can also manage rich carousels & full media in the Dedicated Preview Manager
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Preview Type</label>
                  <select
                    value={editingProject.project.preview?.type || "static"}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        project: {
                          ...editingProject.project,
                          preview: {
                            ...(editingProject.project.preview || { isExpandable: true }),
                            type: e.target.value as ProjectPreviewConfig["type"],
                          },
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none"
                  >
                    <option value="static" className="bg-zinc-900 text-white">Static Image</option>
                    <option value="gif" className="bg-zinc-900 text-white">Animated GIF</option>
                    <option value="video" className="bg-zinc-900 text-white">Video Clip</option>
                    <option value="carousel" className="bg-zinc-900 text-white">Dashboard Carousel</option>
                    <option value="none" className="bg-zinc-900 text-white">None</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Asset URL / Path</label>
                  <input
                    type="text"
                    value={editingProject.project.preview?.src || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        project: {
                          ...editingProject.project,
                          preview: {
                            ...(editingProject.project.preview || { type: "static", isExpandable: true }),
                            src: e.target.value,
                          },
                        },
                      })
                    }
                    placeholder="/projects/filename.png"
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-xs text-white focus:outline-none font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-zinc-300 transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditedProject}
                className="px-5 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition-all shadow-md flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Project</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
