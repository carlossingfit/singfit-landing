const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

export function campaignParams(params) {
  return Object.fromEntries(UTM_KEYS.flatMap(key => {
    const value = params.get(key);
    return value && /^[A-Za-z0-9_-]{1,150}$/.test(value) ? [[key, value]] : [];
  }));
}

export function trackVerifiedTrial(result, campaign) {
  if (result?.verified !== true || !/^cg_trial_[a-f0-9]{64}$/.test(result.trial_event_id ?? "")) return;
  const eventId = result.trial_event_id;
  try {
    const key = 'caregiver_trial_sent:' + eventId;
    if (window.localStorage.getItem(key)) return;
    window.localStorage.setItem(key, '1');
  } catch {
    return; // Skip delivery when persistent deduplication is unavailable.
  }
  (window.dataLayer ||= []).push({
    event: 'caregiver_trial_started', page_id: 'caregiver_checkout_confirmation',
    event_id: eventId, offer_type: '30_day_free_trial', value: 0, currency: 'USD',
    ...campaignParams(campaign),
  });
}
