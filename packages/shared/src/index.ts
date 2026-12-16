// Contracts shared by all services. Changes need approval from every affected owner.
export const DEPLOYMENT_STATES = [
  "QUEUED",
  "BUILDING",
  "READY",
  "FAILED",
  "CANCELLED",
] as const;
export type DeploymentState = (typeof DEPLOYMENT_STATES)[number];
