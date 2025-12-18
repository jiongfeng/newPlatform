<template>
  <el-dialog
    :title="
      detailModel.type === 'add'
        ? '新增运行参数'
        : detailModel.type === 'update'
        ? '编辑运行参数'
        : '浏览运行参数'
    "
    :visible="visible"
    :close-on-click-modal="false"
    @close="close"
  >
    <el-form
      :model="detailModel"
      :rules="rules"
      v-loading="loading"
      class="demo-ruleForm"
      ref="detailModel"
      label-width="100px"
      label-height="60px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="参数类别" prop="prmtp">
            <el-select
              v-model="detailModel.prmtp"
              filterable
              popper-class="selectop"
              clearable
              placeholder="请选择"
              disabled
              style="width: 80%"
            >
              <el-option
                v-for="item in prmtplist"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="变量代码" prop="prmcode">
            <el-input
              v-model="detailModel.prmcode"
              placeholder="请输入变量代码"
              :maxlength="12"
              style="width: 80%"
              :disabled="detailModel.type !== 'add'"
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="参数类型" prop="prmfmt">
            <el-select
              v-model="detailModel.prmfmt"
              filterable
              :disabled="detailModel.type == 'readOnly'"
              placeholder="请选择"
              @change="prmfmtChange"
              style="width: 80%"
            >
              <el-option
                v-for="item in secondaryModel.prmFmtList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="变量名称" prop="prmnm">
            <el-input
              v-model="detailModel.prmnm"
              placeholder="请输入变量名称"
              :maxlength="20"
              style="width: 80%"
              :disabled="detailModel.type == 'readOnly'"
            >
              <template slot="suffix">
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="detailModel.prmnm"
                  placement="right"
                >
                  <i
                    class="el-icon-more-outline"
                    v-show="detailModel.prmnm.length > 14"
                  ></i>
                </el-tooltip>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item
            style="margin-bottom: 5px"
            v-if="detailModel.prmtp == 'WARN'"
          >
            <el-button
              @click="getMyAddr"
              :disabled="detailModel.type == 'readOnly'"
              type="primary"
            >
              <span aria-hidden="true" class="fa fa-plus"></span>我的通讯录
            </el-button>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="变量定义" prop="prmval">
            <el-input
              type="textarea"
              :autosize="{ minRows: 1, maxRows: 4 }"
              v-model="detailModel.prmval"
              placeholder="请输入变量定义"
              style="width: 80%"
              :maxlength="60"
              :disabled="detailModel.type == 'readOnly'"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="state">
            <el-radio-group
              v-model="detailModel.state"
              :disabled="detailModel.type == 'readOnly'"
            >
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div style="text-align: right">
      <el-button
        @click="resetForm('detailModel')"
        v-if="detailModel.type == 'add'"
        :disabled="loading"
      >
        重置
      </el-button>
      <el-button
        type="primary"
        @click="submitForm('detailModel')"
        v-if="detailModel.type != 'readOnly'"
        :disabled="loading"
      >
        保存
      </el-button>
      <el-button
        type="primary"
        @click="formEdit()"
        v-if="detailModel.type == 'readOnly'"
        :disabled="loading"
      >
        编辑
      </el-button>
      <el-button @click="close"> 关闭 </el-button>
    </div>
    <addrlst-dialog
      ref="addrlstDialog"
      :visible.sync="dialog1Visible"
      @phonelistchange="updatePhoneList"
    ></addrlst-dialog>
  </el-dialog>
</template>

