import { describe, expect, it } from "vitest";

import { shouldRegisterAppServiceWorker } from "@/lib/pwa";

const published = {
  isProduction: true,
  hostname: "rupee-spending-rhythm.lovable.app",
  isFramed: false,
  search: "",
};

describe("app service worker registration safety", () => {
  it("allows the published app", () => {
    expect(shouldRegisterAppServiceWorker(published)).toBe(true);
  });

  it("allows a published custom domain", () => {
    expect(shouldRegisterAppServiceWorker({ ...published, hostname: "money.example.com" })).toBe(true);
  });

  it("never registers in development", () => {
    expect(shouldRegisterAppServiceWorker({ ...published, isProduction: false })).toBe(false);
  });

  it("never registers inside a preview iframe", () => {
    expect(shouldRegisterAppServiceWorker({ ...published, isFramed: true })).toBe(false);
  });

  it.each([
    "id-preview--bee12b59-d55c-4a5c-af73-53ac905d034f.lovable.app",
    "preview-12--bee12b59-d55c-4a5c-af73-53ac905d034f.lovable.app",
    "preview-workspace--bee12b59-d55c-4a5c-af73-53ac905d034f.gpt-eng.com",
    "project--bee12b59-d55c-4a5c-af73-53ac905d034f-dev.lovable.app",
    "example.lovableproject.com",
    "example.lovableproject-dev.com",
    "example.beta.lovable.dev",
  ])("unregisters rather than registering on %s", (hostname) => {
    expect(shouldRegisterAppServiceWorker({ ...published, hostname })).toBe(false);
  });

  it("supports the ?sw=off kill switch", () => {
    expect(shouldRegisterAppServiceWorker({ ...published, search: "?sw=off" })).toBe(false);
  });
});
