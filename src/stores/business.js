import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

export const useBusinessStore = defineStore('business', {
  state: () => ({
    selectedBusinessId: Number(localStorage.getItem('kr_business_id')) || null,
    selectedBranchId: Number(localStorage.getItem('kr_branch_id')) || null
  }),

  getters: {
    currentBusiness() {
      const auth = useAuthStore()
      if (!auth.staffBusinesses.length) return null
      return (
        auth.staffBusinesses.find((b) => b.business_id === this.selectedBusinessId) ||
        auth.staffBusinesses[0]
      )
    },

    availableBranches() {
      const biz = this.currentBusiness
      if (!biz) return []
      if (biz.assigned_branch_id) {
        return (biz.branches || []).filter((br) => br.id === biz.assigned_branch_id)
      }
      return biz.branches || []
    },

    currentBranch() {
      return this.availableBranches.find((br) => br.id === this.selectedBranchId) || null
    },

    activeSubscriptionTarget() {
      return this.currentBranch || this.currentBusiness
    },

    isCurrentBusinessAccessible() {
      const auth = useAuthStore()
      if (auth.user?.is_super_admin) return true
      const biz = this.currentBusiness
      if (!biz) return false

      const checkTarget = (t) => {
        if (!t) return false
        if (t.is_active === false || t.is_accessible === false) return false
        if (t.subscription_status === 'expired') return false
        if (t.subscription_status === 'trial' && t.trial_ends_at) {
          return new Date(t.trial_ends_at).getTime() > Date.now()
        }
        return t.subscription_status === 'active' || t.subscription_status === 'trial'
      }

      if (!checkTarget(biz)) return false
      if (this.currentBranch) {
        return checkTarget(this.currentBranch)
      }
      if (this.availableBranches.length > 0) {
        return this.availableBranches.some((br) => checkTarget(br))
      }
      return true
    },

    trialDaysRemaining() {
      const target = this.activeSubscriptionTarget
      if (!target || target.subscription_status !== 'trial') return 0
      if (target.trial_ends_at) {
        const diffMs = new Date(target.trial_ends_at).getTime() - Date.now()
        if (diffMs <= 0) return 0
        return Math.ceil(diffMs / 86400000)
      }
      return Number(target.trial_days_remaining || 0)
    },

    showTrialWarningBanner() {
      const auth = useAuthStore()
      if (auth.user?.is_super_admin) return false
      const target = this.activeSubscriptionTarget
      if (!target || !this.isCurrentBusinessAccessible) return false
      return target.subscription_status === 'trial' && this.trialDaysRemaining <= 2
    },

    hasPermission() {
      return (permission) => {
        if (!permission) return true
        const auth = useAuthStore()
        if (auth.user?.is_super_admin) return true
        const biz = this.currentBusiness
        if (!biz) return false
        if (biz.role === 'business_owner') return true
        const perms = biz.permissions || []
        return perms.includes('*') || perms.includes(permission)
      }
    }
  },

  actions: {
    initFromAuth() {
      const auth = useAuthStore()
      const list = auth.staffBusinesses
      if (!list.length) return

      const valid = list.find((b) => b.business_id === this.selectedBusinessId)
      const active = valid || list[0]
      this.selectBusiness(active.business_id)
    },

    selectBusiness(businessId) {
      this.selectedBusinessId = Number(businessId)
      localStorage.setItem('kr_business_id', String(this.selectedBusinessId))

      const auth = useAuthStore()
      const biz = auth.staffBusinesses.find((b) => b.business_id === this.selectedBusinessId)
      if (biz?.assigned_branch_id) {
        this.selectBranch(biz.assigned_branch_id)
      } else {
        this.selectBranch(null)
      }
    },

    selectBranch(branchId) {
      this.selectedBranchId = branchId ? Number(branchId) : null
      if (this.selectedBranchId) {
        localStorage.setItem('kr_branch_id', String(this.selectedBranchId))
      } else {
        localStorage.removeItem('kr_branch_id')
      }
    }
  }
})