<script>
import { getAddSysPrm, getDetailSysPrm } from "@/api/sysconfig";
import addrlstDialog from "@/views/SMSSending/components/addrlstDialog.vue";
export default {
  name: "sysconfig-dialog",
  components: { addrlstDialog },
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default() {
        return false;
      },
    },
    //新增详情区分 参数
    myprmtp: {
      type: String,
      default() {
        return "0";
      },
    },
    //新增参数
    myprmcode: {
      type: String,
      default() {
        return "0";
      },
    },
    // 参数类别
    prmtplist: {
      type: Array,
      default() {
        return [{ value: "RunType", label: "运行参数类型" }];
      },
    },
    type: {
      type: String,
      default() {
        return false;
      },
    },
  },

  watch: {
    // 弹框显示、关闭时的操作
    visible(value, oldVal) {
      if (value) {
        // 模态框显示
        this.resetForm("detailModel");

        if (this.type == "add") {
          this.detailModel.type = "add";
          this.detailModel.prmtp = this.myprmtp;
        } else {
          this.detailModel.type = "readOnly";
          this.getDetail(this.myprmtp, this.myprmcode);
        }
      }
    },
  },
  data() {
    return {
      loading: false,

      rules: {
        prmtp: [{ required: true, message: "请选择参数类别", trigger: "blur" }],
        prmcode: [
          { required: true, message: "请输入变量代码", trigger: "blur" },
          { min: 0, max: 12, message: "请输入1~12个字符", trigger: "blur" },
          {
            pattern: /^[A-Za-z0-9]+$/,
            message: "由字母或数字组成",
            trigger: "blur",
          },
        ],
        prmnm: [
          { required: true, message: "请输入变量名称", trigger: "blur" },
          { min: 0, max: 32, message: "请输入1~32个字符", trigger: "blur" },
        ],
        prmval: [
          { required: true, message: "请输入变量定义", trigger: "blur" },
          { min: 0, max: 255, message: "请输入1~255个字符", trigger: "blur" },
        ],
        prmfmt: [
          { required: true, message: "请选择参数类型", trigger: "change" },
        ],
      },
      detailModel: {
        prmtp: "",
        prmcode: "",
        prmfmt: "0", // 参数类型设置默认值为‘任意’
        prmnm: "",
        prmval: "",
        state: "0",
        type: "add",
      },
      dialog1Visible: false,
      secondaryModel: {
        prmFmtList: [
          { value: "0", label: "任意" },
          { value: "1", label: "字符串" },
          { value: "2", label: "整型" },
          { value: "3", label: "浮点" },
          { value: "4", label: "含中文字符串" },
          { value: "5", label: "不含中文字符串" },
        ],
      },
    };
  },
  methods: {
    // 参数类型改变事件
    prmfmtChange(val) {
      this.detailModel.prmfmt = val;
      this.detailModel.prmval = "";
      this.$refs.detailModel.clearValidate("prmval");
    },
    /* 重置form */
    resetForm(formName) {
      if (this.$refs[formName]) {
        this.$refs[formName].resetFields();
      }
    },
    //编辑按钮
    formEdit() {
      this.detailModel.type = "update";
    },
    /* 关闭弹窗事件 */
    close() {
      this.$emit("update:visible", false);
    },
    // 获取详细信息
    async getDetail(prmtp, prmcode) {
      this.loading = true;
      let data = new FormData();
      data.append("prmtp", prmtp);
      data.append("prmcode", prmcode);
      const res = await getDetailSysPrm(data);
      if (res.rspcode === "00000") {
        for (let p in this.detailModel) {
          if (res[p]) {
            this.detailModel[p] = res[p];
          }
        }
      }
      this.loading = false;
    },
    //提交按钮
    async submitForm(formName) {
      let res = {};
      this.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );

      if (valid) {
        let formData = new FormData();
        formData.append("prmtp", this.detailModel.prmtp);
        formData.append("prmcode", this.detailModel.prmcode);
        formData.append("prmfmt", this.detailModel.prmfmt);
        formData.append("prmnm", this.detailModel.prmnm);
        formData.append("prmval", this.detailModel.prmval);
        formData.append("state", this.detailModel.state);
        formData.append("type", this.detailModel.type);

        res = await getAddSysPrm(formData);
      } else {
        this.$message.error("验证错误！");
      }

      if (res.rspcode == "046001" || res.rspcode == "046002") {
        let msg = res.rspmsg;
        for (let i = 0; i < this.prmtplist.length; i++) {
          const valuePattern = this.prmtplist[i].value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`系统参数类别\\[${valuePattern}\\]参数代码\\[(.*?)\\]已存在`);

          // 使用replace的回调函数进行更精确的替换[1,6](@ref)
          const newMsg = res.rspmsg.replace(regex, (match, codeValue) => {
            return `系统参数类别[${this.prmtplist[i].label}]参数代码[${codeValue}]已存在\n`;
          });

          if (msg != newMsg) {
            msg = newMsg;
            break;
          }
        }
        this.$message.error(msg);

        this.loading = false;
        return;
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
    /* 选择通讯录 */
    getMyAddr() {
      this.dialog1Visible = true;
    },
    /* 接收来自通讯录弹框的号码列表 */
    updatePhoneList(e) {
      this.detailModel.prmval = e;
      // this.formModel.phone = this.formModel.phone + "," + e;
      // this.blurPhonestrlist();
    },
  },
};
</script>

<style scoped>
/* >>> .el-dialog__body {
  padding-top: 0;
}
>>> .el-select-dropdown__wrap {
  height: 3000px;
} */
/*!* 表单项间距去小 *!*/
/*>>>.demo-ruleForm .el-form-item {*/
/*  margin-bottom: 6px;*/
/*}*/
/*!* 标签去除间距 *!*/
/*>>>.demo-ruleForm .el-form-item label {*/
/*  margin-bottom: 0;*/
/*}*/
</style>
