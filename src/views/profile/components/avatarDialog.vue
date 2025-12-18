<template>
  <el-dialog title="上传头像"
             :visible="visible"
             @close="close"
             width="30%"
             top="5vh">
    <el-upload class="avatar-uploader"
               action=""
               :show-file-list="false"
               :on-change="handleChange"
               :auto-upload="false"
               :before-upload="beforeAvatarUpload"
               accept=".JPG, .JPEG,.jpg, .jpeg"
               :on-remove="handleRemove">
      <img v-if="newAvatar"
           :src="newAvatar"
           class="avatar">
      <i v-else
         class="el-icon-plus avatar-uploader-icon"></i>
    </el-upload>
    <div class="upload-button"
         style="margin-top: 100px; text-align: center;">
      <el-button style="width: 50%"
                 size="small"
                 type="success"
                 @click="submitUpload">上传到服务器</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { changeUserAvatar } from "@/api/user";
import { paramsToFormData } from "@/utils/tools";
import store from "@/store";

export default {
  name: "avatarDialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    userid: {
      type: String,
      default () {
        return "0";
      },
    },
  },

  data () {
    return {
      newAvatar: ''
    }
  },
  methods: {
    handleRemove: function () {
      this.newAvatar = ""
    },
    handleChange: function (file) {
      var that = this
      let reader = new FileReader()
      reader.readAsDataURL(file.raw)
      reader.onload = function (event) {
        that.newAvatar = this.result
      }
    },
    beforeAvatarUpload: function (file) {
      const isJPG = file.type === 'image/jpeg';
      const isLt2M = file.size / 1024 < 220;

      if (!isJPG) {
        this.$message.error('上传头像图片只能是 JPG 格式!');
      }
      if (!isLt2M) {
        this.$message.error('上传头像图片大小不能超过 200KB!');
      }
      return isJPG && isLt2M;
    },
    async submitUpload () {
      if (this.newAvatar.length > 0) {
        const res = await changeUserAvatar(paramsToFormData({
          uuid: this.userid,
          avatar: this.newAvatar
        }))
        if (res.rspcode == "00000") {
          this.newAvatar = ""
          this.$message.success('上传成功');
          this.$emit("update:visible", false);
          await store.dispatch('user/getCurrentUserInfo')
        }

      } else {
        this.$message.error("没有待上传文件！");
      }

    },
    close () {
      this.newAvatar = ''
      this.$emit("update:visible", false);
    },
  }
}
</script>

<style>
.avatar-uploader .el-upload {
  border: 1px dashed grey;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
.avatar-uploader {
  width: 50%;
  margin: auto;
  text-align: center;
}
.el-upload__input {
  display: none !important;
}

.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}
.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}
.avatar {
  width: 178px;
  height: 178px;
  display: block;
}
</style>
