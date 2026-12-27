export interface PlatformModule {
  id: string;
  name: string;
  path: string;
  enabled: boolean;
}

/**
 * Feature flags are controlled through Vite environment variables.
 * Set VITE_ENABLE_MEMBERS=true, etc. in apps/web/.env to enable a module.
 */
const isEnabled = (value: string | undefined): boolean =>
  value?.trim().toLowerCase() === "true";

export const platformModules: PlatformModule[] = [
  {
    id: "members",
    name: "Members",
    path: "/members",
    enabled: isEnabled(import.meta.env.VITE_ENABLE_MEMBERS),
  },
  {
    id: "events",
    name: "Events",
    path: "/events",
    enabled: isEnabled(import.meta.env.VITE_ENABLE_EVENTS),
  },
  {
    id: "finance",
    name: "Finance",
    path: "/finance",
    enabled: isEnabled(import.meta.env.VITE_ENABLE_FINANCE),
  },
];

export const enabledModules = platformModules.filter(
  (module) => module.enabled,
);
