import { useEffect, useState } from "react";
import { HomePage } from "./pages/HomePage";
import { AdminPage } from "./pages/AdminPage";
import { ToastProvider } from "./components/Toast";

// Roteamento mínimo por caminho, sem dependência de um router.
// "/admin" nunca é linkado publicamente na página.
function useRoute(): string {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  return path;
}

export default function App() {
  const path = useRoute();

  return <ToastProvider>{path.startsWith("/admin") ? <AdminPage /> : <HomePage />}</ToastProvider>;
}
