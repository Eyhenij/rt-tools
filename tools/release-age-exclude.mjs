#!/usr/bin/env node
/**
 * Names a just published version in `minimumReleaseAgeExclude` of `pnpm-workspace.yaml`.
 *
 *   node tools/release-age-exclude.mjs <package> <version>
 *
 * The publication workflows rebuild the lockfile right after `npm publish`, and the dependents
 * already ask for the new version. pnpm 11 refuses a version younger than `minimumReleaseAge`
 * instead of naming it in the list itself, so the workflow names it before the rebuild. The line of
 * the package gets ` || <version>`; a package with no line gets one. A version already named is
 * left as it is.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** The text of the workspace file with the version named; the same text when it already is. */
export function withExcluded(text, name, version) {
    const lines = text.split('\n');
    const head = lines.findIndex((line) => /^minimumReleaseAgeExclude:\s*$/.test(line));
    if (head < 0) throw new Error('pnpm-workspace.yaml has no minimumReleaseAgeExclude list');
    let end = head + 1;
    while (end < lines.length && /^\s+- /.test(lines[end])) end++;
    const at = lines.slice(head + 1, end).findIndex((line) => line.includes(`'${name}@`));
    if (at < 0) {
        lines.splice(end, 0, `  - '${name}@${version}'`);

        return lines.join('\n');
    }
    const index = head + 1 + at;
    const versions = lines[index].replace(/^.*'[^@']+(?:\/[^@']+)?@/, '').replace(/'\s*$/, '').split(/\s*\|\|\s*/);
    if (versions.includes(version)) return text;
    lines[index] = lines[index].replace(/'\s*$/, ` || ${version}'`);

    return lines.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const [name, version] = process.argv.slice(2);
    if (!name || !version) {
        console.error('release-age-exclude: name the package and the version');
        process.exit(1);
    }
    const file = 'pnpm-workspace.yaml';
    writeFileSync(file, withExcluded(readFileSync(file, 'utf8'), name, version));
    console.log(`release-age-exclude: ${name}@${version} is named in minimumReleaseAgeExclude`);
}
