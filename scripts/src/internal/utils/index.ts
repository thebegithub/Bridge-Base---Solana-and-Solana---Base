import { execSync } from "child_process";

export async function findGitRoot(): Promise<string> {
  try {
    const gitRoot = execSync("git rev-parse --show-toplevel").toString().trim();
    return gitRoot;
  } catch (error) {
    throw new Error("Not in a git repository or git not found");
  }
}

export * from "./cli";
