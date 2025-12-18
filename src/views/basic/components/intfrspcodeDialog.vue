<template>
  <div>
    <el-dialog :title="this.type === 'add' ? '新增平台错误码' : '编辑平台错误码'"
               :visible="visible"
               @close="close"
               width="50%"
               :close-on-click-modal="false"
               top="10vh">
      <el-form :model="formModel"
               :rules="rules"
               ref="formModel"
               label-width="100px"
               label-height="60px"
               v-loading="loading"
               class="showform">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="错误码"
                          prop="errorcode">
              <el-input v-model="formModel.errorcode"
                        size="small"
                        placeholder="请输入英文或数字"
                        :disabled="this.type != 'add'"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="错误信息"
                          prop="errormsg">
              <el-input v-model="formModel.errormsg"
                        size="small"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="错误码类别"
                          prop="intfin">
              <el-input v-model="formModel.intfin"
                        size="small"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类型"
                          prop="type">
              <el-radio-group v-model="formModel.type">
                <el-radio label="0">公开</el-radio>
                <el-radio label="1">内部</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <div style="text-align: right">
          <el-form-item>
            <el-button @click="resets()"
                       v-show="this.type === 'add'">重置</el-button>
            <el-button type="primary"
                       @click="submitForm('formModel')">保存</el-button>
            <el-button @click="close">
              关闭
            </el-button>
          </el-form-item>
        </div>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import {
  getAddIntfRspCode,
  getDetIntfRspCode,
  getupdIntfRspCode,
} from "@/api/intfrspcode";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "intfrspcode-dialog",
  props: {
    // 弹框的id
    id: {
      type: String,
      default () {
        return "0";
      },
    },
    intfin: {
      type: String,
      default () {
        return "0";
      },
    },
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    // 弹框模式
    type: {
      type: String,
      default () {
        return "";
      },
    },
  },
  watch: {
    async visible (value, oldValue) {
      if (value) {
        // 模态框显示
        this.formModel = {
          ...this.formModel,
          errorcode: "",
          errormsg: "",
          intfin: "",
          type: "0",
          remark: "",
          lasttime: "",
          oldintfin: "",
          // oldintfin: that.GetQueryString(), //将原先错误码类别传入
          optype: "",
        }
        if (this.type !== "add") {
          // 详情
          this.formModel.optype = this.type;
          await this.getDetail();
        } else {
          // 新增

          this.formModel.optype = this.type;
        }
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        errorcode: "",
        errormsg: "",
        intfin: "",
        type: "0",
        remark: "",
        lasttime: "",
        oldintfin: "",
        // oldintfin: that.GetQueryString(), //将原先错误码类别传入
        optype: "",
      },
      rules: {
        errorcode: [
          { required: true, message: "请输入错误码", trigger: "blur" },
          { min: 0, max: 10, message: "请输入1~10个字符", trigger: "blur" },
          // 增加格式验证 add by czd 2020/5/15
          {
            pattern: /^([a-zA-Z0-9]+)$/,
            message: "请输入英文或数字",
            trigger: "blur",
          },
        ],
        errormsg: [
          { required: true, message: "请输入错误信息", trigger: "blur" },
          { min: 0, max: 255, message: "请输入1~255个字符", trigger: "blur" },
        ],
        intfin: [
          { required: true, message: "请输入错误码类别", trigger: "blur" },
          { min: 0, max: 16, message: "请输入1~16个字符", trigger: "blur" },
        ],
        type: [{ required: true, trigger: "blur" }],
      },
      loading: false,
    };
  },
  async mounted () { },
  methods: {
    //新增（编辑）接口状态码表单验证/保存
    async submitForm (formName) {
      let that = this;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (valid) {
        if (this.type === "add") {
          await this.save();
        } else if (this.type === "update") {
          await this.updSave();
        }
      } else {
        this.$message.error("验证错误");
        // return false;
      }
    },
    // 新增信息 增加到后端
    async save () {
      this.formModel.optype = "add";
      const formData = new FormData();
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }
      const res = await getAddIntfRspCode(formData).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message({ message: "保存成功", type: "success" });
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
      });
    },
    // 编辑更新保存
    async updSave () {
      let data = paramsToFormData(this.formModel);
      const res = await getupdIntfRspCode(data);
      if (res.rspcode === "00000") {
        this.$message({ message: "保存成功", type: "success" });
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    //获取详情
    async getDetail () {
      let that = this;
      this.loading = true
      that.formModel.errorcode = this.id;
      that.formModel.intfin = this.intfin;
      const formData = new FormData();
      formData.append("errorcode", this.formModel.errorcode);
      formData.append("intfin", this.formModel.intfin);
      const res = await getDetIntfRspCode(formData).then(async (res) => {
        if (res.rspcode == "00000") {
          /* 给Vue的Data赋值 */
          for (let p in this.formModel) {
            if (res[p]) {
              this.formModel[p] = res[p];
            }
          }
          // this.formModel.optype = "update";
          this.formModel.oldintfin = res.intfin;
          this.loading = false
        }
      });
      this.loading = false
    },
    // 重置表单
    resets () {
      this.formModel.errorcode = "";
      this.formModel.errormsg = "";
      this.formModel.intfin = "";
      this.formModel.type = "0";
      this.formModel.remark = "";
      this.formModel.lasttime = "";
      this.formModel.oldintfin = "";
      this.formModel.optype = "";
    },

    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },

    GetQueryString () {
      var name = this.formModel.intfin;
      var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
      var r = window.location.search.substr(1).match(reg);
      if (r != null) return decodeURIComponent(r[2]);
      return "";
    },
  },
};
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
}

/* showform展示用的 */
/* 标签去除间距 */
>>> .showform .el-form-item .error-tip {
  position: absolute;
  right: 6px;
  top: 0;
  transition: 0.2s;
}

>>> .showform
  .el-form-item.is-error
  .el-form-item__content
  .el-select
  + .error-tip.sele {
  right: 29px;
}

>>> .showform .el-form-item.is-error .error-tip {
  color: #f74439;
}

>>> .showform
  .el-form-item.is-error
  .el-form-item__content
  .el-select
  + .error-tip {
  right: 26px;
}

@media screen and (min-width: 1201px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}

@media screen and (max-width: 1600px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}

@media screen and (max-width: 1300px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}
</style>
