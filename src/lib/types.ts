export type Profile = {
  id: number
  name: string
  location: string
  available: boolean
  tagline: string
  headline_one: string
  headline_two: string
  headline_accent: string
  intro: string
  role_list: string
  bio: string
  objective: string
  philosophy: string
  portrait_url: string
  resume_url: string
  email: string
  github_user: string
  instagram_url: string
  linkedin_url: string
  projects_count: number | null
  tech_count: number | null
  years_count: number | null
  contributions_count: number | null
}
export type Ordered = { id: number; sort_order: number }
export type Project = Ordered & { title: string; category: string; description: string; image_url: string; stack: string; concept: boolean; demo_url: string; github_url: string; brief: string; approach: string }
export type Skill = Ordered & { name: string; category: string; level: string }
export type Milestone = Ordered & { title: string; kind: string; period: string; organisation: string; description: string }
export type Service = Ordered & { title: string; description: string; detail: string; icon: string }
export type BrandStatus = 'active' | 'coming_soon' | 'inactive'
export type Brand = Ordered & {
  name: string
  category: string
  description: string
  theme: string
  logo_url: string
  status: BrandStatus
  facebook_url: string
  instagram_url: string
  youtube_url: string
  website_url: string
}
export type Message = { id: string; name: string; email: string; subject: string; message: string; created_at: string; seen: boolean }
export type Inbox = { messages: Message[]; total: number; unread: number }
export type PortfolioData = { profile: Profile; projects: Project[]; skills: Skill[]; journey: Milestone[]; services: Service[]; brands: Brand[] }
export type Collection = Exclude<keyof PortfolioData, 'profile'>
export type Entry = PortfolioData[Collection][number]
export type ConnectionProps = { profile: Profile; connect: (network: string) => void }
export type Discuss = (subject: string) => void
