import { REQUEST_STATUSES, SERVICE_CATEGORIES, USER_ROLES } from "../constants/domain.js";

export type UserRole = (typeof USER_ROLES)[number];

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  problem: string;
  benefits: string[];
  audience: string;
  imageUrl: string;
  sortOrder: number;
}

export interface PriceItem {
  id: number;
  name: string;
  area: "Assistência" | "Desenvolvimento" | "Dados";
  publicGroup: string;
  valueEur: number | null;
  qualifier: "desde" | "sob orçamento" | "fixo";
  unit: string;
  showPublic: boolean;
  sortOrder: number;
}

export interface PortfolioProject {
  id: string;
  name: string;
  category: string;
  description: string;
  status: "Protótipo" | "Em desenvolvimento" | "Concluído";
  tech: string[];
  demoType: "stock" | "calendar" | "website";
  sortOrder: number;
}

export interface RequestMessage {
  id: number;
  requestId: number;
  senderRole: UserRole;
  senderName: string;
  body: string;
  quotedAmountSnapshot: number | null;
  createdAt: string;
}

export interface RequestStatusHistoryItem {
  id: number;
  previousStatus: RequestStatus | null;
  newStatus: RequestStatus;
  adminName: string | null;
  createdAt: string;
}

export interface RequestInternalNote {
  id: number;
  adminName: string | null;
  body: string;
  createdAt: string;
}

export interface ClientSummary {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  requestCount: number;
  latestRequestAt: string | null;
  createdAt: string;
}

export interface ServiceRequestItem {
  id: number;
  code: string;
  clientUserId: number | null;
  clientId: number | null;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  serviceId: string | null;
  serviceName: string;
  category: ServiceCategory;
  isContactOnly: boolean;
  status: RequestStatus;
  estimatedBudget: number | null;
  budgetCurrency: string;
  quotedAmount: number | null;
  quoteNotes: string | null;
  attachmentName: string | null;
  attachmentUrl: string | null;
  createdAt: string;
  updatedAt: string;
  messages: RequestMessage[];
  statusHistory: RequestStatusHistoryItem[];
  internalNotes: RequestInternalNote[];
}

export interface NotificationItem {
  id: number;
  audienceRole: UserRole;
  requestId: number | null;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface DemoStockProduct {
  id: number;
  code: string;
  name: string;
  category: string;
  stock: number;
  price: number;
}

export interface DemoAppointment {
  id: number;
  dayNum: number;
  timeSlot: string;
  title: string;
  clientName: string;
}

export interface DemoFlowerOrder {
  id: string;
  clientName: string;
  item: string;
  dateLabel: string;
  status: "Em preparação" | "A entregar" | "Entregue";
  price: number;
}
