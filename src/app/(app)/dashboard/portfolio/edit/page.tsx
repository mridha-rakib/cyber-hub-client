"use client";

import { useState } from "react";

import { ErrorState, PageLoading } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  isSafeHttpUrl,
  nextSortOrder,
  URL_FIELD_MESSAGE,
} from "@/features/portfolio/portfolio-editing";
import { type EditorField, PortfolioItemList } from "@/features/portfolio/portfolio-item-list";
import {
  useCreateAchievement,
  useCreateCertification,
  useCreateEvidence,
  useCreateLink,
  useCreateProject,
  useCreateSkill,
  useDeleteAchievement,
  useDeleteCertification,
  useDeleteEvidence,
  useDeleteLink,
  useDeleteProject,
  useDeleteSkill,
  useOwnPortfolio,
  useReorderPortfolioItems,
  useUpdateAchievement,
  useUpdateCertification,
  useUpdateEvidence,
  useUpdateLink,
  useUpdateProject,
  useUpdateSkill,
} from "@/hooks/use-portfolio";

// Editable fields per item type: exactly the content fields of each
// API-PORT-005/008/011/014/017/020 update schema. isPublic has its own
// control, sortOrder is set only by the move buttons, and the achievement
// internshipId link is not user-editable here.
const SKILL_FIELDS: EditorField[] = [{ key: "name", kind: "required-text", label: "Name" }];
const LINK_FIELDS: EditorField[] = [
  { key: "url", kind: "required-text", label: "URL", format: "url" },
  { key: "label", kind: "optional-text", label: "Label" },
];
const PROJECT_FIELDS: EditorField[] = [
  { key: "title", kind: "required-text", label: "Title" },
  { key: "description", kind: "optional-text", label: "Description", multiline: true },
  { key: "links", kind: "list", label: "Project links", format: "url" },
  { key: "skills", kind: "list", label: "Project skills" },
];
const CERTIFICATION_FIELDS: EditorField[] = [
  { key: "title", kind: "required-text", label: "Title" },
  { key: "issuer", kind: "optional-text", label: "Issuer" },
  { key: "credentialUrl", kind: "optional-text", label: "Credential URL", format: "url" },
];
const EVIDENCE_FIELDS: EditorField[] = [
  { key: "title", kind: "required-text", label: "Title" },
  { key: "description", kind: "optional-text", label: "Description", multiline: true },
];
const ACHIEVEMENT_FIELDS: EditorField[] = EVIDENCE_FIELDS;

const byCreatedAt = (item: { createdAt: string }) => item.createdAt;

