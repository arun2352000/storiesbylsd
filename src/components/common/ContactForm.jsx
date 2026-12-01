import React, { useState } from 'react';
import { api } from '../../services/api';
import { trackLeadConversion } from '../../utils/analytics';
import DatePickerField from './DatePickerField';

const ContactForm = () => {
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', eventDate: '', subject: '', message: '' });
    const [status, setStatus] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        setIsSubmitting(true);
        setStatus('Sending...');
        try {
            const payload = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                subject: formData.subject,
                message: formData.eventDate
                    ? `Event Date: ${formData.eventDate}\n\n${formData.message}`
                    : formData.message,
            };
            await api.postMessage(payload);
            trackLeadConversion();
            setStatus('Message sent successfully!');
            setFormData({ name: '', email: '', phone: '', eventDate: '', subject: '', message: '' });
        } catch (error) {
            setStatus('Failed to send message. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 w-full max-w-2xl mx-auto">
            {/* Name */}
            <div>
                <input
                    type="text" name="name" value={formData.name} onChange={handleChange} required
                    placeholder="NAME"
                    className="w-full bg-transparent border border-brand-cream text-brand-cream placeholder-brand-cream px-3 sm:px-4 py-2.5 sm:py-3 focus:outline-none focus:border-white transition-colors text-xs sm:text-sm tracking-widest font-light"
                />
            </div>

            {/* Email */}
            <div>
                <input
                    type="email" name="email" value={formData.email} onChange={handleChange} required
                    placeholder="EMAIL"
                    className="w-full bg-transparent border border-brand-cream text-brand-cream placeholder-brand-cream px-3 sm:px-4 py-2.5 sm:py-3 focus:outline-none focus:border-white transition-colors text-xs sm:text-sm tracking-widest font-light"
                />
            </div>

            {/* Phone */}
            <div>
                <input
                    type="tel" name="phone" value={formData.phone} onChange={handleChange}
                    placeholder="PHONE"
                    className="w-full bg-transparent border border-brand-cream text-brand-cream placeholder-brand-cream px-3 sm:px-4 py-2.5 sm:py-3 focus:outline-none focus:border-white transition-colors text-xs sm:text-sm tracking-widest font-light"
                />
            </div>

            {/* Event Date */}
            <DatePickerField
                value={formData.eventDate}
                onChange={(dateStr) => setFormData((prev) => ({ ...prev, eventDate: dateStr }))}
                placeholder="EVENT DATE"
            />

            {/* Subject */}
            <div>
                <input
                    type="text" name="subject" value={formData.subject} onChange={handleChange}
                    placeholder="SUBJECT"
                    className="w-full bg-transparent border border-brand-cream text-brand-cream placeholder-brand-cream px-3 sm:px-4 py-2.5 sm:py-3 focus:outline-none focus:border-white transition-colors text-xs sm:text-sm tracking-widest font-light"
                />
            </div>

            {/* Message */}
            <div>
                <textarea
                    name="message" value={formData.message} onChange={handleChange} required
                    placeholder="MESSAGE"
                    rows="4"
                    className="w-full bg-transparent border border-brand-cream text-brand-cream placeholder-brand-cream px-3 sm:px-4 py-2.5 sm:py-3 focus:outline-none focus:border-white transition-colors text-xs sm:text-sm tracking-widest font-light resize-none"
                ></textarea>
            </div>

            {/* Status */}
            {status && (
                <div className={`text-sm ${status.includes('success') ? 'text-green-400' : status.includes('Failed') ? 'text-red-400' : 'text-gray-300'}`}>
                    {status}
                </div>
            )}

            {/* Submit */}
            <div className="pt-2">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="border border-brand-cream text-brand-cream px-8 sm:px-12 py-2.5 sm:py-3 text-xs sm:text-sm tracking-widest hover:bg-brand-cream hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? 'SENDING...' : 'SEND MESSAGE'}
                </button>
            </div>
        </form>
    );
};

export default ContactForm;
