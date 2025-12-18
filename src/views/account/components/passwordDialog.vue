<template>
  <el-dialog title="默认密码信息"
             :visible="visible"
             @close="close"
             width="500px"
             style="height: 500px;"
             :close-on-click-modal="false"
             :modal-append-to-body="false">
    <!-- <div style="font-size: 18px;">您的默认密码为{{ text }}</div> -->
    <el-form :inline="true">
      <el-form-item label="用户账号:"
                    label-width="80px">
        <el-row :gutter="20">
          <el-col style="font-size: 18px;">
            <el-input v-model="usernames"
                      style="width: 300px;"
                      :disabled="true">
            </el-input>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label="初始密码:"
                    label-width="80px">
        <el-row>
          <el-col style="font-size: 18px;">
            <el-input v-model="text"
                      style="width: 300px;"
                      :disabled="true">
            </el-input>
          </el-col>
        </el-row>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary"
                 @click="copy">
        复制
      </el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>
  <script>


export default {
  name: "password-dialog",
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    usernames: {
      type: String,
      default () {
        return '';
      },
    }
  },
  data () {
    return {
      text: '123456a',
      userinfo: ''
    };
  },
  mounted () {

  },
  watch: {
    visible (value, oldVal) {
      if (value) {
        this.userinfo = '用户账号：' + this.usernames + '\n初始密码：' + this.text
      }
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    //复制方法
    copy () {
      this.$copyText(this.userinfo).then(
        e => {
          this.$message.success('复制成功')
        },
        e => {
          this.$message.error('复制失败')
        }
      )
    }
  },
};
</script>
  
  <style scoped></style>
  