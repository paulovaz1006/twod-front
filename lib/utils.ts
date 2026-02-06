import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(input: any) {
  const date = input ? new Date(input) : new Date();

  if (isNaN(date.getTime())) {
    throw new Error("Data inválida");
  }

  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();

  const HH = String(date.getHours()).padStart(2, "0");
  const MM = String(date.getMinutes()).padStart(2, "0");
  const SS = String(date.getSeconds()).padStart(2, "0");

  return `${dd}-${mm}-${yyyy} ${HH}:${MM}:${SS}`;
}

export function formatOnlyDate(input: any) {
  const date = input ? new Date(input) : new Date();

  if (isNaN(date.getTime())) {
    throw new Error("Data inválida");
  }

  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();

  return `${dd}/${mm}/${yyyy}`;
}

export function formatMonth(input: any) {
  const date = input ? new Date(input) : new Date();

  if (isNaN(date.getTime())) {
    throw new Error("Data inválida");
  }

  const monthName = date.toLocaleDateString('pt-BR', { month: 'long' });
  const yyyy = date.getFullYear();

  return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${yyyy}`;
}


export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR').format(value);
}

export function formatPercentage(value: number): string {
  const formatNumber = typeof value != 'number'? Number(value) : value;
  return `${formatNumber.toFixed(2)}%`;
}

export function hasPermission(
  userPermissions: string[],
  requiredPermission: string
): boolean {
  return userPermissions.includes(requiredPermission);
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'paused':
      return 'bg-yellow-100 text-yellow-800';
    case 'ended':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export function getChannelColor(channel: string): string {
  switch (channel) {
    case 'google':
      return 'bg-blue-100 text-blue-800';
    case 'facebook':
      return 'bg-blue-600 text-white';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export function isFacebookUrl(url: string | undefined): boolean {
  if (!url) return false;
  const urlLower = url.toLowerCase();
  
  // Check for common Facebook URL patterns
  if (urlLower.includes('facebook.com') || urlLower.includes('fb.com') || urlLower.includes('fb.me')) {
    return true;
  }
  
  // Try to parse as URL and check hostname
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    return hostname.includes('facebook.com') || hostname.includes('fb.com') || hostname.includes('fb.me');
  } catch {
    // If URL parsing fails, check if string contains Facebook patterns
    return urlLower.includes('facebook.com') || urlLower.includes('fb.com') || urlLower.includes('fb.me');
  }
}

export function getPercentageColor(percentage: number): string {
  if (percentage < 0) {
    return 'text-red-900';
  } else if (percentage >= 0 && percentage < 0.99) {
    return 'text-red-900';
  } else if (percentage >= 0.99 && percentage < 25) {
    return 'text-yellow-500';
  } else if (percentage >= 25 && percentage < 50) {
    return 'text-amber-800';
  } else if (percentage >= 50 && percentage < 75) {
    return 'text-orange-500';
  } else if (percentage >= 75 && percentage < 90) {
    return 'text-purple-500';
  } else if (percentage >= 90 && percentage < 100) {
    return 'text-blue-500';
  } else {
    return 'text-green-500';
  }
}
