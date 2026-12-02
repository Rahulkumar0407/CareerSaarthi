"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { api, getUserId } from "@/api/client";
import type { ApiRequestError } from "@/api/client";
import {
  User,
  Camera,
  Loader2,
  Plus,
  X,
  Save,
  Edit,
  Ban,
  Target,
  BookOpen,
  Star,
  AlertCircle,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { PageSkeleton } from "@/components/page-skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAppUser } from "@/lib/user-context";

interface ProfileFormState {
  profile_picture_url: string;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  career_goals: string;
  current_role: string;
  experience_level: string;
  industry: string;
  skills: string[];
  certifications: string[];
  education_degree: string;
  education_field: string;
  education_university: string;
  education_graduation_year: number | null;
  preferred_learning_style: string;
  availability_hours_per_week: number | null;
}

const initialProfileState: ProfileFormState = {
  profile_picture_url: "",
  full_name: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  career_goals: "",
  current_role: "",
  experience_level: "entry",
  industry: "",
  skills: [],
  certifications: [],
  education_degree: "",
  education_field: "",
  education_university: "",
  education_graduation_year: null,
  preferred_learning_style: "visual",
  availability_hours_per_week: null,
};

interface BadgeProps {
  label: string;
  onRemove?: () => void;
  isEditing?: boolean;
}

const ProfileBadge = ({ label, onRemove, isEditing = false }: BadgeProps) => {
  return (
    <Badge
      variant="secondary"
      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-sm font-medium text-foreground"
    >
      {label}
      {isEditing && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onRemove}
          className="-mr-1 text-muted-foreground hover:text-foreground"
          aria-label={`Remove ${label}`}
        >
          <X className="size-3" />
        </Button>
      )}
    </Badge>
  );
};

interface Completeness {
  percentage: number;
}

interface InfoCardProps {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}

interface InfoItemProps {
  label: string;
  value?: string | number | null;
}

interface ProfileViewProps {
  formData: ProfileFormState;
  onEdit: () => void;
  completeness: Completeness;
}

const InfoCard = ({ title, icon: Icon, children }: InfoCardProps) => (
  <Card className="h-full gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-0">
    <h3 className="flex items-center gap-2 border-b border-border px-5 py-4 text-base font-semibold tracking-tight text-foreground">
      <Icon className="size-4 text-muted-foreground" /> {title}
    </h3>
    <div className="space-y-3 p-5 text-sm">{children}</div>
  </Card>
);

const InfoItem = ({ label, value }: InfoItemProps) =>
  value !== undefined && value !== null && value !== "" ? (
    <p className="text-muted-foreground">
      <span className="font-medium text-foreground">{label}:</span> {value}
    </p>
  ) : null;

