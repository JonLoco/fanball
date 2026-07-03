export function generateFTCode(teamName: string, index: number): string {
    // Remove all whitespace characters (spaces, tabs, line breaks)
    const cleanName = teamName.replace(/\s+/g, "");
  
    // Build final Fan Team Member Number
    return `FT${cleanName}${index}`;
  }
  