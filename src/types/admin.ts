export type Order = {
  _id: string;
  userEmail: string;
  userName?: string;
  templateId: string;
  templateTitle?: string;
  amount: number;
  currency: string;
  status: "pending" | "processing" | "completed" | "cancelled";
  notes?: string;
  createdAt: string;
};

export type TemplateDoc = {
  _id: string;
  title: string;
  description?: string;
  price?: number;
  category?: string;
  orientation?: string;
  popular?: boolean;
  thumbnailUrl?: string;
  createdAt: string;
};


export type Tab = "orders" | "templates" | "upload";