// --- VIEW MODE COMPONENT ---
const ProfileView = ({ formData, onEdit, completeness }: ProfileViewProps) => {
  const degree = [formData.education_degree, formData.education_field]
    .filter(Boolean)
    .join(" in ");
  const university = formData.education_university
    ? `${formData.education_university}${
        formData.education_graduation_year
          ? ` (${formData.education_graduation_year})`
          : ""
      }`
    : "";

  return (
    <div className="space-y-6">
      <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative size-20 shrink-0">
            <svg className="size-full" viewBox="0 0 36 36" aria-hidden="true">
              <path
                className="text-border"
                strokeWidth="3"
                fill="none"
                stroke="currentColor"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-primary"
                strokeWidth="3"
                fill="none"
                stroke="currentColor"
                strokeDasharray={`${completeness.percentage}, 100`}
                strokeLinecap="round"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-semibold tabular-nums text-foreground">
                {completeness.percentage}%
              </span>
            </div>
          </div>
          <div className="flex-1">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Profile completeness
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              A complete profile gives the resume builder, analyzer and roadmap
              better material to work from.
            </p>
          </div>
          <Button onClick={onEdit} className="shrink-0">
            <Edit className="size-4" />
            {completeness.percentage < 100 ? "Complete profile" : "Edit profile"}
          </Button>
        </div>
      </Card>

      <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Avatar className="size-24 border border-border bg-secondary">
            {formData.profile_picture_url ? (
              <AvatarImage
                src={formData.profile_picture_url}
                alt=""
                className="size-full object-cover"
              />
            ) : (
              <AvatarFallback className="bg-secondary text-muted-foreground">
                <User className="size-10" />
              </AvatarFallback>
            )}
          </Avatar>
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              {formData.full_name || "Add your name"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {formData.current_role || "Add your current role"}
            </p>
          </div>
        </div>
      </Card>

      <InfoCard title="Career and learning goals" icon={Target}>
        <InfoItem label="Career goal" value={formData.career_goals} />
        <InfoItem label="Target industry" value={formData.industry} />
        <InfoItem label="Experience level" value={formData.experience_level} />
        <InfoItem
          label="Weekly learning hours"
          value={formData.availability_hours_per_week}
        />
        <InfoItem
          label="Preferred learning style"
          value={formData.preferred_learning_style}
        />
        {!formData.career_goals &&
        !formData.industry &&
        !formData.availability_hours_per_week ? (
          <p className="text-sm text-muted-foreground">
            No goals saved yet. Edit your profile to add them.
          </p>
        ) : null}
      </InfoCard>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <InfoCard title="Education" icon={BookOpen}>
          <InfoItem label="Degree" value={degree} />
          <InfoItem label="University" value={university} />
          {!degree && !university ? (
            <p className="text-sm text-muted-foreground">
              No education saved yet.
            </p>
          ) : null}
        </InfoCard>
        <InfoCard title="Skills and certifications" icon={Star}>
          <div>
            <h4 className="mb-2 text-sm font-medium text-foreground">Skills</h4>
            <div className="flex flex-wrap gap-2">
              {formData.skills?.length > 0 ? (
                formData.skills.map((skill) => (
                  <ProfileBadge key={skill} label={skill} />
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No skills added yet.
                </p>
              )}
            </div>
          </div>
          <div className="pt-2">
            <h4 className="mb-2 text-sm font-medium text-foreground">
              Certifications
            </h4>
            <div className="flex flex-wrap gap-2">
              {formData.certifications?.length > 0 ? (
                formData.certifications.map((cert) => (
                  <ProfileBadge key={cert} label={cert} />
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No certifications added yet.
                </p>
              )}
            </div>
          </div>
        </InfoCard>
      </div>
    </div>
  );
};

interface FormInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value"> {
  value?: string | number;
}

interface FormTextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value"> {
  value?: string;
}

interface SelectOption {
  value: string;
  label: string;
}

interface FormSelectProps {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
}

const FormCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-0">
    <h3 className="border-b border-border px-5 py-4 text-base font-semibold tracking-tight text-foreground">
      {title}
    </h3>
    <div className="space-y-4 p-5">{children}</div>
  </Card>
);

const FormItem = ({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) => (
  <div>
    <Label htmlFor={id} className="mb-2 block text-sm font-medium">
      {label}
    </Label>
    {children}
  </div>
);

const FormInput = ({ id, ...props }: FormInputProps) => (
  <Input id={id} {...props} className="w-full" />
);

const FormTextarea = ({ id, ...props }: FormTextareaProps) => (
  <Textarea id={id} {...props} className="w-full resize-none" />
);

const FormSelect = ({ id, value, onValueChange, options }: FormSelectProps) => (
  <Select value={value} onValueChange={onValueChange}>
    <SelectTrigger id={id} className="w-full">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {options.map((option) => (
        <SelectItem key={option.value} value={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

interface ProfileEditFormProps {
  formData: ProfileFormState;
  setFormData: React.Dispatch<React.SetStateAction<ProfileFormState>>;
  handleSave: () => void;
  saving: boolean;
  uploading: boolean;
  handlePictureUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  newSkill: string;
  setNewSkill: React.Dispatch<React.SetStateAction<string>>;
  newCert: string;
  setNewCert: React.Dispatch<React.SetStateAction<string>>;
  isGuest: boolean;
}

// --- EDIT MODE COMPONENT ---
const ProfileEditForm = ({
  formData,
  setFormData,
  handleSave,
  saving,
  uploading,
  handlePictureUpload,
  onCancel,
  newSkill,
  setNewSkill,
  newCert,
  setNewCert,
  isGuest,
}: ProfileEditFormProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { id, value, type } = e.target;
    const finalValue = type === "number" ? parseInt(value, 10) || null : value;
    const key = id as keyof ProfileFormState;
    setFormData((prev) => {
      const next = { ...prev };
      (next as Record<string, unknown>)[key] = finalValue;
      return next;
    });
  };

  const handleSelectChange =
    (key: "experience_level" | "preferred_learning_style") =>
    (value: string) => {
      setFormData((prev) => {
        const next = { ...prev };
        next[key] = value;
        return next;
      });
    };

  const addTag = (type: "skills" | "certifications", value: string) => {
    const list = formData[type] || [];
    if (value.trim() && !list.includes(value.trim())) {
      setFormData((prev) => {
        const next = { ...prev };
        next[type] = [...list, value.trim()];
        return next;
      });
      if (type === "skills") setNewSkill("");
      else setNewCert("");
    }
  };

  const removeTag = (
    type: "skills" | "certifications",
    tagToRemove: string,
  ) => {
    setFormData((prev) => {
      const next = { ...prev };
      next[type] = prev[type].filter((tag) => tag !== tagToRemove);
      return next;
    });
  };

  return (
    <div className="space-y-6 pb-20">
      {isGuest ? (
        <Card className="gap-0 rounded-2xl border border-warning/40 bg-card p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              You&apos;re editing as a guest. Sign in to save this profile to an
              account.
            </p>
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link href="/signin">Sign in</Link>
            </Button>
          </div>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
          <FormCard title="Profile picture">
            <div className="flex flex-col items-center gap-4">
              <Avatar className="size-28 border border-border bg-secondary">
                {formData.profile_picture_url ? (
                  <AvatarImage
                    src={formData.profile_picture_url}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <AvatarFallback className="bg-secondary text-muted-foreground">
                    <User className="size-10" />
                  </AvatarFallback>
                )}
              </Avatar>
              <Input
                type="file"
                ref={fileInputRef}
                onChange={handlePictureUpload}
                accept="image/*"
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || isGuest}
                className="w-full"
              >
                {uploading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Uploading…
                  </>
                ) : (
                  <>
                    <Camera className="size-4" />
                    Change picture
                  </>
                )}
              </Button>
              <p className="text-center text-xs leading-relaxed text-muted-foreground">
                {isGuest
                  ? "Sign in to upload a photo."
                  : "A new photo is saved immediately, along with any edits on this form."}
              </p>
            </div>
          </FormCard>
        </div>
        <div className="md:col-span-2">
          <FormCard title="Personal and contact info">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormItem label="Full name" id="full_name">
                <FormInput
                  id="full_name"
                  value={formData.full_name || ""}
                  onChange={handleInputChange}
                />
              </FormItem>
              <FormItem label="Email" id="email">
                <FormInput
                  id="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={handleInputChange}
                />
              </FormItem>
              <FormItem label="Phone" id="phone">
                <FormInput
                  id="phone"
                  type="tel"
                  value={formData.phone || ""}
                  onChange={handleInputChange}
                />
              </FormItem>
              <FormItem label="Location" id="location">
                <FormInput
                  id="location"
                  value={formData.location || ""}
                  onChange={handleInputChange}
                />
              </FormItem>
            </div>
            <FormItem label="LinkedIn URL" id="linkedin">
              <FormInput
                id="linkedin"
                value={formData.linkedin || ""}
                onChange={handleInputChange}
              />
            </FormItem>
          </FormCard>
        </div>
      </div>

      <FormCard title="Career and learning goals">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormItem label="Current role" id="current_role">
            <FormInput
              id="current_role"
              value={formData.current_role || ""}
              onChange={handleInputChange}
            />
          </FormItem>
          <FormItem label="Target industry" id="industry">
            <FormInput
              id="industry"
              value={formData.industry || ""}
              onChange={handleInputChange}
            />
          </FormItem>
          <FormItem label="Experience level" id="experience_level">
            <FormSelect
              id="experience_level"
              value={formData.experience_level || "entry"}
              onValueChange={handleSelectChange("experience_level")}
              options={[
                { value: "entry", label: "Entry" },
                { value: "junior", label: "Junior" },
                { value: "mid", label: "Mid-level" },
                { value: "senior", label: "Senior" },
                { value: "executive", label: "Executive" },
              ]}
            />
          </FormItem>
          <FormItem
            label="Weekly hours for learning"
            id="availability_hours_per_week"
          >
            <FormInput
              id="availability_hours_per_week"
              type="number"
              value={formData.availability_hours_per_week || ""}
              onChange={handleInputChange}
            />
          </FormItem>
        </div>
        <FormItem label="Career goals" id="career_goals">
          <FormTextarea
            id="career_goals"
            value={formData.career_goals || ""}
            onChange={handleInputChange}
            rows={4}
          />
        </FormItem>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormItem
            label="Preferred learning style"
            id="preferred_learning_style"
          >
            <FormSelect
              id="preferred_learning_style"
              value={formData.preferred_learning_style || "visual"}
              onValueChange={handleSelectChange("preferred_learning_style")}
              options={[
                { value: "visual", label: "Visual" },
                { value: "auditory", label: "Auditory" },
                { value: "reading", label: "Reading" },
                { value: "kinesthetic", label: "Kinesthetic" },
              ]}
            />
          </FormItem>
        </div>
      </FormCard>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormCard title="Education">
          <FormItem label="Degree" id="education_degree">
            <FormInput
              id="education_degree"
              value={formData.education_degree || ""}
              onChange={handleInputChange}
            />
          </FormItem>
          <FormItem label="Field of study" id="education_field">
            <FormInput
              id="education_field"
              value={formData.education_field || ""}
              onChange={handleInputChange}
            />
          </FormItem>
          <FormItem label="University" id="education_university">
            <FormInput
              id="education_university"
              value={formData.education_university || ""}
              onChange={handleInputChange}
            />
          </FormItem>
          <FormItem label="Graduation year" id="education_graduation_year">
            <FormInput
              id="education_graduation_year"
              type="number"
              value={formData.education_graduation_year || ""}
              onChange={handleInputChange}
            />
          </FormItem>
        </FormCard>
        <FormCard title="Skills and certifications">
          <FormItem label="Skills" id="new-skill-input">
            <div className="flex gap-2">
              <Input
                id="new-skill-input"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag("skills", newSkill);
                  }
                }}
                placeholder="Add a skill…"
              />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={() => addTag("skills", newSkill)}
                aria-label="Add skill"
              >
                <Plus className="size-4" />
              </Button>
            </div>
            <div className="mt-3 flex min-h-10 flex-wrap gap-2">
              {formData.skills?.map((skill) => (
                <ProfileBadge
                  key={skill}
                  label={skill}
                  onRemove={() => removeTag("skills", skill)}
                  isEditing
                />
              ))}
            </div>
          </FormItem>
          <FormItem label="Certifications" id="new-cert-input">
            <div className="flex gap-2">
              <Input
                id="new-cert-input"
                value={newCert}
                onChange={(e) => setNewCert(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag("certifications", newCert);
                  }
                }}
                placeholder="Add a certification…"
              />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={() => addTag("certifications", newCert)}
                aria-label="Add certification"
              >
                <Plus className="size-4" />
              </Button>
            </div>
            <div className="mt-3 flex min-h-10 flex-wrap gap-2">
              {formData.certifications?.map((cert) => (
                <ProfileBadge
                  key={cert}
                  label={cert}
                  onRemove={() => removeTag("certifications", cert)}
                  isEditing
                />
              ))}
            </div>
          </FormItem>
        </FormCard>
      </div>

      <div
        className={`z-10 ${
          isGuest
            ? "mt-6 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] px-5 py-3"
            : "sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border sm:px-5"
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {isGuest ? (
            <p className="text-sm text-muted-foreground">
              Sign in to save this profile.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Changes apply across your resume and roadmap tools.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onCancel}>
              <Ban className="size-4" />
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving || isGuest} size="lg">
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save profile
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN PROFILE COMPONENT ---
export default function Profile() {
  const { user } = useAppUser();
  const isGuest = !user;
  const [formData, setFormData] = useState<ProfileFormState>(initialProfileState);
  const [originalData, setOriginalData] =
    useState<ProfileFormState>(initialProfileState);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [newCert, setNewCert] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [status, setStatus] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const completeness = useMemo(() => {
    const fields: (keyof ProfileFormState)[] = [
      "full_name",
      "email",
      "phone",
      "location",
      "linkedin",
      "career_goals",
      "current_role",
      "experience_level",
      "industry",
      "education_degree",
      "education_field",
      "education_university",
      "education_graduation_year",
    ];
    let filledFields = fields.filter((field) => !!formData[field]).length;
    if (formData.skills?.length > 0) filledFields++;
    if (formData.certifications?.length > 0) filledFields++;
    const totalFields = fields.length + 2;
    const percentage = Math.round((filledFields / totalFields) * 100);
    return { percentage };
  }, [formData]);

  useEffect(() => {
    let cancelled = false;

    if (isGuest) {
      return;
    }

    const fetchProfile = async () => {
      setLoadError(null);
      try {
        const data = await api.get<Partial<ProfileFormState>>(
          `/api/profiles/${getUserId()}`,
        );
        if (cancelled) return;
        const profileData: ProfileFormState = {
          ...initialProfileState,
          ...data,
          skills: Array.isArray(data.skills) ? data.skills : [],
          certifications: Array.isArray(data.certifications)
            ? data.certifications
            : [],
        };
        setFormData(profileData);
        setOriginalData(profileData);
        setIsEditing(false);
      } catch (error) {
        const statusCode = (error as ApiRequestError).status;
        if (cancelled) return;
        if (statusCode === 404) {
          setIsEditing(true);
        } else {
          console.error("Error fetching profile:", error);
          setLoadError(
            "We couldn't load your profile. Nothing has been changed.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [isGuest, reloadKey]);

  const handleSave = async () => {
    if (isGuest) {
      setStatus({
        kind: "error",
        text: "Sign in to save your profile.",
      });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      const userId = getUserId();
      await api.post("/api/profiles", { ...formData, userId });
      setStatus({ kind: "success", text: "Profile saved." });
      setOriginalData(formData);
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving profile:", error);
      setStatus({
        kind: "error",
        text: "We couldn't save your profile. Your edits are still on this page.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(originalData);
    setIsEditing(false);
    setStatus(null);
  };

  const handlePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isGuest) {
      setStatus({ kind: "error", text: "Sign in to upload a profile photo." });
      e.target.value = "";
      return;
    }

    setUploading(true);
    setStatus(null);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append("file", file);

      const { url } = await api.upload<{ url: string }>(
        "/api/upload/profile-picture",
        formDataUpload,
      );

      const updatedProfile = { ...formData, profile_picture_url: url };
      setFormData(updatedProfile);

      const userId = getUserId();
      await api.post("/api/profiles", { ...updatedProfile, userId });

      setStatus({ kind: "success", text: "Profile photo updated." });
      setOriginalData(updatedProfile);
    } catch (error) {
      console.error("Error uploading file:", error);
      setStatus({
        kind: "error",
        text: "We couldn't upload that image. Try a smaller file.",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  if (loading && !isGuest) {
    return <PageSkeleton variant="profile" />;
  }

  const showEditor = isEditing || isGuest;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Your career profile"
        description="Manage the details that power your resume, interviews, and career plans."
        actions={
          !loadError && !showEditor ? (
            <Button
              onClick={() => {
                setStatus(null);
                setIsEditing(true);
              }}
            >
              <Edit className="size-4" />
              Edit profile
            </Button>
          ) : undefined
        }
      />

      {status ? (
        <div
          role={status.kind === "error" ? "alert" : "status"}
          className={`mb-6 flex items-start gap-2 rounded-md border px-4 py-3 text-sm ${
            status.kind === "success"
              ? "border-success/30 bg-success/5 text-success"
              : "border-destructive/30 bg-destructive/5 text-destructive"
          }`}
        >
          {status.kind === "success" ? (
            <CheckCircle className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
          )}
          <span className="flex-1">{status.text}</span>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => setStatus(null)}
            aria-label="Dismiss message"
            className="text-current"
          >
            <X className="size-3.5" />
          </Button>
        </div>
      ) : null}

      {loadError ? (
        <Card className="gap-0 rounded-2xl border border-destructive/30 bg-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Profile unavailable
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {loadError}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setLoading(true);
                setReloadKey((key) => key + 1);
              }}
            >
              <RefreshCw className="size-4" />
              Retry
            </Button>
          </div>
        </Card>
      ) : showEditor ? (
        <ProfileEditForm
          formData={formData}
          setFormData={setFormData}
          handleSave={handleSave}
          saving={saving}
          uploading={uploading}
          handlePictureUpload={handlePictureUpload}
          onCancel={handleCancel}
          newSkill={newSkill}
          setNewSkill={setNewSkill}
          newCert={newCert}
          setNewCert={setNewCert}
          isGuest={isGuest}
        />
      ) : (
        <ProfileView
          formData={formData}
          onEdit={() => {
            setStatus(null);
            setIsEditing(true);
          }}
          completeness={completeness}
        />
      )}
    </div>
  );
}
