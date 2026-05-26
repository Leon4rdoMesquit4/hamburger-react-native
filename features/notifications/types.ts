export type NotificationType =
  | 'order_accepted' | 'order_ready' | 'order_collected' | 'rating_request';

export type AppNotification = {
  id: string;
  type: NotificationType;
  orderId?: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export type AddNotificationInput = Omit<AppNotification, 'id' | 'read' | 'createdAt'>;
