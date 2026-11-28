// Runs Vitest from the project folder's real path. On Windows a terminal can
// report the folder as "c:\..." instead of "C:\...", which makes Vitest load
// its own modules twice and every test fail ("Invalid Chai property",
// "No test suite found"). Both the working folder and Vitest itself are
// switched to their real spelling before it starts.
import { realpathSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

process.chdir(realpathSync.native(process.cwd()));
const cli = realpathSync.native(fileURLToPath(import.meta.resolve("vitest/vitest.mjs")));
await import(pathToFileURL(cli).href);
