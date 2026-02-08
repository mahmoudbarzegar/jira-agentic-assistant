export const ROLES = [
  "product-owner",
  "developer",
  "project-manager",
  "qa-engineer",
  "tech-lead",
  "scrum-master",
] as const;

export type Role = (typeof ROLES)[number];

export interface RoleMetadata {
  id: Role;
  label: string;
  description: string;
  icon: string;
}

export const ROLE_METADATA: Record<Role, RoleMetadata> = {
  "product-owner": {
    id: "product-owner",
    label: "Product Owner",
    description:
      "Business value, user impact, backlog prioritization, acceptance criteria",
    icon: "Target",
  },
  developer: {
    id: "developer",
    label: "Software Developer",
    description:
      "Technical root cause, implementation complexity, code areas, tech debt",
    icon: "Code",
  },
  "project-manager": {
    id: "project-manager",
    label: "Project Manager",
    description:
      "Timelines, resource allocation, risks, cross-team dependencies",
    icon: "Calendar",
  },
  "qa-engineer": {
    id: "qa-engineer",
    label: "QA Engineer",
    description:
      "Test cases, regression risk, quality patterns, edge cases",
    icon: "ShieldCheck",
  },
  "tech-lead": {
    id: "tech-lead",
    label: "Tech Lead",
    description:
      "Architecture impact, design decisions, code review priorities",
    icon: "Layers",
  },
  "scrum-master": {
    id: "scrum-master",
    label: "Scrum Master",
    description:
      "Workflow bottlenecks, sprint planning, sizing, process improvements",
    icon: "RotateCcw",
  },
};
