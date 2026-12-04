import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DOCKER_NEXT_PUBLIC_BUILD_ARGS } from "@/lib/server/dockerPublicBuildArgs";

describe("Docker NEXT_PUBLIC build args", () => {
  it("Dockerfile declara todos os ARG públicos do catálogo", () => {
    const dockerfile = fs.readFileSync(path.join(process.cwd(), "Dockerfile"), "utf8");
    const missing = DOCKER_NEXT_PUBLIC_BUILD_ARGS.filter(
      (name) => !new RegExp(`^ARG ${name}$`, "m").test(dockerfile)
    );
    expect(missing).toEqual([]);
  });

  it("docker-compose repassa build args públicos", () => {
    const compose = fs.readFileSync(path.join(process.cwd(), "docker-compose.yml"), "utf8");
    const missing = DOCKER_NEXT_PUBLIC_BUILD_ARGS.filter((name) => !compose.includes(`${name}:`));
    expect(missing).toEqual([]);
  });
});