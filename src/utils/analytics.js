/**
 * Fires the Google Ads conversion event for a successful enquiry form submission.
 * Guarded so ad-blockers or script load failures do not break form submission.
 */
export const trackLeadConversion = () => {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', 'conversion', {
            send_to: 'AW-16815390397/w3T0CKugs8MdEL39mdI-',
            value: 1.0,
            currency: 'INR',
        });
    }
};
