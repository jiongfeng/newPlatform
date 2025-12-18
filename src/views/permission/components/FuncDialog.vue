<template>
  <el-dialog :title="dialogTitle"
             :visible="visible"
             @close="close"
             :close-on-click-modal="false"
             :modal-append-to-body="false">
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             label-width="100px"
             v-loading="showModel.loading">
      <el-form-item label="功能Url"
                    prop="funcurl">
        <el-input v-model="formModel.funcurl"
                  :disabled="showModel.type == 'readOnly'"
                  placeholder="请输入功能Url，例：/Home/Users/userlogin"></el-input>
      </el-form-item>
      <el-form-item label="功能名称"
                    prop="funcname">
        <el-input v-model="formModel.funcname"
                  :disabled="showModel.type == 'readOnly'"
                  placeholder="请输入功能名称"></el-input>
      </el-form-item>
      <el-form-item label="功能标签"
                    prop="functag">
        <el-input v-model="formModel.functag"
                  :disabled="showModel.type == 'readOnly'"
                  placeholder="请输入功能标签，例：Users"></el-input>
      </el-form-item>
      <el-form-item label="排序"
                    prop="sort">
        <el-input-number v-model="formModel.sort"
                         step-strictly
                         :min="0"
                         :max="999999999"
                         :disabled="showModel.type == 'readOnly'"></el-input-number>
      </el-form-item>
      <el-form-item el-form-item
                    label="备注"
                    prop="remark">
        <el-input v-model="formModel.remark"
                  :disabled="showModel.type == 'readOnly'"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('formModel')"
                 v-if="showModel.type == 'add'"
                 :disabled="showModel.loading">重置</el-button>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 v-if="showModel.type != 'readOnly'"
                 :disabled="showModel.loading">保存</el-button>
      <el-button type="primary"
                 @click="formEdit"
                 v-if="showModel.type == 'readOnly'"
                 :disabled="showModel.loading">编辑</el-button>
      <el-button @click="close">
                关闭
              </el-button>
    </template>
  </el-dialog>
</template>

  <script>
import { getGrantFuncInfo, saveGrantFunc, updateGrantFunc } from "@/api/grant";

export default {
  name: "func-dialog",
  components: {},
  props: {
    pfuncid: {
      type: String,
      default () {
        return "";
      },
    },
    pfuncname: {
      type: String,
      default () {
        return "";
      },
    },
    id: {
      type: String,
      default () {
        return "0";
      },
    },
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    visible (value, oldVal) {
      if (value) {
        // 模态框显示
        this.resetForm("formModel");
        if (this.id != 0) {
          this.showModel.type = "readOnly";
          this.getInfo(this.id);
        } else {
          this.showModel.type = "add";
        }
      }
    },
  },
  data () {
    return {
      formModel: {
        funcurl: "",
        funcname: "",
        functag: "",
        sort: 0,
        remark: "",
        funcid: "",
        functype: "2",
        fMenu: "0",
        status: "0",
        pfuncid: "",
      },
      rules: {
        funcurl: [
          { required: true, message: "请输入功能Url", trigger: "blur" },
          { min: 0, max: 63, message: "请输入1~63个字符", trigger: "blur" },
        ],
        funcname: [
          { required: true, message: "请输入功能名称", trigger: "blur" },
          { min: 0, max: 127, message: "请输入1~127个字符", trigger: "blur" },
        ],
        functag: [
          { required: true, message: "请输入功能标签", trigger: "blur" },
          { min: 0, max: 31, message: "请输入1~31个字符", trigger: "blur" },
        ],
        sort: [{ required: true, message: "请输入排序" }],
      },
      showModel: {
        loading: false,
        type: "add",
      },
    };
  },
  computed: {
    // 弹框title
    dialogTitle () {
      let title =
        this.showModel.type === "add"
          ? "新增"
          : this.showModel.type === "update"
            ? "编辑功能"
            : "浏览功能";
      if (this.showModel.type === "add") {
        if (this.pfuncid == "") {
          // 根节点
          title += "根节点";
        } else {
          title += this.pfuncname + "的子功能";
        }
      }
      return title;
    },
  },
  methods: {
    // 编辑按钮事件
    formEdit () {
      this.showModel.type = "update";
    },
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /*提交表单*/
    async submitForm (formName) {
      this.showModel.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (valid) {
        this.formModel.funcid = this.id;
        this.formModel.pfuncid = this.pfuncid;
        if (this.showModel.type == "add") {
          await this.saveAddfunc();
        } else {
          await this.saveEditfunc();
        }
      } else {
        this.$message.error("验证错误！");
      }
      this.showModel.loading = false;
    },
    /* 重置form */
    resetForm (formName) {
      if (this.$refs[formName]) {
        this.$refs[formName].resetFields();
      }
    },
    /* 获取单条信息 */
    async getInfo (id) {
      this.showModel.loading = true;
      const res = await getGrantFuncInfo({ funcid: id });
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        this.formModel.funcurl = res.funcurl;
        this.formModel.funcname = res.funcname;
        this.formModel.functag = res.functag;
        this.formModel.sort = res.sort;
        this.formModel.remark = res.remark;
        this.formModel.functype = res.functype;
        this.formModel.fMenu = res.fmenu;
        this.formModel.status = res.status;
      }
      //  else {
      //   this.$message.error(res.rspmsg);
      // }
      this.showModel.loading = false;
    },
    /*编辑节点（保存） */
    async saveEditfunc () {
      const res = await updateGrantFunc(this.formModel);
      if (res.rspcode === "00000") {
        this.$message.success("保存节点成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    /*新增节点（保存） */
    async saveAddfunc () {
      const res = await saveGrantFunc({ ...this.formModel, pfuncid: this.pfuncid });
      if (res.rspcode === "00000") {
        this.$message.success("新增节点成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
  },
};
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
>>> .el-dialog__footer {
  padding-top: 0;
}
</style>
