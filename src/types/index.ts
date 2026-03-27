export type UserRole = 'subscriber' | 'admin'
export type SubscriptionStatus = 'active' | 'inactive' | 'cancelled' | 'lapsed' | 'past_due'
export type PlanType = 'monthly' | 'yearly'
export type DrawStatus = 'pending' | 'simulated' | 'published'
export type DrawType = 'random' | 'algorithmic'
export type MatchTier = 'match5' | 'match4' | 'match3'
export type VerificationStatus = 'pending' | 'approved' | 'rejected'
export type PaymentStatus = 'pending' | 'paid'

export interface User {
  id: string
  email: string
  full_name: string
  phone?: string
  role: UserRole
  handicap?: number
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Charity {
  id: string
  name: string
  description: string
  short_description?: string
  image_url?: string
  website_url?: string
  category?: string
  is_featured: boolean
  is_active: boolean
  total_received: number
  created_at: string
  updated_at: string
  events?: CharityEvent[]
}

export interface CharityEvent {
  id: string
  charity_id: string
  title: string
  description?: string
  event_date: string
  location?: string
  created_at: string
}

export interface Subscription {
  id: string
  user_id: string
  plan_type: PlanType
  status: SubscriptionStatus
  stripe_subscription_id?: string
  stripe_customer_id?: string
  amount: number
  currency: string
  charity_id?: string
  charity_percentage: number
  current_period_start?: string
  current_period_end?: string
  cancelled_at?: string
  created_at: string
  updated_at: string
  charity?: Charity
}

export interface GolfScore {
  id: string
  user_id: string
  score: number
  played_at: string
  course_name?: string
  notes?: string
  created_at: string
}

export interface Draw {
  id: string
  title: string
  draw_month: number
  draw_year: number
  status: DrawStatus
  draw_type: DrawType
  winning_numbers: number[]
  total_pool: number
  jackpot_pool: number
  match4_pool: number
  match3_pool: number
  jackpot_rolled_over: boolean
  rollover_amount: number
  published_at?: string
  created_at: string
  updated_at: string
}

export interface DrawEntry {
  id: string
  draw_id: string
  user_id: string
  scores: number[]
  matches: number
  is_winner: boolean
  match_tier?: MatchTier
  created_at: string
  user?: User
}

export interface Winner {
  id: string
  draw_id: string
  user_id: string
  draw_entry_id: string
  match_tier: MatchTier
  prize_amount: number
  verification_status: VerificationStatus
  payment_status: PaymentStatus
  proof_url?: string
  proof_submitted_at?: string
  verified_at?: string
  paid_at?: string
  admin_notes?: string
  created_at: string
  updated_at: string
  user?: User
  draw?: Draw
}

export interface CharityContribution {
  id: string
  user_id: string
  charity_id: string
  subscription_id?: string
  amount: number
  contribution_date: string
  created_at: string
  charity?: Charity
}

// API Response types
export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

// Auth types
export interface AuthUser {
  id: string
  email: string
  full_name: string
  role: UserRole
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface SignupData {
  email: string
  password: string
  full_name: string
  phone?: string
}

// Dashboard stats
export interface DashboardStats {
  totalUsers: number
  activeSubscribers: number
  totalPrizePool: number
  totalCharityContributions: number
  monthlyRevenue: number
  drawsThisMonth: number
}
