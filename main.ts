import { mkdirSync, writeFileSync } from "node:fs";
import { entry } from "./line.ts";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");
