<template>
  <el-card style="margin-bottom:20px;">
    <div slot="header"
         class="clearfix">
      <span>个人中心</span>
    </div>
    <div class="user-profile"
         style="display: flex;">
      <!-- <div class="box-center">
        <i style="float:right;font-size:18px;"
           class="el-icon-upload"
           @click="showAvatarDialog" />
        <pan-thumb :image="user.avatar"
                   :height="'100px'"
                   :width="'100px'"
                   :hoverable="false">
          <div>欢迎!</div>
          {{ user.name }}
        </pan-thumb>
      </div>
      <div class="box-center">
        <div class="user-name text-center">{{ user.name }}</div>
      </div> -->

      <div class="box-center"
           style="display: flex;">
        <div>
          <pan-thumb :image="user.avatar"
                     :height="'100px'"
                     :width="'100px'"
                     :hoverable="false">
            <div>欢迎!</div>
            {{ user.name }}
          </pan-thumb>
          <div class="user-name text-center"
               style="padding-top: 20px;">{{ user.name }}</div>
        </div>
        <i style="float:right;font-size:18px;cursor: pointer;"
           class="el-icon-upload"
           @click="showAvatarDialog" />
      </div>
    </div>
    <avatar-dialog :userid="user.userid"
                   :visible.sync="avatarDialogVisible"></avatar-dialog>
  </el-card>
</template>

<script>
import PanThumb from '@/components/PanThumb'
import AvatarDialog from "@/views/profile/components/avatarDialog";

export default {
  components: { AvatarDialog, PanThumb },
  props: {
    user: {
      type: Object,
      default: () => {
        return {
          name: '',
          email: '',
          avatar: '',
          role: '',
          uid: '',
          userid: ''
        }
      }
    }
  },
  data () {
    return {
      avatarDialogVisible: false,
    }
  },
  methods: {
    showAvatarDialog () {
      this.avatarDialogVisible = true;
    }
  }
}
</script>

<style lang="scss" scoped>
.box-center {
  margin: 0 auto;
  display: table;
}

.text-muted {
  color: #777;
}

.user-profile {
  .user-name {
    font-weight: bold;
  }

  .box-center {
    padding-top: 10px;
  }

  .user-role {
    padding-top: 10px;
    font-weight: 400;
    font-size: 14px;
  }

  .box-social {
    padding-top: 30px;

    .el-table {
      border-top: 1px solid #dfe6ec;
    }
  }

  .user-follow {
    padding-top: 20px;
  }
}

.user-bio {
  margin-top: 20px;
  color: #606266;

  span {
    padding-left: 4px;
  }

  .user-bio-section {
    font-size: 14px;
    padding: 15px 0;

    .user-bio-section-header {
      border-bottom: 1px solid #dfe6ec;
      padding-bottom: 10px;
      margin-bottom: 10px;
      font-weight: bold;
    }
  }
}
</style>
