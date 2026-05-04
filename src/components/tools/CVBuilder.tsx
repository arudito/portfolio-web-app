"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  Plus,
  Trash2,
  Download,
  Eye,
  Edit3,
  ChevronDown,
  ChevronUp,
  GripVertical,
} from "lucide-react";

/* ─── Types ──────────────────────────────────────────────────────── */

interface PersonalInfo {
  fullName: string;
  roleTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
}

interface ExperienceEntry {
  id: string;
  jobTitle: string;
  company: string;
  startDate: string;
  endDate: string;
  bullets: string[];
  collapsed: boolean;
}

interface ProjectEntry {
  id: string;
  name: string;
  techStack: string;
  url: string;
  bullets: string[];
  collapsed: boolean;
}

interface EducationEntry {
  id: string;
  degree: string;
  school: string;
  startDate: string;
  endDate: string;
  details: string;
}

interface SkillGroup {
  id: string;
  category: string;
  skills: string;
}

interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

/* ─── Helpers ────────────────────────────────────────────────────── */

const uid = () => crypto.randomUUID();

const STORAGE_KEY = "cv-builder-data";

function loadStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const data = JSON.parse(raw);
    return key in data ? data[key] : fallback;
  } catch {
    return fallback;
  }
}

const STRONG_VERBS = [
  "Led",
  "Architected",
  "Engineered",
  "Developed",
  "Designed",
  "Optimized",
  "Delivered",
  "Implemented",
  "Automated",
  "Spearheaded",
  "Drove",
  "Reduced",
  "Increased",
  "Built",
  "Scaled",
  "Launched",
  "Migrated",
  "Revamped",
  "Streamlined",
  "Orchestrated",
];

const TABS = [
  "Personal",
  "Summary",
  "Skills",
  "Experience",
  "Projects",
  "Education",
  "Extras",
] as const;

type Tab = (typeof TABS)[number];

