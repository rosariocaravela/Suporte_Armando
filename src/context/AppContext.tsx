import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type {
  NotificationItem,
  PortfolioProject,
  PriceItem,
  RequestStatus,
  ServiceItem,
  ServiceRequestItem,
  UserProfile,
} from "@shared/types";
import { getStoredToken, setStoredToken } from "../api/client";
import { authService } from "../features/auth/services/authService";
import { catalogService } from "../features/catalog/services/catalogService";
import { notificationsService } from "../features/notifications/services/notificationsService";
import { requestsService } from "../features/requests/services/requestsService";

export interface ToastMessage {
  id: number;
  type: "success" | "error" | "info";
  text: string;
}

interface AppContextValue {
  user: UserProfile | null;
  authReady: boolean;
  catalogLoading: boolean;
  workspaceLoading: boolean;
  services: ServiceItem[];
  projects: PortfolioProject[];
  prices: PriceItem[];
  requests: ServiceRequestItem[];
  notifications: NotificationItem[];
  toasts: ToastMessage[];
  showToast: (text: string, type?: ToastMessage["type"]) => void;
  dismissToast: (id: number) => void;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
  updateProfile: (name: string, phone?: string | null) => Promise<void>;
  refreshWorkspace: () => Promise<void>;
  refreshCatalog: (includeInternal?: boolean) => Promise<void>;
  submitRequest: (formData: FormData) => Promise<ServiceRequestItem>;
  replyRequest: (
    id: number,
    payload: {
      body: string;
      quotedAmount?: number | null;
      quoteNotes?: string | null;
      status?: RequestStatus;
    },
  ) => Promise<ServiceRequestItem>;
  updateRequestStatus: (
    id: number,
    status: RequestStatus,
    note?: string,
  ) => Promise<ServiceRequestItem>;
  markNotificationRead: (id?: number) => Promise<void>;
  updatePriceItem: (
    id: number,
    payload: {
      valueEur: number | null;
      qualifier?: PriceItem["qualifier"];
      showPublic?: boolean;
      unit?: string;
    },
  ) => Promise<void>;
  createPriceItem: (payload: {
    name: string;
    area: PriceItem["area"];
    publicGroup: string;
    valueEur: number | null;
    qualifier: PriceItem["qualifier"];
    unit: string;
    showPublic: boolean;
  }) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [requests, setRequests] = useState<ServiceRequestItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((text: string, type: ToastMessage["type"] = "info") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshCatalog = useCallback(async (includeInternal = false) => {
    setCatalogLoading(true);
    try {
      const [svcRes, projRes, priceRes] = await Promise.all([
        catalogService.getServices(),
        catalogService.getProjects(),
        catalogService.getPrices(includeInternal),
      ]);
      setServices(svcRes.services);
      setProjects(projRes.projects);
      setPrices(priceRes.prices);
    } catch (err) {
      console.error("Failed to load catalog:", err);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const refreshWorkspace = useCallback(async () => {
    if (!getStoredToken()) {
      setRequests([]);
      setNotifications([]);
      return;
    }
    setWorkspaceLoading(true);
    try {
      const [reqRes, notifRes] = await Promise.all([
        requestsService.list(),
        notificationsService.list(),
      ]);
      setRequests(reqRes.requests);
      setNotifications(notifRes.notifications);
    } catch (err) {
      console.error("Failed to refresh workspace:", err);
    } finally {
      setWorkspaceLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog(user?.role === "admin");
  }, [refreshCatalog, user?.role]);

  useEffect(() => {
    async function restoreSession() {
      const token = getStoredToken();
      if (!token) {
        setAuthReady(true);
        return;
      }
      try {
        const { user: me } = await authService.me();
        setUser(me);
        await refreshWorkspace();
      } catch {
        setStoredToken(null);
        setUser(null);
      } finally {
        setAuthReady(true);
      }
    }
    restoreSession();
  }, [refreshWorkspace]);

  async function login(email: string, password: string): Promise<UserProfile> {
    const res = await authService.login(email, password);
    setStoredToken(res.token);
    setUser(res.user);
    await refreshWorkspace();
    showToast(`Bem-vindo, ${res.user.name}.`, "success");
    return res.user;
  }

  async function register(payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }): Promise<void> {
    await authService.register(payload);
    showToast("Conta criada. Confirme o seu email para iniciar sessão.", "success");
  }

  function logout() {
    setStoredToken(null);
    setUser(null);
    setRequests([]);
    setNotifications([]);
    showToast("Sessão terminada.", "info");
  }

  async function updateProfile(name: string, phone?: string | null) {
    const res = await authService.updateProfile({ name, phone });
    setUser(res.user);
    showToast("Dados do perfil atualizados.", "success");
  }

  async function submitRequest(formData: FormData): Promise<ServiceRequestItem> {
    const res = await requestsService.create(formData);
    if (user) {
      await refreshWorkspace();
    }
    return res.request;
  }

  async function replyRequest(
    id: number,
    payload: {
      body: string;
      quotedAmount?: number | null;
      quoteNotes?: string | null;
      status?: RequestStatus;
    },
  ): Promise<ServiceRequestItem> {
    const res = await requestsService.reply(id, payload);
    setRequests((prev) => prev.map((r) => (r.id === id ? res.request : r)));
    await refreshWorkspace();
    return res.request;
  }

  async function updateRequestStatus(
    id: number,
    status: RequestStatus,
    note?: string,
  ): Promise<ServiceRequestItem> {
    const res = await requestsService.updateStatus(id, status, note);
    setRequests((prev) => prev.map((r) => (r.id === id ? res.request : r)));
    await refreshWorkspace();
    return res.request;
  }

  async function markNotificationRead(id?: number) {
    await notificationsService.markRead(id);
    setNotifications((prev) =>
      prev.map((n) => (id === undefined || n.id === id ? { ...n, isRead: true } : n)),
    );
  }

  async function updatePriceItem(
    id: number,
    payload: {
      valueEur: number | null;
      qualifier?: PriceItem["qualifier"];
      showPublic?: boolean;
      unit?: string;
    },
  ) {
    const res = await catalogService.updatePrice(id, payload);
    setPrices((prev) => prev.map((p) => (p.id === id ? res.price : p)));
    showToast("Tabela de preços atualizada na base de dados.", "success");
  }

  async function createPriceItem(payload: {
    name: string;
    area: PriceItem["area"];
    publicGroup: string;
    valueEur: number | null;
    qualifier: PriceItem["qualifier"];
    unit: string;
    showPublic: boolean;
  }) {
    const res = await catalogService.createPrice(payload);
    setPrices((prev) => [...prev, res.price]);
    showToast("Novo serviço adicionado à tabela de preços.", "success");
  }

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        catalogLoading,
        workspaceLoading,
        services,
        projects,
        prices,
        requests,
        notifications,
        toasts,
        showToast,
        dismissToast,
        login,
        register,
        logout,
        updateProfile,
        refreshWorkspace,
        refreshCatalog,
        submitRequest,
        replyRequest,
        updateRequestStatus,
        markNotificationRead,
        updatePriceItem,
        createPriceItem,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
