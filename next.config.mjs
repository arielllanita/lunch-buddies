import { execSync } from "child_process";

function getCommitHash() {
  try {
    return (
      process.env.VERCEL_GIT_COMMIT_SHA ||
      process.env.GIT_COMMIT_SHA ||
      execSync("git rev-parse HEAD").toString().trim()
    );
  } catch {
    return "unknown";
  }
}

const commitHash = getCommitHash();

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    GIT_COMMIT_SHA: commitHash,
    GIT_COMMIT_SHORT: commitHash.slice(0, 7),
  },
  generateBuildId: () => commitHash,
};

export default nextConfig;
