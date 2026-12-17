import { createContext, useContext } from "react";

const AdminSessionContext = createContext(null);
export const AdminSessionProvider = AdminSessionContext.Provider;
export function useAdminSession() {
  const value = useContext(AdminSessionContext);
  if (!value) throw new Error("useAdminSession must be used in the admin route");
  return value;
}
