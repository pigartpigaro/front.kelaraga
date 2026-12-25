<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-gutter-sm q-mb-md">
      <div class="text-h5 text-weight-bold">Staf, Cabang & Hak Akses</div>
      <div class="row q-gutter-sm">
        <q-btn
          v-if="businessStore.hasPermission('branches.manage')"
          outline
          color="primary"
          icon="add_business"
          label="Tambah Cabang"
          @click="openCreateBranch"
        />
        <q-btn outline color="primary" icon="admin_panel_settings" label="Buat Role" @click="openCreateRole" />
        <q-btn color="primary" text-color="white" icon="person_add" label="Tambah Staf" @click="openCreateStaff" />
      </div>
    </div>

    <div v-if="loading" class="column items-center justify-center q-pa-xl">
      <q-spinner-dots color="primary" size="42px" />
      <div class="text-caption kr-text-secondary q-mt-sm">Memuat data staf, cabang & hak akses...</div>
    </div>

    <template v-else>
      <div v-if="branches.length" class="row q-col-gutter-md q-mb-md">
        <div v-for="branch in branches" :key="branch.id" class="col-12 col-sm-6 col-md-4">
          <BranchQrCard :branch="branch" :editable="true" @rotated="loadData" @edit="openEditBranch" />
        </div>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-lg-7">
          <q-card class="kr-card q-pa-md full-height">
            <div class="text-subtitle1 text-weight-bold q-mb-sm">Daftar Staf</div>
            <q-list v-if="staffList.length" separator class="kr-list-scroll">
              <q-item v-for="s in staffList" :key="s.id">
                <q-item-section>
                  <q-item-label class="text-weight-medium">
                    {{ s.name }}
                    <q-badge v-if="!s.is_active" color="negative" class="q-ml-xs">Nonaktif</q-badge>
                  </q-item-label>
                  <q-item-label caption class="kr-text-secondary">
                    @{{ s.username }} • {{ s.branch?.name || 'Semua Cabang' }}
                  </q-item-label>
                </q-item-section>
                <q-item-section side>
                  <div class="row items-center q-gutter-xs">
                    <q-badge color="secondary" text-color="dark">{{ s.role?.name }}</q-badge>
                    <ActionMenu :items="[{ label: 'Edit Staf', icon: 'edit', color: 'primary', action: () => openEditStaff(s) }]" />
                  </div>
                </q-item-section>
              </q-item>
            </q-list>
            <EmptyState v-else title="Belum ada staf terdaftar" />
          </q-card>
        </div>

        <div class="col-12 col-lg-5">
          <q-card class="kr-card q-pa-md full-height">
            <div class="text-subtitle1 text-weight-bold q-mb-sm">Role & Hak Akses</div>
            <q-list v-if="roles.length" separator class="kr-list-scroll">
              <q-item v-for="r in roles" :key="r.id">
                <q-item-section>
                  <q-item-label class="text-weight-medium">
                    {{ r.name }}
                    <q-badge v-if="r.is_system" color="grey-3" text-color="dark" class="q-ml-xs">Sistem</q-badge>
                  </q-item-label>
                  <q-item-label caption class="kr-text-secondary">
                    {{ r.permissions?.length || 0 }} hak akses
                  </q-item-label>
                </q-item-section>
                <q-item-section side>
                  <ActionMenu
                    :items="[
                      {
                        label: ['business_owner', 'super_admin'].includes(r.slug) ? 'Lihat Detail' : 'Edit Role & Hak Akses',
                        icon: ['business_owner', 'super_admin'].includes(r.slug) ? 'visibility' : 'edit',
                        color: 'primary',
                        action: () => openRole(r)
                      }
                    ]"
                  />
                </q-item-section>
              </q-item>
            </q-list>
            <EmptyState v-else title="Belum ada role" />
          </q-card>
        </div>
      </div>
    </template>

    <StaffDialog
      v-model="staffDialogOpen"
      :roles="roles"
      :branches="branches"
      :staff="selectedStaff"
      @saved="loadData"
    />
    <RoleDialog
      v-model="roleDialogOpen"
      :permissions="allPermissions"
      :role="selectedRole"
      @saved="loadData"
    />
    <BranchDialog
      v-model="branchDialogOpen"
      :branch="selectedBranch"
      @saved="loadData"
    />
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { businessService, staffService } from 'src/services/api.service'
import { useBusinessStore } from 'src/stores/business'
import ActionMenu from 'src/components/shared/ActionMenu.vue'
import EmptyState from 'src/components/shared/EmptyState.vue'
import BranchQrCard from './comp/BranchQrCard.vue'
import BranchDialog from './comp/BranchDialog.vue'
import StaffDialog from './comp/StaffDialog.vue'
import RoleDialog from './comp/RoleDialog.vue'

const businessStore = useBusinessStore()
const loading = ref(false)
const branches = ref([])
const staffList = ref([])
const roles = ref([])
const allPermissions = ref([])

const staffDialogOpen = ref(false)
const selectedStaff = ref(null)
const roleDialogOpen = ref(false)
const selectedRole = ref(null)
const branchDialogOpen = ref(false)
const selectedBranch = ref(null)

function openCreateBranch() {
  selectedBranch.value = null
  branchDialogOpen.value = true
}

function openEditBranch(b) {
  selectedBranch.value = b
  branchDialogOpen.value = true
}

function openCreateStaff() {
  selectedStaff.value = null
  staffDialogOpen.value = true
}

function openEditStaff(s) {
  selectedStaff.value = s
  staffDialogOpen.value = true
}

function openCreateRole() {
  selectedRole.value = null
  roleDialogOpen.value = true
}

function openRole(r) {
  selectedRole.value = r
  roleDialogOpen.value = true
}

async function loadData() {
  loading.value = true
  try {
    const [brRes, stRes, rlRes] = await Promise.all([
      businessService.getBranches(),
      staffService.list(),
      staffService.roles()
    ])
    branches.value = brRes.data.data || []
    staffList.value = stRes.data.data || []
    roles.value = rlRes.data.data?.roles || []
    allPermissions.value = rlRes.data.data?.permissions || []
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>
