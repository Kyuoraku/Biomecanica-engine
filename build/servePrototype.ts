import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Plugin } from "vite";
import { PROTOTYPE_PATH } from "../src/constants/routes";
import {
  BUILD_OUTPUT_FOLDER,
  HTML_CONTENT_TYPE,
  PROTOTYPE_OUTPUT_FILE,
  PROTOTYPE_SOURCE_FILE,
} from "./constants/prototype";

export function servePrototype(): Plugin {
  return {
    name: "serve-prototype",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url !== PROTOTYPE_PATH) {
          next();
          return;
        }
        response.setHeader("content-type", HTML_CONTENT_TYPE);
        response.end(readFileSync(PROTOTYPE_SOURCE_FILE));
      });
    },
    closeBundle() {
      const output = join(BUILD_OUTPUT_FOLDER, PROTOTYPE_OUTPUT_FILE);
      mkdirSync(dirname(output), { recursive: true });
      copyFileSync(PROTOTYPE_SOURCE_FILE, output);
    },
  };
}
