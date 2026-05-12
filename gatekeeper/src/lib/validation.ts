export function validateEmail(email: string): string | null {
  if (!email || email.length > 254) return "Invalid email address";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return "Invalid email format";
  return null;
}

export function validateProjectName(name: string): string | null {
  if (!name || name.trim().length === 0) return "Project name is required";
  if (name.trim().length > 100) return "Project name must be 100 characters or less";
  if (!/^[a-zA-Z0-9_\-. ]+$/.test(name.trim())) return "Project name contains invalid characters";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password || password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 128) return "Password must be 128 characters or less";
  return null;
}

export function stripHtml(str: string): string {
  return str.replace(/<[^>]*>/g, '');
}
