/**
 * Fires the Google Ads conversion event for a successful enquiry form submission.
 * Guarded so ad-blockers or script load failures do not break form submission.
 */
export const trackLeadConversion = () => {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', 'conversion', {
            send_to: 'AW-11028557113/-6F-CP-rv8IdELna6Yop',
            value: 1.0,
            currency: 'INR',
        });
    }
};
