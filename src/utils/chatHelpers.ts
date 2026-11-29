import { LiveChatSession } from '../data/initialData';

export interface PreChatFormInput {
  name: string;
  phone: string;
  email: string;
  city: string;
  enquiry: string;
  requireEnquiry?: boolean;
}

export interface PreChatValidationResult {
  valid: boolean;
  error: string | null;
  cleaned: {
    name: string;
    phone: string;
    email: string;
    city: string;
    enquiry: string;
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validatePreChatDetails(input: PreChatFormInput): PreChatValidationResult {
  const cleanName = input.name.trim();
  const cleanPhone = input.phone.replace(/\D/g, '').slice(-10);
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanCity = input.city.trim();
  const cleanEnquiry = input.enquiry.trim();

  const cleaned = {
    name: cleanName,
    phone: cleanPhone,
    email: cleanEmail,
    city: cleanCity,
    enquiry: cleanEnquiry,
  };

  if (cleanName.length < 2) {
    return {
      valid: false,
      error: 'Kripya apna Pura Naam (Full Name) enter karein.',
      cleaned,
    };
  }

  if (cleanPhone.length !== 10) {
    return {
      valid: false,
      error: 'Kripya valid 10-digit Mobile Number enter karein.',
      cleaned,
    };
  }

  if (!EMAIL_REGEX.test(cleanEmail)) {
    return {
      valid: false,
      error: 'Kripya valid Email Address enter karein (e.g. name@email.com).',
      cleaned,
    };
  }

  if (input.requireEnquiry && cleanEnquiry.length < 2) {
    return {
      valid: false,
      error: 'Kripya apna sawal ya product enquiry enter karein.',
      cleaned,
    };
  }

  return {
    valid: true,
    error: null,
    cleaned,
  };
}

export type AdminChatFilter = 'all' | 'unread' | 'active' | 'resolved';

export function filterAndSortLiveChats(
  chats: LiveChatSession[],
  searchQuery: string,
  filter: AdminChatFilter
): LiveChatSession[] {
  const q = searchQuery.trim().toLowerCase();

  return chats
    .filter((chat) => {
      if (filter === 'unread' && (chat.unreadForAdmin || 0) <= 0) return false;
      if (filter === 'active' && chat.status === 'resolved') return false;
      if (filter === 'resolved' && chat.status !== 'resolved') return false;

      if (!q) return true;
      const haystack = [
        chat.customerName,
        chat.customerPhone,
        chat.customerEmail,
        chat.city,
        chat.enquiryProduct,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    })
    .sort((a, b) => {
      // Unread chats first, then most recently updated
      const unreadDiff = (b.unreadForAdmin || 0) - (a.unreadForAdmin || 0);
      if (unreadDiff !== 0) return unreadDiff;
      return new Date(b.updatedAtIso).getTime() - new Date(a.updatedAtIso).getTime();
    });
}

export function formatDeliveryAvailabilityMessage(cityArea: string, pincode: string): string {
  const cleanArea = cityArea.trim() || 'All Over India';
  const cleanPin = pincode.replace(/\D/g, '').slice(0, 6);
  if (cleanPin.length === 6) {
    return `Guaranteed 48-Hour Delivery available in ${cleanArea} (${cleanPin})`;
  }
  return `Guaranteed 48-Hour Express Delivery available in ${cleanArea}`;
}

export function getCustomerInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