/* ─── Sub-components ─────────────────────────────────────────────── */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-muted mb-1 block text-xs font-medium tracking-wider uppercase">
      {children}
    </label>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  textarea = false,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  textarea?: boolean;
  rows?: number;
}) {
  const cls =
    "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted/60 focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none transition-colors";
  return (
    <div>
      <SectionLabel>{label}</SectionLabel>
      {textarea ? (
        <textarea
          className={cn(cls, "resize-y")}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
        />
      ) : (
        <input
          className={cls}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

function Btn({
  children,
  onClick,
  variant = "primary",
  className,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  variant?: "primary" | "ghost" | "danger";
  className?: string;
  disabled?: boolean;
}) {
  const base =
    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-40 cursor-pointer";
  const vars = {
    primary: "bg-primary text-white hover:bg-primary-hover",
    ghost:
      "border border-border text-muted hover:text-foreground hover:bg-surface-2",
    danger: "text-red-400 hover:bg-red-500/10",
  };
  return (
    <button
      className={cn(base, vars[variant], className)}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

/* ─── Main Component ─────────────────────────────────────────────── */

export default function CVBuilder() {
  /* State */
  const [tab, setTab] = useState<Tab>("Personal");
  const [preview, setPreview] = useState(false);
  const hydrated = useRef(false);
  const printRef = useRef<HTMLDivElement>(null);

  const [personal, setPersonal] = useState<PersonalInfo>(() =>
    loadStored("personal", {
      fullName: "",
      roleTitle: "",
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      github: "",
      portfolio: "",
    })
  );

  const [summary, setSummary] = useState(() => loadStored("summary", ""));

  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>(() =>
    loadStored("skillGroups", [
      { id: uid(), category: "Languages", skills: "" },
      { id: uid(), category: "Frameworks", skills: "" },
      { id: uid(), category: "Tools & Platforms", skills: "" },
    ])
  );

  const [experiences, setExperiences] = useState<ExperienceEntry[]>(() =>
    loadStored("experiences", [])
  );
  const [projects, setProjects] = useState<ProjectEntry[]>(() =>
    loadStored("projects", [])
  );
  const [education, setEducation] = useState<EducationEntry[]>(() =>
    loadStored("education", [])
  );
  const [certifications, setCertifications] = useState<CertificationEntry[]>(
    () => loadStored("certifications", [])
  );
  const [jobDescription, setJobDescription] = useState(() =>
    loadStored("jobDescription", "")
  );

  /* ─── Persist to localStorage ────────────────────────────────── */

  useEffect(() => {
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    const data = {
      personal,
      summary,
      skillGroups,
      experiences,
      projects,
      education,
      certifications,
      jobDescription,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage full or unavailable — silently ignore
    }
  }, [
    personal,
    summary,
    skillGroups,
    experiences,
    projects,
    education,
    certifications,
    jobDescription,
  ]);

  /* ─── Mutations ──────────────────────────────────────────────── */

  const updatePersonal = useCallback(
    (key: keyof PersonalInfo, val: string) =>
      setPersonal((p) => ({ ...p, [key]: val })),
    []
  );

  // Skills
  const addSkillGroup = () =>
    setSkillGroups((g) => [...g, { id: uid(), category: "", skills: "" }]);
  const removeSkillGroup = (id: string) =>
    setSkillGroups((g) => g.filter((s) => s.id !== id));
  const updateSkillGroup = (id: string, key: keyof SkillGroup, val: string) =>
    setSkillGroups((g) =>
      g.map((s) => (s.id === id ? { ...s, [key]: val } : s))
    );

  // Experience
  const addExperience = () =>
    setExperiences((e) => [
      ...e,
      {
        id: uid(),
        jobTitle: "",
        company: "",
        startDate: "",
        endDate: "",
        bullets: [""],
        collapsed: false,
      },
    ]);
  const removeExperience = (id: string) =>
    setExperiences((e) => e.filter((x) => x.id !== id));
  const updateExperience = (
    id: string,
    key: keyof ExperienceEntry,
    val: unknown
  ) =>
    setExperiences((e) =>
      e.map((x) => (x.id === id ? { ...x, [key]: val } : x))
    );
  const addBullet = (id: string) =>
    setExperiences((e) =>
      e.map((x) => (x.id === id ? { ...x, bullets: [...x.bullets, ""] } : x))
    );
  const updateBullet = (id: string, idx: number, val: string) =>
    setExperiences((e) =>
      e.map((x) =>
        x.id === id
          ? { ...x, bullets: x.bullets.map((b, i) => (i === idx ? val : b)) }
          : x
      )
    );
  const removeBullet = (id: string, idx: number) =>
    setExperiences((e) =>
      e.map((x) =>
        x.id === id
          ? { ...x, bullets: x.bullets.filter((_, i) => i !== idx) }
          : x
      )
    );

  // Projects
  const addProject = () =>
    setProjects((p) => [
      ...p,
      {
        id: uid(),
        name: "",
        techStack: "",
        url: "",
        bullets: [""],
        collapsed: false,
      },
    ]);
  const removeProject = (id: string) =>
    setProjects((p) => p.filter((x) => x.id !== id));
  const updateProject = (id: string, key: keyof ProjectEntry, val: unknown) =>
    setProjects((p) => p.map((x) => (x.id === id ? { ...x, [key]: val } : x)));
  const addProjectBullet = (id: string) =>
    setProjects((p) =>
      p.map((x) => (x.id === id ? { ...x, bullets: [...x.bullets, ""] } : x))
    );
  const updateProjectBullet = (id: string, idx: number, val: string) =>
    setProjects((p) =>
      p.map((x) =>
        x.id === id
          ? { ...x, bullets: x.bullets.map((b, i) => (i === idx ? val : b)) }
          : x
      )
    );
  const removeProjectBullet = (id: string, idx: number) =>
    setProjects((p) =>
      p.map((x) =>
        x.id === id
          ? { ...x, bullets: x.bullets.filter((_, i) => i !== idx) }
          : x
      )
    );

  // Education
  const addEducation = () =>
    setEducation((e) => [
      ...e,
      {
        id: uid(),
        degree: "",
        school: "",
        startDate: "",
        endDate: "",
        details: "",
      },
    ]);
  const removeEducation = (id: string) =>
    setEducation((e) => e.filter((x) => x.id !== id));
  const updateEducation = (
    id: string,
    key: keyof EducationEntry,
    val: string
  ) =>
    setEducation((e) => e.map((x) => (x.id === id ? { ...x, [key]: val } : x)));

  // Certifications
  const addCertification = () =>
    setCertifications((c) => [
      ...c,
      { id: uid(), name: "", issuer: "", date: "" },
    ]);
  const removeCertification = (id: string) =>
    setCertifications((c) => c.filter((x) => x.id !== id));
  const updateCertification = (
    id: string,
    key: keyof CertificationEntry,
    val: string
  ) =>
    setCertifications((c) =>
      c.map((x) => (x.id === id ? { ...x, [key]: val } : x))
    );

  /* ─── PDF Export ─────────────────────────────────────────────── */

  const exportPDF = () => {
    setPreview(true);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  /* ─── Quality Checks ────────────────────────────────────────── */

  const bulletWarnings = useCallback(() => {
    const warnings: string[] = [];
    const weakPhrases = [
      "responsible for",
      "helped with",
      "worked on",
      "assisted in",
      "team player",
      "hardworking",
    ];
    for (const exp of experiences) {
      for (const b of exp.bullets) {
        const lower = b.toLowerCase().trim();
        if (!lower) continue;
        const startsWithVerb = STRONG_VERBS.some((v) =>
          lower.startsWith(v.toLowerCase())
        );
        if (!startsWithVerb && lower.length > 10) {
          warnings.push(
            `"${b.slice(0, 40)}…" — consider starting with a strong action verb`
          );
        }
        for (const weak of weakPhrases) {
          if (lower.includes(weak)) {
            warnings.push(
              `"${b.slice(0, 40)}…" — avoid "${weak}", use impact-driven language`
            );
          }
        }
      }
    }
    return warnings;
  }, [experiences]);

  /* ─── Tab Content ────────────────────────────────────────────── */

  const renderTab = () => {
    switch (tab) {
      case "Personal":
        return (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              value={personal.fullName}
              onChange={(v) => updatePersonal("fullName", v)}
              placeholder="John Doe"
            />
            <Input
              label="Target Role Title"
              value={personal.roleTitle}
              onChange={(v) => updatePersonal("roleTitle", v)}
              placeholder="Senior Software Engineer"
            />
            <Input
              label="Email"
              type="email"
              value={personal.email}
              onChange={(v) => updatePersonal("email", v)}
              placeholder="john@example.com"
            />
            <Input
              label="Phone"
              value={personal.phone}
              onChange={(v) => updatePersonal("phone", v)}
              placeholder="+1 555-0123"
            />
            <Input
              label="Location"
              value={personal.location}
              onChange={(v) => updatePersonal("location", v)}
              placeholder="San Francisco, CA"
            />
            <Input
              label="LinkedIn URL"
              value={personal.linkedin}
              onChange={(v) => updatePersonal("linkedin", v)}
              placeholder="linkedin.com/in/johndoe"
            />
            <Input
              label="GitHub URL"
              value={personal.github}
              onChange={(v) => updatePersonal("github", v)}
              placeholder="github.com/johndoe"
            />
            <Input
              label="Portfolio URL"
              value={personal.portfolio}
              onChange={(v) => updatePersonal("portfolio", v)}
              placeholder="johndoe.dev"
            />
          </div>
        );

      case "Summary":
        return (
          <div className="space-y-4">
            <Input
              label="Professional Summary (4-5 lines, high-impact)"
              value={summary}
              onChange={setSummary}
              textarea
              rows={5}
              placeholder="Results-driven Senior Software Engineer with 6+ years of experience building scalable, high-performance web applications. Proven track record of leading cross-functional teams, architecting microservices handling 1M+ daily requests, and reducing infrastructure costs by 40%. Deep expertise in TypeScript, React, Node.js, and cloud-native architectures."
            />
            <div className="border-border bg-surface-2 rounded-lg border p-3">
              <p className="text-primary mb-2 text-xs font-semibold tracking-wider uppercase">
                Tips for a strong summary
              </p>
              <ul className="text-muted space-y-1 text-xs">
                <li>• Lead with years of experience and core specialty</li>
                <li>• Include 1-2 measurable achievements</li>
                <li>• Mention key technologies relevant to your target role</li>
                <li>• Keep it to 4-5 lines maximum</li>
                <li>
                  • Avoid generic adjectives like &quot;hardworking&quot; or
                  &quot;passionate&quot;
                </li>
              </ul>
            </div>
          </div>
        );

      case "Skills":
        return (
          <div className="space-y-4">
            {skillGroups.map((sg) => (
              <div
                key={sg.id}
                className="border-border bg-surface flex items-start gap-3 rounded-lg border p-3"
              >
                <GripVertical className="text-muted/40 mt-2 h-4 w-4 shrink-0" />
                <div className="grid flex-1 gap-3 sm:grid-cols-[180px_1fr]">
                  <Input
                    label="Category"
                    value={sg.category}
                    onChange={(v) => updateSkillGroup(sg.id, "category", v)}
                    placeholder="e.g. Languages"
                  />
                  <Input
                    label="Skills (comma-separated)"
                    value={sg.skills}
                    onChange={(v) => updateSkillGroup(sg.id, "skills", v)}
                    placeholder="TypeScript, JavaScript, Python, Go"
                  />
                </div>
                <button
                  onClick={() => removeSkillGroup(sg.id)}
                  className="mt-6 cursor-pointer text-red-400 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <Btn variant="ghost" onClick={addSkillGroup}>
              <Plus className="h-3.5 w-3.5" /> Add Skill Group
            </Btn>
          </div>
        );

      case "Experience":
        return (
          <div className="space-y-4">
            {experiences.map((exp) => (
              <div
                key={exp.id}
                className="border-border bg-surface rounded-lg border p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <button
                    className="text-foreground flex cursor-pointer items-center gap-2 text-sm font-medium"
                    onClick={() =>
                      updateExperience(exp.id, "collapsed", !exp.collapsed)
                    }
                  >
                    {exp.collapsed ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronUp className="h-4 w-4" />
                    )}
                    {exp.jobTitle || exp.company
                      ? `${exp.jobTitle}${exp.company ? ` — ${exp.company}` : ""}`
                      : "New Experience"}
                  </button>
                  <button
                    onClick={() => removeExperience(exp.id)}
                    className="cursor-pointer text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {!exp.collapsed && (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        label="Job Title"
                        value={exp.jobTitle}
                        onChange={(v) =>
                          updateExperience(exp.id, "jobTitle", v)
                        }
                        placeholder="Senior Software Engineer"
                      />
                      <Input
                        label="Company"
                        value={exp.company}
                        onChange={(v) => updateExperience(exp.id, "company", v)}
                        placeholder="Acme Inc."
                      />
                      <Input
                        label="Start Date"
                        value={exp.startDate}
                        onChange={(v) =>
                          updateExperience(exp.id, "startDate", v)
                        }
                        placeholder="Jan 2022"
                      />
                      <Input
                        label="End Date"
                        value={exp.endDate}
                        onChange={(v) => updateExperience(exp.id, "endDate", v)}
                        placeholder="Present"
                      />
                    </div>

                    <div>
                      <SectionLabel>Bullet Points (impact-driven)</SectionLabel>
                      <div className="space-y-2">
                        {exp.bullets.map((b, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-muted mt-2.5 text-xs">•</span>
                            <textarea
                              className="border-border bg-surface-2 text-foreground placeholder:text-muted/60 focus:border-primary focus:ring-primary/30 w-full resize-y rounded-lg border px-3 py-2 text-sm transition-colors outline-none focus:ring-1"
                              value={b}
                              onChange={(e) =>
                                updateBullet(exp.id, idx, e.target.value)
                              }
                              placeholder="Led migration of monolith to microservices, reducing deploy time by 60% and improving uptime to 99.95%"
                              rows={2}
                            />
                            {exp.bullets.length > 1 && (
                              <button
                                onClick={() => removeBullet(exp.id, idx)}
                                className="mt-2 cursor-pointer text-red-400 hover:text-red-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      <Btn
                        variant="ghost"
                        onClick={() => addBullet(exp.id)}
                        className="mt-2"
                      >
                        <Plus className="h-3 w-3" /> Add Bullet
                      </Btn>
                    </div>
                  </div>
                )}
              </div>
            ))}

            <Btn variant="ghost" onClick={addExperience}>
              <Plus className="h-3.5 w-3.5" /> Add Experience
            </Btn>

            {/* Quality Warnings */}
            {bulletWarnings().length > 0 && (
              <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-3">
                <p className="mb-2 text-xs font-semibold tracking-wider text-yellow-400 uppercase">
                  Quality Suggestions
                </p>
                <ul className="space-y-1 text-xs text-yellow-300/80">
                  {bulletWarnings()
                    .slice(0, 5)
                    .map((w, i) => (
                      <li key={i}>⚠ {w}</li>
                    ))}
                </ul>
              </div>
            )}

            {/* Strong verbs reference */}
            <div className="border-border bg-surface-2 rounded-lg border p-3">
              <p className="text-primary mb-2 text-xs font-semibold tracking-wider uppercase">
                Strong Action Verbs
              </p>
              <p className="text-muted text-xs leading-relaxed">
                {STRONG_VERBS.join(" · ")}
              </p>
            </div>
          </div>
        );

      case "Projects":
        return (
          <div className="space-y-4">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="border-border bg-surface rounded-lg border p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <button
                    className="text-foreground flex cursor-pointer items-center gap-2 text-sm font-medium"
                    onClick={() =>
                      updateProject(proj.id, "collapsed", !proj.collapsed)
                    }
                  >
                    {proj.collapsed ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronUp className="h-4 w-4" />
                    )}
                    {proj.name || "New Project"}
                  </button>
                  <button
                    onClick={() => removeProject(proj.id)}
                    className="cursor-pointer text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {!proj.collapsed && (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        label="Project Name"
                        value={proj.name}
                        onChange={(v) => updateProject(proj.id, "name", v)}
                        placeholder="E-commerce Platform"
                      />
                      <Input
                        label="Tech Stack"
                        value={proj.techStack}
                        onChange={(v) => updateProject(proj.id, "techStack", v)}
                        placeholder="Next.js, TypeScript, PostgreSQL"
                      />
                    </div>
                    <Input
                      label="Project URL (optional)"
                      value={proj.url}
                      onChange={(v) => updateProject(proj.id, "url", v)}
                      placeholder="github.com/user/project"
                    />

                    <div>
                      <SectionLabel>Key Highlights</SectionLabel>
                      <div className="space-y-2">
                        {proj.bullets.map((b, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-muted mt-2.5 text-xs">•</span>
                            <textarea
                              className="border-border bg-surface-2 text-foreground placeholder:text-muted/60 focus:border-primary focus:ring-primary/30 w-full resize-y rounded-lg border px-3 py-2 text-sm transition-colors outline-none focus:ring-1"
                              value={b}
                              onChange={(e) =>
                                updateProjectBullet(
                                  proj.id,
                                  idx,
                                  e.target.value
                                )
                              }
                              placeholder="Built real-time collaboration system supporting 500+ concurrent users with WebSocket architecture"
                              rows={2}
                            />
                            {proj.bullets.length > 1 && (
                              <button
                                onClick={() =>
                                  removeProjectBullet(proj.id, idx)
                                }
                                className="mt-2 cursor-pointer text-red-400 hover:text-red-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      <Btn
                        variant="ghost"
                        onClick={() => addProjectBullet(proj.id)}
                        className="mt-2"
                      >
                        <Plus className="h-3 w-3" /> Add Bullet
                      </Btn>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <Btn variant="ghost" onClick={addProject}>
              <Plus className="h-3.5 w-3.5" /> Add Project
            </Btn>
          </div>
        );

      case "Education":
        return (
          <div className="space-y-4">
            {education.map((edu) => (
              <div
                key={edu.id}
                className="border-border bg-surface rounded-lg border p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-foreground text-sm font-medium">
                    {edu.degree || edu.school
                      ? `${edu.degree}${edu.school ? ` — ${edu.school}` : ""}`
                      : "New Education"}
                  </p>
                  <button
                    onClick={() => removeEducation(edu.id)}
                    className="cursor-pointer text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Degree"
                    value={edu.degree}
                    onChange={(v) => updateEducation(edu.id, "degree", v)}
                    placeholder="B.S. Computer Science"
                  />
                  <Input
                    label="School / University"
                    value={edu.school}
                    onChange={(v) => updateEducation(edu.id, "school", v)}
                    placeholder="MIT"
                  />
                  <Input
                    label="Start Date"
                    value={edu.startDate}
                    onChange={(v) => updateEducation(edu.id, "startDate", v)}
                    placeholder="2015"
                  />
                  <Input
                    label="End Date"
                    value={edu.endDate}
                    onChange={(v) => updateEducation(edu.id, "endDate", v)}
                    placeholder="2019"
                  />
                </div>
                <div className="mt-3">
                  <Input
                    label="Additional Details (optional)"
                    value={edu.details}
                    onChange={(v) => updateEducation(edu.id, "details", v)}
                    placeholder="GPA 3.8/4.0, Dean's List, Relevant coursework: Distributed Systems, ML"
                  />
                </div>
              </div>
            ))}
            <Btn variant="ghost" onClick={addEducation}>
              <Plus className="h-3.5 w-3.5" /> Add Education
            </Btn>
          </div>
        );

      case "Extras":
        return (
          <div className="space-y-6">
            {/* Certifications */}
            <div>
              <h3 className="text-foreground mb-3 text-sm font-semibold">
                Certifications
              </h3>
              <div className="space-y-3">
                {certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="border-border bg-surface flex items-start gap-3 rounded-lg border p-3"
                  >
                    <div className="grid flex-1 gap-3 sm:grid-cols-3">
                      <Input
                        label="Certification Name"
                        value={cert.name}
                        onChange={(v) =>
                          updateCertification(cert.id, "name", v)
                        }
                        placeholder="AWS Solutions Architect"
                      />
                      <Input
                        label="Issuer"
                        value={cert.issuer}
                        onChange={(v) =>
                          updateCertification(cert.id, "issuer", v)
                        }
                        placeholder="Amazon Web Services"
                      />
                      <Input
                        label="Date"
                        value={cert.date}
                        onChange={(v) =>
                          updateCertification(cert.id, "date", v)
                        }
                        placeholder="2024"
                      />
                    </div>
                    <button
                      onClick={() => removeCertification(cert.id)}
                      className="mt-6 cursor-pointer text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <Btn variant="ghost" onClick={addCertification}>
                  <Plus className="h-3.5 w-3.5" /> Add Certification
                </Btn>
              </div>
            </div>

            {/* Job Description */}
            <div>
              <h3 className="text-foreground mb-3 text-sm font-semibold">
                Target Job Description (optional)
              </h3>
              <Input
                label="Paste the job description here for ATS keyword matching"
                value={jobDescription}
                onChange={setJobDescription}
                textarea
                rows={6}
                placeholder="Paste the full job description here. The CV preview will highlight matching keywords to help you optimize your resume."
              />
              {jobDescription && (
                <div className="border-border bg-surface-2 mt-3 rounded-lg border p-3">
                  <p className="text-primary mb-2 text-xs font-semibold tracking-wider uppercase">
                    Detected Keywords
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {extractKeywords(jobDescription).map((kw, i) => (
                      <span
                        key={i}
                        className="bg-primary/10 text-primary rounded-md px-2 py-0.5 text-xs"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
    }
  };

  /* ─── CV Preview ─────────────────────────────────────────────── */

  const renderPreview = () => {
    const contactParts = [
      personal.email,
      personal.phone,
      personal.location,
      personal.linkedin,
      personal.github,
      personal.portfolio,
    ].filter(Boolean);

    const filledSkills = skillGroups.filter(
      (sg) => sg.category.trim() && sg.skills.trim()
    );
    const filledExperiences = experiences.filter(
      (e) => e.jobTitle.trim() || e.company.trim()
    );
    const filledProjects = projects.filter((p) => p.name.trim());
    const filledEducation = education.filter(
      (e) => e.degree.trim() || e.school.trim()
    );
    const filledCerts = certifications.filter((c) => c.name.trim());

    return (
      <div
        ref={printRef}
        className="cv-preview border-border mx-auto max-w-[800px] rounded-xl border bg-white p-8 text-black shadow-lg print:border-0 print:p-0 print:shadow-none"
      >
        {/* Header */}
        <div className="mb-1 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            {personal.fullName || "Your Name"}
          </h1>
          {personal.roleTitle && (
            <p className="mt-0.5 text-base font-medium text-gray-600">
              {personal.roleTitle}
            </p>
          )}
          {contactParts.length > 0 && (
            <p className="mt-1.5 text-xs text-gray-500">
              {contactParts.join("  |  ")}
            </p>
          )}
        </div>

        <hr className="my-3 border-gray-300" />

        {/* Summary */}
        {summary.trim() && (
          <section className="mb-4">
            <h2 className="mb-1.5 text-xs font-bold tracking-widest text-gray-800 uppercase">
              Professional Summary
            </h2>
            <p className="text-sm leading-relaxed whitespace-pre-line text-gray-700">
              {summary}
            </p>
          </section>
        )}

        {/* Skills */}
        {filledSkills.length > 0 && (
          <section className="mb-4">
            <h2 className="mb-1.5 text-xs font-bold tracking-widest text-gray-800 uppercase">
              Skills
            </h2>
            <div className="space-y-0.5">
              {filledSkills.map((sg) => (
                <p key={sg.id} className="text-sm text-gray-700">
                  <span className="font-semibold">{sg.category}:</span>{" "}
                  {sg.skills}
                </p>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {filledExperiences.length > 0 && (
          <section className="mb-4">
            <h2 className="mb-2 text-xs font-bold tracking-widest text-gray-800 uppercase">
              Professional Experience
            </h2>
            <div className="space-y-3">
              {filledExperiences.map((exp) => (
                <div key={exp.id}>
                  <div className="flex items-baseline justify-between">
                    <p className="text-sm font-semibold text-gray-900">
                      {exp.jobTitle}
                      {exp.company ? ` — ${exp.company}` : ""}
                    </p>
                    {(exp.startDate || exp.endDate) && (
                      <p className="shrink-0 text-xs text-gray-500">
                        {exp.startDate}
                        {exp.endDate ? ` – ${exp.endDate}` : ""}
                      </p>
                    )}
                  </div>
                  <ul className="mt-1 space-y-0.5">
                    {exp.bullets
                      .filter((b) => b.trim())
                      .map((b, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-gray-700"
                        >
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gray-400" />
                          <span>{b}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {filledProjects.length > 0 && (
          <section className="mb-4">
            <h2 className="mb-2 text-xs font-bold tracking-widest text-gray-800 uppercase">
              Projects
            </h2>
            <div className="space-y-3">
              {filledProjects.map((proj) => (
                <div key={proj.id}>
                  <div className="flex items-baseline justify-between">
                    <p className="text-sm font-semibold text-gray-900">
                      {proj.name}
                      {proj.techStack ? (
                        <span className="ml-2 font-normal text-gray-500">
                          ({proj.techStack})
                        </span>
                      ) : null}
                    </p>
                    {proj.url && (
                      <p className="shrink-0 text-xs text-gray-500">
                        {proj.url}
                      </p>
                    )}
                  </div>
                  <ul className="mt-1 space-y-0.5">
                    {proj.bullets
                      .filter((b) => b.trim())
                      .map((b, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-gray-700"
                        >
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gray-400" />
                          <span>{b}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {filledEducation.length > 0 && (
          <section className="mb-4">
            <h2 className="mb-2 text-xs font-bold tracking-widest text-gray-800 uppercase">
              Education
            </h2>
            <div className="space-y-2">
              {filledEducation.map((edu) => (
                <div key={edu.id}>
                  <div className="flex items-baseline justify-between">
                    <p className="text-sm font-semibold text-gray-900">
                      {edu.degree}
                      {edu.school ? ` — ${edu.school}` : ""}
                    </p>
                    {(edu.startDate || edu.endDate) && (
                      <p className="shrink-0 text-xs text-gray-500">
                        {edu.startDate}
                        {edu.endDate ? ` – ${edu.endDate}` : ""}
                      </p>
                    )}
                  </div>
                  {edu.details && (
                    <p className="mt-0.5 text-sm text-gray-600">
                      {edu.details}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications */}
        {filledCerts.length > 0 && (
          <section>
            <h2 className="mb-1.5 text-xs font-bold tracking-widest text-gray-800 uppercase">
              Certifications
            </h2>
            <div className="space-y-0.5">
              {filledCerts.map((cert) => (
                <p key={cert.id} className="text-sm text-gray-700">
                  <span className="font-semibold">{cert.name}</span>
                  {cert.issuer ? ` — ${cert.issuer}` : ""}
                  {cert.date ? ` (${cert.date})` : ""}
                </p>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  };

  /* ─── Render ─────────────────────────────────────────────────── */

  return (
    <>
      {/* Print-only styles */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          .cv-preview, .cv-preview * { visibility: visible !important; }
          .cv-preview {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 40px !important;
            font-size: 12px;
          }
        }
      `}</style>

      <div className="space-y-6 print:hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <Btn
            variant={preview ? "ghost" : "primary"}
            onClick={() => setPreview(false)}
          >
            <Edit3 className="h-3.5 w-3.5" /> Editor
          </Btn>
          <Btn
            variant={preview ? "primary" : "ghost"}
            onClick={() => setPreview(true)}
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </Btn>
          <Btn variant="ghost" onClick={exportPDF}>
            <Download className="h-3.5 w-3.5" /> Export PDF
          </Btn>
        </div>

        {preview ? (
          renderPreview()
        ) : (
          <>
            {/* Tab navigation */}
            <div className="border-border bg-surface flex flex-wrap gap-1 rounded-xl border p-1">
              {TABS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={cn(
                    "cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                    tab === t
                      ? "bg-primary text-white"
                      : "text-muted hover:text-foreground hover:bg-surface-2"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="border-border bg-surface rounded-xl border p-5">
              {renderTab()}
            </div>

            {/* Navigation buttons */}
            <div className="flex justify-between">
              <Btn
                variant="ghost"
                onClick={() => {
                  const idx = TABS.indexOf(tab);
                  if (idx > 0) setTab(TABS[idx - 1]);
                }}
                disabled={tab === TABS[0]}
              >
                ← Previous
              </Btn>
              {tab === TABS[TABS.length - 1] ? (
                <Btn variant="primary" onClick={() => setPreview(true)}>
                  Preview CV →
                </Btn>
              ) : (
                <Btn
                  variant="primary"
                  onClick={() => {
                    const idx = TABS.indexOf(tab);
                    if (idx < TABS.length - 1) setTab(TABS[idx + 1]);
                  }}
                >
                  Next →
                </Btn>
              )}
            </div>
          </>
        )}
      </div>

      {/* Print-only preview (always rendered for print) */}
      <div className="hidden print:block">{renderPreview()}</div>
    </>
  );
}

/* ─── Keyword Extraction ─────────────────────────────────────────── */

function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    "the",
    "a",
    "an",
    "and",
    "or",
    "but",
    "in",
    "on",
    "at",
    "to",
    "for",
    "of",
    "with",
    "by",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "being",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "will",
    "would",
    "could",
    "should",
    "may",
    "might",
    "can",
    "shall",
    "it",
    "its",
    "this",
    "that",
    "these",
    "those",
    "we",
    "you",
    "they",
    "our",
    "your",
    "their",
    "as",
    "from",
    "about",
    "into",
    "through",
    "during",
    "before",
    "after",
    "above",
    "below",
    "between",
    "same",
    "than",
    "too",
    "very",
    "just",
    "if",
    "not",
    "no",
    "all",
    "each",
    "every",
    "both",
    "few",
    "more",
    "most",
    "other",
    "some",
    "such",
    "only",
    "own",
    "so",
    "up",
    "out",
    "also",
    "how",
    "who",
    "what",
    "when",
    "where",
    "which",
    "while",
    "able",
    "must",
    "need",
    "like",
    "well",
    "including",
    "within",
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  const freq = new Map<string, number>();
  for (const w of words) {
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }

  return [...freq.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word]) => word);
}