/** UI-LRN-004 Portfolio editor (/dashboard/portfolio/edit). */
export default function PortfolioEditorPage() {
  const { data, isPending, isError, isFetching, refetch } = useOwnPortfolio();
  const reorder = useReorderPortfolioItems();

  const createSkill = useCreateSkill();
  const updateSkill = useUpdateSkill();
  const deleteSkill = useDeleteSkill();
  const [skillName, setSkillName] = useState("");

  const createLink = useCreateLink();
  const updateLink = useUpdateLink();
  const deleteLink = useDeleteLink();
  const [linkUrl, setLinkUrl] = useState("");
  const [linkLabel, setLinkLabel] = useState("");

  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const createCertification = useCreateCertification();
  const updateCertification = useUpdateCertification();
  const deleteCertification = useDeleteCertification();
  const [certTitle, setCertTitle] = useState("");
  const [certIssuer, setCertIssuer] = useState("");

  const createEvidence = useCreateEvidence();
  const updateEvidence = useUpdateEvidence();
  const deleteEvidence = useDeleteEvidence();
  const [evidenceTitle, setEvidenceTitle] = useState("");

  const createAchievement = useCreateAchievement();
  const updateAchievement = useUpdateAchievement();
  const deleteAchievement = useDeleteAchievement();
  const [achievementTitle, setAchievementTitle] = useState("");

  const linkUrlInvalid = linkUrl.trim() !== "" && !isSafeHttpUrl(linkUrl.trim());

  if (isPending) return <PageLoading />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Edit Portfolio</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Skills</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <PortfolioItemList
            noun="skill"
            items={data.skills}
            fields={SKILL_FIELDS}
            renderLabel={(s) => s.name}
            isRefreshing={isFetching}
            onSaveFields={(id, input) => updateSkill.mutateAsync({ id, input })}
            onTogglePublic={(s) =>
              updateSkill.mutateAsync({ id: s.id, input: { isPublic: !s.isPublic } })
            }
            onDelete={(id) => deleteSkill.mutateAsync(id)}
            onSaveOrder={(updates) => reorder.mutateAsync({ kind: "skills", updates })}
          />
          <div className="flex gap-2">
            <Input
              placeholder="Skill name"
              aria-label="New skill name"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
            />
            <Button
              onClick={() =>
                createSkill.mutate(
                  { name: skillName, isPublic: false, sortOrder: nextSortOrder(data.skills) },
                  { onSuccess: () => setSkillName("") },
                )
              }
              disabled={!skillName.trim() || createSkill.isPending}
            >
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Links</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <PortfolioItemList
            noun="link"
            items={data.links}
            fields={LINK_FIELDS}
            renderLabel={(l) => l.label || l.url}
            renderDetail={(l) => (l.label ? l.url : null)}
            getTieBreak={byCreatedAt}
            isRefreshing={isFetching}
            onSaveFields={(id, input) => updateLink.mutateAsync({ id, input })}
            onTogglePublic={(l) =>
              updateLink.mutateAsync({ id: l.id, input: { isPublic: !l.isPublic } })
            }
            onDelete={(id) => deleteLink.mutateAsync(id)}
            onSaveOrder={(updates) => reorder.mutateAsync({ kind: "links", updates })}
          />
          <div className="flex gap-2">
            <Input
              placeholder="https://…"
              aria-label="New link URL"
              value={linkUrl}
              aria-invalid={linkUrlInvalid || undefined}
              aria-describedby={linkUrlInvalid ? "new-link-url-error" : undefined}
              onChange={(e) => setLinkUrl(e.target.value)}
            />
            <Input
              placeholder="Label (optional)"
              aria-label="New link label"
              value={linkLabel}
              onChange={(e) => setLinkLabel(e.target.value)}
            />
            <Button
              onClick={() =>
                createLink.mutate(
                  {
                    url: linkUrl.trim(),
                    label: linkLabel || undefined,
                    isPublic: false,
                    sortOrder: nextSortOrder(data.links),
                  },
                  {
                    onSuccess: () => {
                      setLinkUrl("");
                      setLinkLabel("");
                    },
                  },
                )
              }
              disabled={!linkUrl.trim() || linkUrlInvalid || createLink.isPending}
            >
              Add
            </Button>
          </div>
          {linkUrlInvalid && (
            <p id="new-link-url-error" className="text-xs text-destructive">
              {URL_FIELD_MESSAGE}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Projects</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <PortfolioItemList
            noun="project"
            items={data.projects}
            fields={PROJECT_FIELDS}
            renderLabel={(p) => p.title}
            renderDetail={(p) => p.description || null}
            getTieBreak={byCreatedAt}
            isRefreshing={isFetching}
            onSaveFields={(id, input) => updateProject.mutateAsync({ id, input })}
            onTogglePublic={(p) =>
              updateProject.mutateAsync({ id: p.id, input: { isPublic: !p.isPublic } })
            }
            onDelete={(id) => deleteProject.mutateAsync(id)}
            onSaveOrder={(updates) => reorder.mutateAsync({ kind: "projects", updates })}
          />
          <div className="flex gap-2">
            <Input
              placeholder="Project title"
              aria-label="New project title"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
            />
            <Input
              placeholder="Description (optional)"
              aria-label="New project description"
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
            />
            <Button
              onClick={() =>
                createProject.mutate(
                  {
                    title: projectTitle,
                    description: projectDescription || undefined,
                    isPublic: false,
                    sortOrder: nextSortOrder(data.projects),
                  },
                  {
                    onSuccess: () => {
                      setProjectTitle("");
                      setProjectDescription("");
                    },
                  },
                )
              }
              disabled={!projectTitle.trim() || createProject.isPending}
            >
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">External Certifications</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <PortfolioItemList
            noun="certification"
            items={data.certifications}
            fields={CERTIFICATION_FIELDS}
            renderLabel={(c) => c.title}
            renderDetail={(c) => c.issuer || null}
            isRefreshing={isFetching}
            onSaveFields={(id, input) => updateCertification.mutateAsync({ id, input })}
            onTogglePublic={(c) =>
              updateCertification.mutateAsync({ id: c.id, input: { isPublic: !c.isPublic } })
            }
            onDelete={(id) => deleteCertification.mutateAsync(id)}
            onSaveOrder={(updates) => reorder.mutateAsync({ kind: "certifications", updates })}
          />
          <div className="flex gap-2">
            <Input
              placeholder="Certification title"
              aria-label="New certification title"
              value={certTitle}
              onChange={(e) => setCertTitle(e.target.value)}
            />
            <Input
              placeholder="Issuer (optional)"
              aria-label="New certification issuer"
              value={certIssuer}
              onChange={(e) => setCertIssuer(e.target.value)}
            />
            <Button
              onClick={() =>
                createCertification.mutate(
                  {
                    title: certTitle,
                    issuer: certIssuer || undefined,
                    isPublic: false,
                    sortOrder: nextSortOrder(data.certifications),
                  },
                  {
                    onSuccess: () => {
                      setCertTitle("");
                      setCertIssuer("");
                    },
                  },
                )
              }
              disabled={!certTitle.trim() || createCertification.isPending}
            >
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Evidence</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <PortfolioItemList
            noun="evidence item"
            items={data.evidence}
            fields={EVIDENCE_FIELDS}
            renderLabel={(e) => e.title}
            renderDetail={(e) => e.description || null}
            getTieBreak={byCreatedAt}
            isRefreshing={isFetching}
            onSaveFields={(id, input) => updateEvidence.mutateAsync({ id, input })}
            onTogglePublic={(e) =>
              updateEvidence.mutateAsync({ id: e.id, input: { isPublic: !e.isPublic } })
            }
            onDelete={(id) => deleteEvidence.mutateAsync(id)}
            onSaveOrder={(updates) => reorder.mutateAsync({ kind: "evidence", updates })}
          />
          <div className="flex gap-2">
            <Input
              placeholder="Evidence title"
              aria-label="New evidence title"
              value={evidenceTitle}
              onChange={(e) => setEvidenceTitle(e.target.value)}
            />
            <Button
              onClick={() =>
                createEvidence.mutate(
                  {
                    title: evidenceTitle,
                    isPublic: false,
                    sortOrder: nextSortOrder(data.evidence),
                  },
                  { onSuccess: () => setEvidenceTitle("") },
                )
              }
              disabled={!evidenceTitle.trim() || createEvidence.isPending}
            >
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Achievements</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <PortfolioItemList
            noun="achievement"
            items={data.achievements}
            fields={ACHIEVEMENT_FIELDS}
            renderLabel={(a) => a.title}
            renderDetail={(a) => a.description || null}
            isRefreshing={isFetching}
            onSaveFields={(id, input) => updateAchievement.mutateAsync({ id, input })}
            onTogglePublic={(a) =>
              updateAchievement.mutateAsync({ id: a.id, input: { isPublic: !a.isPublic } })
            }
            onDelete={(id) => deleteAchievement.mutateAsync(id)}
            onSaveOrder={(updates) => reorder.mutateAsync({ kind: "achievements", updates })}
          />
          <div className="flex gap-2">
            <Input
              placeholder="Achievement title"
              aria-label="New achievement title"
              value={achievementTitle}
              onChange={(e) => setAchievementTitle(e.target.value)}
            />
            <Button
              onClick={() =>
                createAchievement.mutate(
                  {
                    title: achievementTitle,
                    isPublic: false,
                    sortOrder: nextSortOrder(data.achievements),
                  },
                  { onSuccess: () => setAchievementTitle("") },
                )
              }
              disabled={!achievementTitle.trim() || createAchievement.isPending}
            >
              Add
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
