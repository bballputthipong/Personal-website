export function extractYearForSort(yearStr: string | null | undefined): number {
    if (!yearStr) return 0;

    // e.g. "Present" -> 9999 for sorting at the top
    if (/present/i.test(yearStr) || /current/i.test(yearStr)) {
        return 9999;
    }

    // Try to find a 4-digit year at the end, or just picking out any 4-digit year
    const matches = yearStr.match(/\d{4}/g);
    if (matches && matches.length > 0) {
        // take the last one, e.g. "2020 - 2024" -> 2024
        return parseInt(matches[matches.length - 1], 10);
    }

    return 0; // Default fallback
}
