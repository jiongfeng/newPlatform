<template>
  <el-dialog :title="
      this.formModel.type == 'add'
        ? '新增版本信息'
        : this.formModel.type == 'update'
        ? '编辑版本信息'
        : '浏览版本信息'
    "
             :visible="visible"
             @close="close"
             top="5vh"
             :modal-append-to-body="false"
             :close-on-click-modal="false">
    <el-form :model="formModel"
             v-loading="loading"
             ref="formModel"
             label-width="80px"
             label-position="left"
             :rules="rules">
      <el-form-item label="版本号"
                    prop="version">
        <el-input v-model="formModel.version"
                  :disabled="formModel.type !== 'add'"
                  :placeholder="
            this.formModel.type == 'add' ? '请输入版本号，例：0.01' : ''
          " />
      </el-form-item>
      <el-form-item label="版本描述"
                    prop="desc">
        <el-input v-model="formModel.desc"
                  type="textarea"
                  :disabled="formModel.type == 'readOnly'"
                  rows="10" />
      </el-form-item>
      <!--        <el-form-item label="角色状态" prop="status">-->
      <!--          <el-radio-group-->
      <!--            v-model="versionForm.status"-->
      <!--          >-->
      <!--            <el-radio label="0">启用</el-radio>-->
      <!--            <el-radio label="1">停用</el-radio>-->
      <!--          </el-radio-group>-->
      <!--        </el-form-item>-->
    </el-form>
    <template #footer>
      <el-button @click="resetForm('formModel')"
                 v-if="formModel.type == 'add'"
                 :disabled="loading">重置</el-button>
      <el-button type="primary"
                 @click="confirmVersion('formModel')"
                 v-if="formModel.type != 'readOnly'"
                 :disabled="loading">
        保存
      </el-button>
      <el-button type="primary"
                 @click="formEdit()"
                 v-if="formModel.type == 'readOnly'"
                 :disabled="loading">编辑</el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>
  
  <script>
import { addVersion, updVersion, getVersionDetail } from "@/api/version";
import { paramsToFormData } from "@/utils/tools";
export default {
  name: "version-dialog",
  components: {},
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    //新增默认版本号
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
        this.resetForm("formModel");

        if (this.versionnum == "0") {
          // 新增
          this.formModel.type = "add";
        } else {
          // 详情
          this.formModel.type = "readOnly";
          //详情获取
          this.getInfo({ Id: this.versionnum });
        }
      }
    },
  },

  data () {
    return {
      formModel: {
        // 表单 默认值为新增时的值
        Id: "",
        version: "",
        desc: "",
        type: "add", // readOnly-浏览 update-编辑 add-新增
      },
      //验证规则
      rules: {
        version: [
          { required: true, message: "请输入版本号", trigger: "blur" },
          { min: 1, max: 8, message: "请输入1~8个字符", trigger: "blur" },
          { pattern: /\d.\d/, message: "版本号格式错误", trigger: "blur" },
        ],
        desc: [
          {
            min: 1,
            max: 10240,
            message: "请输入1~10240个字符",
            trigger: "blur",
          },
        ],
      },
      loading: false, // 弹框是否加载中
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
      this.formModel.type = "update";
    },

    //保存按钮
    async confirmVersion (formName) {
      let res = {};

      this.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (valid) {
        if (this.formModel.type === "add") {
          res = await addVersion(paramsToFormData(this.formModel));
        } else {
          res = await updVersion(paramsToFormData(this.formModel));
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
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    //获取详细信息
    async getInfo (data) {
      let res = await getVersionDetail(paramsToFormData(data));
      this.formModel.Id = res.data.id;
      this.formModel.version = res.data.version;
      this.formModel.desc = res.data.desc;
    },
  },
};
</script>
  
  <style></style>
  