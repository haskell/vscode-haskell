/**
 * Format a completion item's detail for display in the suggestion list.
 *
 * The language server can put several lines in a detail, for example
 * ":: ErrorItem t\nfrom Relude". VS Code renders the detail on a single line
 * and drops line breaks, which joins the type signature and the provenance
 * with no space. Join the lines with a single space instead.
 */
export function formatCompletionDetail(detail: string): string {
  return detail
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join(' ');
}
