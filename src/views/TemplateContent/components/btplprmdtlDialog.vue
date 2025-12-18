<template>
  <div>
    <el-dialog :title="type === 'add' ? '新增模板变量' : '编辑模板变量'"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
               width="60%"
               top="10vh">
      <el-form label-width="100px"
               :rules="rules"
               :model="formModel"
               v-loading="loading"
               ref="formModel">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="变量代码"
                          prop="prmcode">
              <el-input v-model="formModel.prmcode"
                        size="small"
                        :disabled="type == 'update'"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="变量名称"
                          prop="prmnm">
              <el-input v-model="formModel.prmnm"
                        size="small"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="变量定义"
                          prop="prmval">
              <el-input v-model="formModel.prmval"
                        size="small"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="示例数据"
                          prop="prmdtl">
              <el-input v-model="formModel.prmdtl"
                        size="small"
                        style="width: 90%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态">
              <el-radio v-model="formModel.state"
                        label="0">启用</el-radio>
              <el-radio v-model="formModel.state"
                        label="1">停用</el-radio>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input type="textarea"
                        size="small"
                        v-model="formModel.remark"
                        style="width: 100%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row :gutter="20">
          <div style="float: right;">
            <el-button type="primary"
                       @click="saveInfo('formModel')">保存</el-button>
            <el-button v-if="this.type == 'add'"
                       @click="resetInfo('formModel')">重置</el-button>
          </div>
        </el-row> -->
      </el-form>
      <template #footer>
        <el-button @click="resetInfo('formModel')"
                   v-if="type === 'add'">重置</el-button>
        <el-button type="primary"
                   @click="saveInfo('formModel')">保存</el-button>
        <el-button @click="close">
          关闭
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import { getBtplprmDtl, addInfo, updateInfo } from "@/api/TemplateContent/btplprm";

export default {
  name: "btplprmdtl-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    type: {
      type: String,
      default () {
        return "0";
      },
    },
    prmid: {
      type: String,
      default () {
        return "0";
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        if (this.type == "update") {
          this.formModel = {
            ...this.formModel,
            prmcode: "",
            prmnm: "",
            prmval: "",
            prmdtl: "",
            state: "0",
            remark: "",
            prmid: '0',
          },
            await this.getBtplprmDtl();
        }
      }
    },
  },
  computed: {},
  data () {
    return {
      formModel: {
        prmcode: "",
        prmnm: "",
        prmval: "",
        prmdtl: "",
        state: "0",
        remark: "",
        prmid: '0',
      },
      rules: {
        prmcode: [
          { required: true, message: "请输入变量代码", trigger: "blur" },
          { min: 0, max: 12, message: "请输入1~12个字符" },
        ],
        prmnm: [
          { required: true, message: "请输入变量名称", trigger: "blur" },
          { min: 0, max: 32, message: "请输入1~32个字符" },
        ],
        prmval: [
          { required: true, message: "请输入变量定义", trigger: "blur" },
          { min: 0, max: 84, message: "请输入1~84个字符" },
        ],
        prmdtl: [
          { required: true, message: "请输入示例数据", trigger: "blur" },
          { min: 0, max: 84, message: "请输入1~84个字符" },
        ],
      },
      loading: false
    };
  },
  mounted () { },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
      this.resetInfo("formModel");
    },
    //保存
    async saveInfo (formName) {
      var that = this;
      this.$refs[formName].validate(function (valid) {
        if (valid) {
          let $myval = that.formModel.prmval.replace(
            /\\x{4e00}-\\x{9fa5}/g,
            "\\u4e00-\\u9fa5u"
          ); // utf8中文匹配的情况 edit by sys 20201023
          /* 验证示例数据 */
          let regStr = "/^" + $myval + "$/";
          try {
            new RegExp(regStr);
          } catch (e) {
            that.$message.error("参数值为无效的正则表达式，请检查！");
            return;
          }
          let reg = eval(regStr);
          if (reg.test(that.formModel.prmdtl) == false) {
            that.$message.error("示例数据与参数值不匹配，请检查！");
            return;
          }
          if (that.type == "add") {
            that.addInfo();
          } else {
            that.updateInfo();
          }
        } else {
          /* 测试 */
          that.$message.error("验证错误");
          return false;
        }
      });
    },
    //重置
    resetInfo (formName) {
      this.$refs[formName].resetFields();
      this.formModel.state = "0";
      this.formModel.remark = "";
    },
    //获取单条信息
    async getBtplprmDtl () {
      this.loading = true
      let params = {};
      params.prmid = this.prmid;
      const res = await getBtplprmDtl(paramsToFormData(params));
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        this.formModel.prmcode = res.prmcode;
        this.formModel.prmnm = res.prmnm;
        this.formModel.prmval = res.prmval;
        this.formModel.prmdtl = res.prmdtl;
        this.formModel.state = res.state;
        this.formModel.remark = res.remark;
      }
      // else {
      //   /* 弹出框提示错误 */
      //   this.$message.error(res.rspmsg);
      // }
      this.loading = false
    },
    //新增
    async addInfo () {
      let params = {};
      for (let i in this.formModel) {
        if (this.formModel[i]) {
          params[i] = this.formModel[i];
        }
      }
      params.type = this.type;
      const res = await addInfo(paramsToFormData(params));
      if (res.rspcode === "00000") {
        /* 提示成功 ，跳转页面*/
        this.$message.success("保存成功");
        this.$emit("get-data");
        this.close();
      }
    },
    //修改
    async updateInfo () {
      let params = {};
      for (let i in this.formModel) {
        if (this.formModel[i]) {
          params[i] = this.formModel[i];
        }
      }
      params.prmid = this.prmid;
      params.type = this.type;
      const res = await updateInfo(paramsToFormData(params));
      if (res.rspcode === "00000") {
        /* 提示成功 ，跳转页面*/
        this.$message.success("保存成功");
        this.$emit("get-data");
        this.close();
      }
    },
  },
};
</script>

<style scoped>
</style>