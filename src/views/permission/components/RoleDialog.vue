<template>
  <el-dialog :title="
      dialogType === 'add'
        ? '新增角色'
        : dialogType === 'update'
        ? '编辑角色'
        : '浏览角色'
    "
             :visible="visible"
             @close="close"
             :close-on-click-modal="false"
             :modal-append-to-body="false">
    <el-form :model="role"
             ref="role"
             label-width="80px"
             v-loading="loading"
             :rules="rules">
      <el-form-item label="角色ID"
                    prop="gpid">
        <el-input v-model="role.gpid"
                  :placeholder="dialogType == 'add' ? '请输入2位数字ID' : ''"
                  :disabled="dialogType !== 'add'" />
      </el-form-item>
      <el-form-item label="角色名称"
                    prop="gpname">
        <el-input v-model="role.gpname"
                  :placeholder="dialogType == 'add' ? '请输入角色名称' : ''"
                  :disabled="dialogType == 'readOnly'" />
      </el-form-item>
      <el-form-item label="角色描述"
                    prop="desc">
        <el-input v-model="role.desc"
                  :disabled="dialogType == 'readOnly'"
                  :autosize="{ minRows: 2, maxRows: 10 }"
                  type="textarea" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('role')"
                 v-if="dialogType == 'add'"
                 :disabled="loading">重置</el-button>
      <el-button type="primary"
                 @click="confirmRole('role')"
                 v-if="dialogType != 'readOnly'"
                 :disabled="loading">
        保存
      </el-button>
      <el-button type="primary"
                 @click="formEdit()"
                 v-if="dialogType == 'readOnly'"
                 :disabled="loading">编辑</el-button>
      <el-button @click="close">
                关闭
              </el-button>
    </template>
  </el-dialog>
</template>
<script>
import { getRolesInfo, addRole, updateRole } from "@/api/role";
export default {
  name: "role-dialog",
  components: {},
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    //新增详情区分
    versionnum: {
      type: String,
      default () {
        return "0";
      },
    },
  },
  watch: {
    // 弹框显示、关闭时的操作
    visible (value, oldVal) {
      if (value) {
        // 模态框显示
        this.resetForm("role");

        if (this.versionnum == "0") {
          // 新增
          this.dialogType = "add";
        } else {
          // 详情
          this.dialogType = "readOnly";
          //详情获取
          this.getInfo({ gpid: this.versionnum });
        }
      }
    },
  },
  data () {
    return {
      dialogType: "add", //类型
      loading: false,

      role: {
        gpid: "",
        gpname: "",
        desc: "",
        status: "0",
        lasttime: "",
      },
      rules: {
        gpid: [
          { required: true, message: "请输入ID", trigger: "blur" },
          { min: 2, max: 2, message: "请输入2个字符", trigger: "blur" },
          { pattern: /^\d+$/, message: "请输入数字", trigger: "blur" },
        ],
        gpname: [
          { required: true, message: "请输入角色名称", trigger: "blur" },
          { min: 1, max: 32, message: "请输入1~32个字符", trigger: "blur" },
        ],
        desc: [{ min: 1, max: 255, message: "请输入1~255个字符", trigger: "blur" }],
      },
    };
  },
  methods: {
    /* 重置form */
    resetForm (formName) {
      if (this.$refs[formName]) {
        this.$refs[formName].resetFields();
      }
    },
    //编辑按钮
    formEdit () {
      this.dialogType = "update";
    },

    //获取详细信息
    async getInfo (gpid) {
      this.loading = true
      let res = await getRolesInfo(gpid);
      this.role.gpid = res.gpid;
      this.role.gpname = res.gpname;
      this.role.desc = res.desc;
      this.role.status = res.status;
      this.role.lasttime = res.lasttime;
      this.loading = false
    },

    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },

    //提交按钮
    async confirmRole (formName) {
      let res = {};

      this.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );

      if (valid) {
        if (this.dialogType === "add") {
          res = await addRole(this.role);
        } else {
          res = await updateRole({ ...this.role, gpid: this.role.gpid });
        }
      } else {
        this.$message.error("验证错误！");
      }
      if (res.rspcode !== "00000") {
        this.loading = false;
        return;
      }
      this.loading = false;
      this.$message.success("保存成功");
      this.$emit("update:visible", false);
      this.$emit("get-data");
    },
  },
};
</script>

<style></style>
