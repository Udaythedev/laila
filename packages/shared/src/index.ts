// Contracts shared by all services. Changes need approval from every affected owner.
import { z } from "zod";

export const DEPLOYMENT_STATES = [
  "QUEUED",
  "BUILDING",
  "READY",
  "FAILED",
  "CANCELLED",
] as const;

export type DeploymentState = (typeof DEPLOYMENT_STATES)[number];

export const DeploymentStateSchema = z.enum(DEPLOYMENT_STATES);

export const ALLOWED_DEPLOYMENT_TRANSITIONS: Record<
  DeploymentState,
  readonly DeploymentState[]
> = {
  QUEUED: ["BUILDING", "FAILED", "CANCELLED"],
  BUILDING: ["READY", "FAILED", "CANCELLED"],
  READY: [],
  FAILED: [],
  CANCELLED: [],
};

export const BuildJobPayloadSchema = z.object({
  deploymentId: z.string().uuid(),
  functionId: z.string().uuid(),
  userId: z.string().uuid(),
  version: z.number().int().positive(),
  sourceUrl: z.string().url(),
  runtime: z.string().min(1),
  entrypoint: z.string().min(1).default("index.js"),
  createdAt: z.string().datetime(),
});

export type BuildJobPayload = z.infer<typeof BuildJobPayloadSchema>;