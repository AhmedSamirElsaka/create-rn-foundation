// @ts-check

import { HELP_TEXT, finalizeOptions, parseArgs } from './args.js';
import { ensurePackageManager } from './command.js';
import { createProject, formatPlan } from './create-project.js';
import { promptMissing } from './prompts.js';
import { resolveVersions } from './versions.js';

/** @param {string[]} args */
export async function main(args) {
  const parsed = parseArgs(args);
  if (parsed.help) {
    console.log(HELP_TEXT);
    return;
  }

  const prompted = await promptMissing(parsed);
  const options = finalizeOptions(prompted);

  await ensurePackageManager(options.packageManager);
  console.log(
    `Checking npm for ${options.versionPolicy === 'latest' ? 'latest stable' : 'pinned'} versions…`,
  );
  const versions = await resolveVersions(options.versionPolicy);

  console.log(`
create-rn-foundation
────────────────────
${formatPlan(options, versions)}
`);

  if (options.dryRun) {
    console.log('Dry run complete. No files were written.');
    return;
  }

  await createProject(options, versions);
}
