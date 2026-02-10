"use server";

import fs from "node:fs/promises";
import path from "path";

// ADD CONFIG KEY IF YOU WANT TO ADD OTHER CONFIGS FOR BETTER INTELLISENSE
type ConfigKeys = "ORDER_CUTOFF_TIME" | "CUTOFF_ENABLE";

const CONFIG_FILE = path.join(process.cwd(), "config.txt");

export async function setAppConfig(key: ConfigKeys, value: string) {
  try {
    // Read existing config or start with empty string if file doesn't exist
    const content = await fs.readFile(CONFIG_FILE, { encoding: "utf8" }).catch(() => "");

    // Split into lines and create config entries map
    const configs = new Map(
      content
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const [key, ...values] = line.split("=");
          return [key, values.join("=")] as const;
        }),
    );

    // Update or add new config
    configs.set(key, value);

    // Write back to file
    const newContent = Array.from(configs.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join("\n");

    await fs.writeFile(CONFIG_FILE, newContent, { encoding: "utf8" });
  } catch (err) {
    // Silently handle errors
  }
}

export async function getAppConfig(key: ConfigKeys): Promise<string | undefined> {
  try {
    const content = await fs.readFile(CONFIG_FILE, { encoding: "utf8" });
    const lines = content.split("\n");

    for (const line of lines) {
      const [currentKey, ...rest] = line.split("=");
      if (currentKey === key) {
        return rest.join("=");
      }
    }

    return undefined; // Key not found
  } catch (err) {
    // console.error("Error getting app config:", err);
    return undefined;
  }
}
