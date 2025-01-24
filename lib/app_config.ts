"use server";

import fs from "node:fs/promises";
import path from "path";

// ADD CONFIG KEY IF YOU WANT TO ADD OTHER CONFIGS FOR BETTER INTELLISENSE
type ConfigKeys = "ORDER_CUTOFF_TIME" | "CUTOFF_ENABLE";

const CONFIG_FILE = path.join(process.cwd(), "config.txt");

export async function setAppConfig(key: ConfigKeys, value: string) {
  try {
    let content = "";
    try {
      content = await fs.readFile(CONFIG_FILE, { encoding: "utf8" });
    } catch (err) {}

    const lines = content.split("\n").filter((line) => line.trim());
    let found = false;

    const updatedLines = lines.map((line) => {
      const [currentKey] = line.split("=");
      if (currentKey === key) {
        found = true;
        return `${key}=${value}`;
      }
      return line;
    });

    if (!found) {
      updatedLines.push(`${key}=${value}`);
    }

    await fs.writeFile(CONFIG_FILE, updatedLines.join("\n"), { encoding: "utf8" });
  } catch (err) {
    // console.error("Error setting app config:", err);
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
