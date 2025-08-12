export function sanitizeFilename(name: string): string {
    if (!name) {
      return "";
    }
  
    let sanitized = name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-"); // replace spaces with -
  
    // remove illegal characters for filenames
    sanitized = sanitized.replace(/[/\\?%*:|"<>#{}~$!'@+=`]/g, "");
  
    sanitized = sanitized.replace(/-+/g, "-"); // collapse dashes
    sanitized = sanitized.replace(/^-+|-+$/g, ""); // trim leading/trailing dashes
    sanitized = sanitized.replace(/\.$/, ""); // remove trailing dot
  
    // Ensure the filename is not empty after sanitization
    if (!sanitized) {
        return "";
    }
  
    return sanitized.slice(0, 120); // enforce max length
  }
  