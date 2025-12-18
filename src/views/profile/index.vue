<template>
  <div class="app-container">
    <div v-if="user">
      <el-row :gutter="20">

        <el-col :span="6"
                :xs="24">
          <user-card :user="user" />
        </el-col>

        <el-col :span="18"
                :xs="24">
          <el-card>
            <el-tabs v-model="activeTab">
              <el-tab-pane label="修改密码"
                           name="password">
                <account :user="user" />
              </el-tab-pane>
              <!-- <el-tab-pane label="修改手机号"
                           name="phone">
                <ChangePhone :user="user" />
              </el-tab-pane> -->

            </el-tabs>
          </el-card>
        </el-col>

      </el-row>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import UserCard from './components/UserCard'
import ChangePhone from './components/changePhone'
import Timeline from './components/Timeline'
import Account from './components/Account'

export default {
  name: 'Profile',
  components: { UserCard, ChangePhone, Timeline, Account },
  data () {
    return {
      user: {},
      activeTab: 'password'
    }
  },
  watch: {
    avatar: {
      handler () {
        this.getUser()
      },
      deep: true
    },
    phone: {
      handler () {
        this.getUser()
      },
      deep: true
    },

  },
  computed: {
    ...mapGetters([
      'name',
      'avatar',
      'roles',
      'uid',
      'phone',
      'loginacct',
      'userid'
    ])
  },
  created () {
    this.getUser()
  },
  methods: {
    getUser () {
      this.user = {
        name: this.name,
        role: this.roles.join(' | '),
        email: 'admin@test.com',
        avatar: this.avatar,
        uid: this.uid,
        phone: this.phone,
        loginacct: this.loginacct,
        userid: this.userid
      }
      if (this.avatar == null) {
        this.user.avatar = ''
      }
    }
  }
}
</script>
