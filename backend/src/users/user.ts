/** Public user data used by authentication; password hashes stay in the repository. */
export interface User {
  id: string;
  name: string;
  email: string;
}