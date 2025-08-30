import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Bell, BellOff, Check, X, AlertTriangle } from "lucide-react";
import { notificationService } from "@/lib/notifications";

export default function NotificationSettings() {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkSupport = async () => {
      const supported = notificationService.isNotificationSupported();
      setIsSupported(supported);
      
      if (supported) {
        setPermission(notificationService.getNotificationPermission());
        
        // Check if already subscribed
        const existingSubscription = await notificationService.getExistingSubscription();
        setIsSubscribed(!!existingSubscription);
      }
    };

    checkSupport();
  }, []);

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      setIsLoading(true);
      
      // Request permission
      const hasPermission = await notificationService.requestPermission();
      if (!hasPermission) {
        throw new Error('Notification permission denied');
      }

      // Subscribe to push notifications
      const subscription = await notificationService.subscribeToPushNotifications();
      if (!subscription) {
        throw new Error('Failed to subscribe to push notifications');
      }

      // Save subscription to backend
      const res = await apiRequest('POST', '/api/notifications/subscribe', subscription);
      return await res.json();
    },
    onSuccess: () => {
      setIsSubscribed(true);
      setPermission('granted');
      setIsLoading(false);
    },
    onError: (error) => {
      console.error('Subscription error:', error);
      setIsLoading(false);
    }
  });

  const unsubscribeMutation = useMutation({
    mutationFn: async () => {
      setIsLoading(true);
      
      // Unsubscribe from push notifications
      const success = await notificationService.unsubscribeFromPushNotifications();
      if (!success) {
        throw new Error('Failed to unsubscribe');
      }

      // Remove subscription from backend
      const res = await apiRequest('POST', '/api/notifications/unsubscribe');
      return await res.json();
    },
    onSuccess: () => {
      setIsSubscribed(false);
      setIsLoading(false);
    },
    onError: (error) => {
      console.error('Unsubscribe error:', error);
      setIsLoading(false);
    }
  });

  const testNotificationMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/notifications/test');
      return await res.json();
    },
  });

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellOff className="h-5 w-5 text-muted-foreground" />
            Push Notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-500" />
            <p className="text-muted-foreground">
              Push notifications are not supported in your browser
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Try using a modern browser like Chrome, Firefox, or Safari
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getPermissionBadge = () => {
    switch (permission) {
      case 'granted':
        return <Badge className="bg-green-100 text-green-800"><Check className="h-3 w-3 mr-1" />Enabled</Badge>;
      case 'denied':
        return <Badge variant="destructive"><X className="h-3 w-3 mr-1" />Blocked</Badge>;
      default:
        return <Badge variant="outline">Not Set</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Daily Reminders
          </div>
          {getPermissionBadge()}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-base">Push Notifications</Label>
            <p className="text-sm text-muted-foreground">
              Get daily reminders to complete your spiritual disciplines
            </p>
          </div>
          <Switch
            checked={isSubscribed}
            onCheckedChange={(checked) => {
              if (checked) {
                subscribeMutation.mutate();
              } else {
                unsubscribeMutation.mutate();
              }
            }}
            disabled={isLoading || permission === 'denied'}
          />
        </div>

        {permission === 'denied' && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              Notifications are blocked. Please enable them in your browser settings.
            </p>
          </div>
        )}

        {isSubscribed && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => testNotificationMutation.mutate()}
              disabled={testNotificationMutation.isPending}
              className="flex items-center gap-2"
              data-testid="test-notification"
            >
              <Bell className="h-4 w-4" />
              {testNotificationMutation.isPending ? 'Sending...' : 'Test Notification'}
            </Button>
          </div>
        )}

        <div className="text-xs text-muted-foreground">
          <p>• Reminders are sent at 7 AM and 9 PM daily</p>
          <p>• You can turn off notifications anytime</p>
          <p>• Notifications work even when the app is closed</p>
        </div>
      </CardContent>
    </Card>
  );
}