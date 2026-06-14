// ============================================
// BACKEND: src/models/User.ts
// ============================================
export interface PaymentNumbers {
  mpesa?: string;
  tigopesa?: string;
  airtel?: string;
}

export interface PersonalDetails {
  email?: string;
  phone?: string;
  website?: string;
  [key: string]: any;
}

export interface User {
  id: string;
  full_name: string;
  business_name?: string;
  payment_numbers?: PaymentNumbers;
  lipa_number?: string;
  address?: string;
  city?: string;
  region?: string;
  street?: string;
  bio?: string;
  services?: string;
  personal_details?: PersonalDetails;
  social_verified: boolean;
  qr_code?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserDTO {
  full_name: string;
  business_name?: string;
  payment_numbers?: PaymentNumbers;
  lipa_number?: string;
  address?: string;
  city?: string;
  region?: string;
  street?: string;
  bio?: string;
  services?: string;
  personal_details?: PersonalDetails;
}
