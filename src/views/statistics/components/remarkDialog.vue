<template>
  <div>
    <el-dialog title="机构明细"
               class="mingxi"
               :visible="visible"
               @close="close"
               width="50%"
               :close-on-click-modal="false"
               top="5vh">
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-input type="textarea"
                      :value="DeptId"
                      style="width:100%;"
                      :rows="10"
                      disabled></el-input>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="close">
          关闭
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>

export default {
  name: "remark-dialog",
  components: {},
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    remark: {
      type: String,
      default () {
        return '';
      },
    }
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.DeptId = this.remark
      }
    },
  },
  data () {
    return {
      DeptId: ''
    };
  },
  methods: {
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
  },
};
</script>

<style scoped>
.el-form-item {
  margin-bottom: 5px !important;
}

>>> .el-dialog {
  width: 60%;
}
</style>
<style>
.mingxi .el-dialog__body {
  padding-top: 10px;
}
</style>