// Google Analytics 4 Event Tracking Utility
// All events include console logging for verification

// Extend Window interface to include gtag
declare global {
  interface Window {
    gtag?: (
      command: 'config' | 'event' | 'js',
      targetId: string | Date,
      config?: Record<string, any>
    ) => void;
  }
}

// Helper to check if GA4 is loaded
const isGtagAvailable = (): boolean => {
  return typeof window !== 'undefined' && typeof window.gtag === 'function';
};

// 1. App Open Frequency - Fires once on page load
export const trackAppSessionStart = (): void => {
  if (!isGtagAvailable()) {
    console.warn('GA4: gtag not available, skipping app_session_start event');
    return;
  }

  window.gtag!('event', 'app_session_start', {
    event_category: 'engagement',
    event_label: 'App Session Started',
  });

  console.log('✅ GA4 Event: app_session_start', {
    event_category: 'engagement',
    event_label: 'App Session Started',
  });
};

// 2. Meal Logging Consistency - Fires when user logs a meal
export const trackFoodLogged = (itemName: string, mealType: string): void => {
  if (!isGtagAvailable()) {
    console.warn('GA4: gtag not available, skipping food_logged event');
    return;
  }

  window.gtag!('event', 'food_logged', {
    item_name: itemName,
    meal_type: mealType,
    event_category: 'conversion',
    event_label: 'Food Entry Logged',
  });

  console.log('✅ GA4 Event: food_logged (CONVERSION)', {
    item_name: itemName,
    meal_type: mealType,
    event_category: 'conversion',
    event_label: 'Food Entry Logged',
  });
};

// 3. Feature Usage Patterns - Fires when user views a feature
export const trackFeatureView = (featureName: string): void => {
  if (!isGtagAvailable()) {
    console.warn('GA4: gtag not available, skipping feature_view event');
    return;
  }

  window.gtag!('event', 'feature_view', {
    feature_name: featureName,
    event_category: 'engagement',
    event_label: `Feature Viewed: ${featureName}`,
  });

  console.log('✅ GA4 Event: feature_view', {
    feature_name: featureName,
    event_category: 'engagement',
    event_label: `Feature Viewed: ${featureName}`,
  });
};

// 4. Abandonment Funnel - Fires when user starts logging process
export const trackLoggingStarted = (): void => {
  if (!isGtagAvailable()) {
    console.warn('GA4: gtag not available, skipping logging_started event');
    return;
  }

  window.gtag!('event', 'logging_started', {
    event_category: 'funnel',
    event_label: 'Logging Process Started',
    funnel_step: 'initiate_logging',
  });

  console.log('✅ GA4 Event: logging_started', {
    event_category: 'funnel',
    event_label: 'Logging Process Started',
    funnel_step: 'initiate_logging',
  });
};

// Helper to infer meal type from timestamp (optional utility)
export const inferMealType = (timestamp: Date): string => {
  const hour = timestamp.getHours();
  
  if (hour >= 5 && hour < 11) {
    return 'breakfast';
  } else if (hour >= 11 && hour < 16) {
    return 'lunch';
  } else if (hour >= 16 && hour < 21) {
    return 'dinner';
  } else {
    return 'snack';
  }
};
