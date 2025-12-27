export function getToken(): string | null {
  return localStorage.getItem("token");
}

export function getUser(): any | null {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export function hasRole(roles: string[]): boolean {
  const user = getUser();
  if (!user) return false;
  return roles.includes(user.role);
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
