/**
 * WebSocket service for real-time notifications
 * Handles satellite-triggered alerts and health updates
 */

import { EventEmitter } from "events";

export interface RealtimeNotification {
  id: string;
  type: "satellite_alert" | "health_update" | "stress_detected" | "recovery_detected";
  plotId: number;
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  message: string;
  data: Record<string, any>;
  timestamp: Date;
}

export interface SubscriptionHandler {
  (notification: RealtimeNotification): void;
}

class WebSocketNotificationService extends EventEmitter {
  private subscriptions: Map<number, Set<SubscriptionHandler>> = new Map();
  private notifications: RealtimeNotification[] = [];
  private maxNotifications = 1000;

  /**
   * Subscribe to notifications for a specific plot
   */
  subscribe(plotId: number, handler: SubscriptionHandler): () => void {
    if (!this.subscriptions.has(plotId)) {
      this.subscriptions.set(plotId, new Set());
    }
    this.subscriptions.get(plotId)!.add(handler);

    // Return unsubscribe function
    return () => {
      const handlers = this.subscriptions.get(plotId);
      if (handlers) {
        handlers.delete(handler);
        if (handlers.size === 0) {
          this.subscriptions.delete(plotId);
        }
      }
    };
  }

  /**
   * Emit a real-time notification to all subscribers of a plot
   */
  emitNotification(notification: RealtimeNotification): void {
    // Store notification
    this.notifications.push(notification);
    if (this.notifications.length > this.maxNotifications) {
      this.notifications.shift();
    }

    // Emit to subscribers
    const handlers = this.subscriptions.get(notification.plotId);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(notification);
        } catch (error) {
          console.error("Error in notification handler:", error);
        }
      });
    }

    // Emit global event
    this.emit("notification", notification);
  }

  /**
   * Create satellite alert notification
   */
  createSatelliteAlert(
    plotId: number,
    severity: "low" | "medium" | "high" | "critical",
    title: string,
    message: string,
    data: Record<string, any>
  ): void {
    const notification: RealtimeNotification = {
      id: `sat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: "satellite_alert",
      plotId,
      severity,
      title,
      message,
      data,
      timestamp: new Date(),
    };
    this.emitNotification(notification);
  }

  /**
   * Create health update notification
   */
  createHealthUpdate(
    plotId: number,
    healthScore: number,
    ndvi: number,
    canopyCoverage: number
  ): void {
    const notification: RealtimeNotification = {
      id: `health-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: "health_update",
      plotId,
      severity: healthScore > 80 ? "low" : healthScore > 60 ? "medium" : "high",
      title: `Health Update: ${healthScore}/100`,
      message: `Plot health score updated to ${healthScore}. NDVI: ${ndvi.toFixed(2)}, Canopy: ${canopyCoverage.toFixed(1)}%`,
      data: { healthScore, ndvi, canopyCoverage },
      timestamp: new Date(),
    };
    this.emitNotification(notification);
  }

  /**
   * Create stress detection notification
   */
  createStressAlert(
    plotId: number,
    stressType: string,
    severity: "low" | "medium" | "high" | "critical",
    indicators: Record<string, number>
  ): void {
    const notification: RealtimeNotification = {
      id: `stress-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: "stress_detected",
      plotId,
      severity,
      title: `${stressType} Stress Detected`,
      message: `Vegetation stress indicators detected. ${Object.entries(indicators)
        .map(([k, v]) => `${k}: ${v.toFixed(2)}`)
        .join(", ")}`,
      data: indicators,
      timestamp: new Date(),
    };
    this.emitNotification(notification);
  }

  /**
   * Create recovery notification
   */
  createRecoveryAlert(
    plotId: number,
    recoveryType: string,
    improvement: number
  ): void {
    const notification: RealtimeNotification = {
      id: `recovery-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: "recovery_detected",
      plotId,
      severity: "low",
      title: `${recoveryType} Recovery Detected`,
      message: `Plot showing signs of recovery with ${improvement.toFixed(1)}% improvement`,
      data: { improvement },
      timestamp: new Date(),
    };
    this.emitNotification(notification);
  }

  /**
   * Get recent notifications for a plot
   */
  getRecentNotifications(plotId: number, limit: number = 10): RealtimeNotification[] {
    return this.notifications
      .filter((n) => n.plotId === plotId)
      .slice(-limit)
      .reverse();
  }

  /**
   * Get all notifications for a plot
   */
  getNotifications(plotId: number): RealtimeNotification[] {
    return this.notifications.filter((n) => n.plotId === plotId);
  }

  /**
   * Clear notifications for a plot
   */
  clearNotifications(plotId: number): void {
    this.notifications = this.notifications.filter((n) => n.plotId !== plotId);
  }

  /**
   * Get subscription count for a plot
   */
  getSubscriberCount(plotId: number): number {
    return this.subscriptions.get(plotId)?.size ?? 0;
  }
}

// Export singleton instance
export const notificationService = new WebSocketNotificationService();

/**
 * Example usage in tRPC procedures:
 *
 * processSatelliteData: protectedProcedure
 *   .mutation(async ({ input }) => {
 *     const metrics = await satelliteService.processSatelliteImagery(...);
 *
 *     // Emit real-time notifications
 *     if (metrics.stressIndicators.waterStress > 0.7) {
 *       notificationService.createStressAlert(
 *         input.plotId,
 *         "Water",
 *         "high",
 *         metrics.stressIndicators
 *       );
 *     }
 *
 *     if (metrics.healthStatus === "improving") {
 *       notificationService.createRecoveryAlert(
 *         input.plotId,
 *         "Vegetation",
 *         12.5
 *       );
 *     }
 *   })
 */
