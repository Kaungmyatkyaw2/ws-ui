'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from '@/lib/router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, PackageX } from 'lucide-react';

import { api } from '@/lib/api';
import { OrderHeader } from './order-header';
import { OrderStatusStepper } from './order-status-stepper';
import { OrderActionBanner } from './order-action-banner';
import { ItemsCard } from './items-card';
import { PaymentReviewCard } from './payment-review-card';
import { CustomerCard } from './customer-card';
import { ShippingAddressCard } from './shipping-address-card';
import { InternalNoteCard } from './internal-note-card';
import { TimelineCard } from './timeline-card';
import { PaymentScreenshotViewer } from './payment-screenshot-viewer';
import { ConfirmPaymentDialog } from './dialogs/confirm-payment-dialog';
import { RejectOrderDialog } from './dialogs/reject-order-dialog';
import { ActionDialog } from './dialogs/action-dialog';
import { DeleteOrderDialog } from './dialogs/delete-order-dialog';
import { PrintableOrder } from './print/printable-order';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/lib/store';

export function OrderDetailClient() {
  const { orderId } = useParams<{ orderId: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  // Dialog states
  const [isScreenshotOpen, setIsScreenshotOpen] = React.useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);
  const [isRejectOpen, setIsRejectOpen] = React.useState(false);
  const [isActionDialogOpen, setIsActionDialogOpen] = React.useState<null | 'packed' | 'shipped' | 'delivered'>(null);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => api.getOrder(orderId!),
    enabled: !!orderId,
  });

  // Mutations
  const confirmMutation = useMutation({
    mutationFn: (id: string) => api.confirmOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      toast.success(t('orders.detail.toast.confirmed'));
      setIsConfirmOpen(false);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => api.rejectOrder(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      toast.success(t('orders.detail.toast.rejected'));
      setIsRejectOpen(false);
    }
  });

  const packedMutation = useMutation({
    mutationFn: (id: string) => api.markPacked(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      toast.success(t('orders.detail.toast.packed'));
      setIsActionDialogOpen(null);
    }
  });

  const shippedMutation = useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) => api.markShipped(id, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      toast.success(t('orders.detail.toast.shipped'));
      setIsActionDialogOpen(null);
    }
  });

  const deliveredMutation = useMutation({
    mutationFn: (id: string) => api.markDelivered(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      toast.success(t('orders.detail.toast.delivered'));
      setIsActionDialogOpen(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteOrder(id),
    onSuccess: () => {
      toast.success(t('orders.detail.toast.deleted'));
      navigate('/orders');
    }
  });

  const isUpdating = confirmMutation.isPending || rejectMutation.isPending || 
                    packedMutation.isPending || shippedMutation.isPending || 
                    deliveredMutation.isPending;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyAsText = () => {
    if (!order) return;
    
    let text = `🛍️ ${t('orders.detail.copyText.order')} ${order.id}\n`;
    text += `📅 ${new Date(order.createdAt).toLocaleString()}\n`;
    text += `📋 ${t('orders.detail.copyText.status')}: ${order.status.toUpperCase()}\n\n`;
    
    text += `👤 ${t('orders.detail.copyText.customer')}\n${order.customerName}\n📞 ${order.customerPhone}\n\n`;
    
    text += `📍 ${t('orders.detail.copyText.shipTo')}\n${order.shippingAddress.fullName}\n${order.shippingAddress.phone}\n${order.shippingAddress.addressLine}\n${order.shippingAddress.township}, ${order.shippingAddress.city}\n\n`;
    
    text += `🛒 ${t('orders.detail.copyText.items')}\n`;
    order.items.forEach(item => {
      text += `• ${item.productNameEn} ×${item.quantity} — ${item.lineTotal.toLocaleString()} Ks\n`;
    });
    text += `\n💰 ${t('orders.detail.copyText.total')}: ${order.total.toLocaleString()} Ks\n`;
    text += `💳 ${t('orders.detail.copyText.payment')}: ${order.paymentMethod.toUpperCase()}\n`;

    if (order.status === 'confirmed') text += `\n✅ ${t('orders.detail.copyText.confirmedBy', { who: order.handledByStaffName, time: new Date(order.confirmedAt!).toLocaleTimeString() })}`;
    if (order.status === 'packed') text += `\n📦 ${t('orders.detail.copyText.packedBy', { who: order.handledByStaffName, time: new Date(order.packedAt!).toLocaleTimeString() })}`;
    if (order.status === 'shipped') text += `\n🚚 ${t('orders.detail.copyText.shippedBy', { tracking: order.trackingNote || 'Standard Courier' })}`;
    if (order.status === 'rejected') text += `\n❌ ${t('orders.detail.copyText.rejected', { reason: order.rejectionReason })}`;
    if (order.status === 'delivered') text += `\n🎉 ${t('orders.detail.copyText.delivered', { time: new Date(order.deliveredAt!).toLocaleString() })}`;

    navigator.clipboard.writeText(text);
    toast.success(t('orders.detail.toast.copied'));
  };

  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
        <p className="text-slate-500 font-medium animate-pulse">{t('common.loading')}</p>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-6">
          <PackageX className="h-10 w-10 text-slate-300" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">{t('orders.detail.notFound.title')}</h2>
        <p className="text-slate-500 mt-2 max-w-xs mx-auto">{t('orders.detail.notFound.description')}</p>
        <Button onClick={() => navigate('/orders')} variant="ghost" className="mt-8 font-bold text-primary">
          ← {t('orders.detail.notFound.back')}
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-0 px-1 pb-10">
      <div className="print-mode">
        <OrderHeader 
          order={order} 
          onDelete={() => setIsDeleteOpen(true)}
          onPrint={handlePrint}
          copyAsText={handleCopyAsText}
        />
        <OrderStatusStepper order={order} />
        
        <OrderActionBanner 
          order={order}
          isUpdating={isUpdating}
          onConfirm={() => setIsConfirmOpen(true)}
          onReject={() => setIsRejectOpen(true)}
          onMarkPacked={() => setIsActionDialogOpen('packed')}
          onMarkShipped={() => setIsActionDialogOpen('shipped')}
          onMarkDelivered={() => setIsActionDialogOpen('delivered')}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <ItemsCard order={order} />
            <PaymentReviewCard order={order} onViewScreenshot={() => setIsScreenshotOpen(true)} />
            <TimelineCard order={order} />
          </div>
          <div className="space-y-8">
            <CustomerCard order={order} />
            <ShippingAddressCard order={order} />
            <InternalNoteCard order={order} />
          </div>
        </div>
      </div>

      {/* Hidden printable view */}
      <PrintableOrder order={order} staffName={user?.name || 'Staff'} />

      {/* Modals */}
      <PaymentScreenshotViewer 
        order={order} 
        isOpen={isScreenshotOpen} 
        onClose={() => setIsScreenshotOpen(false)} 
      />
      
      <ConfirmPaymentDialog 
        order={order}
        isOpen={isConfirmOpen}
        isUpdating={confirmMutation.isPending}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => confirmMutation.mutate(order.id)}
      />

      <RejectOrderDialog 
        isOpen={isRejectOpen}
        isUpdating={rejectMutation.isPending}
        onClose={() => setIsRejectOpen(false)}
        onConfirm={(reason) => rejectMutation.mutate({ id: order.id, reason })}
      />

      <ActionDialog 
        isOpen={isActionDialogOpen !== null}
        type={isActionDialogOpen || 'packed'}
        isUpdating={packedMutation.isPending || shippedMutation.isPending || deliveredMutation.isPending}
        onClose={() => setIsActionDialogOpen(null)}
        onConfirm={(metadata) => {
          if (isActionDialogOpen === 'packed') packedMutation.mutate(order.id);
          if (isActionDialogOpen === 'shipped') shippedMutation.mutate({ id: order.id, note: metadata });
          if (isActionDialogOpen === 'delivered') deliveredMutation.mutate(order.id);
        }}
      />

      <DeleteOrderDialog 
        orderId={order.id}
        isOpen={isDeleteOpen}
        isDeleting={deleteMutation.isPending}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate(order.id)}
      />
    </div>
  );
}


