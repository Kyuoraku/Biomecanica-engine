export const EVIDENCE_SERVER_PORT = 4173;

export const EVIDENCE_BASE_URL = `http://localhost:${EVIDENCE_SERVER_PORT}`;

export const EVIDENCE_FOLDER = "evidence";

export const LOCAL_EVIDENCE_FOLDER = "evidence/local";

export const EVIDENCE_PR_VARIABLE = "EVIDENCE_PR";

export const SOFTWARE_WEBGL_EVIDENCE_FOLDER = "evidence/pr-3";

export const DESKTOP_VIEWPORT = { width: 1400, height: 1000 } as const;

export const PHONE_VIEWPORT = { width: 390, height: 844 } as const;

export const VIEWPORTS_BY_PROJECT = {
  desktop: DESKTOP_VIEWPORT,
  phone: PHONE_VIEWPORT,
} as const;

export const SOFTWARE_WEBGL_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];

export const SOFTWARE_RENDERER_PATTERN = /swiftshader/i;

export const GPU_RENDERER_EXAMPLE = "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)";

export const EVIDENCE_DEFAULT_LOCALE = "es-AR";
