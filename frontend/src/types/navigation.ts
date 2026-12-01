import type { LucideIcon } from 'lucide-react'

export interface NavSubmodule {
  title: string
  description: string
}

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  description: string
  submodules: NavSubmodule[]
}

export interface NavSection {
  title: string
  items: NavItem[]
}
