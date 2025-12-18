<template>
  <el-dialog :title="formModel.type === 'add' ? '新增携号转网信息' : formModel.type === 'update' ? '编辑携号转网信息' : '浏览携号转网信息'"
             :visible="visible"
             @close="close"
             :close-on-click-modal="false"
             width="50%"
             top="15vh">
    <!-- 表单内容 -->
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             label-width="100px"
             class="showform"
             v-loading="showModel.loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="手机号码"
                        prop="phone">
            <el-input v-model="formModel.phone"
                      size="small"
                      v-on:blur="blurPhonestr"
                      :maxlength="11"
                      @input="usercellInput"
                      :disabled="formModel.type != 'add'"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="省份"
                        prop="province">
            <el-select v-model="formModel.province"
                       size="small"
                       :filterable="true"
                       :clearable="true"
                       placeholder="请选择"
                       :disabled="formModel.type == 'readOnly'">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.provinceOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="源运营商"
                        prop="fromtele">
            <el-radio-group v-model="formModel.fromtele"
                            disabled
                            @change="checkTele">
              <el-radio label="1"
                        value="1">移动</el-radio>
              <el-radio label="2"
                        value="2">联通</el-radio>
              <el-radio label="3"
                        value="3">电信</el-radio>
            </el-radio-group>
            <div class="col el-form-item__error"
                 style="padding: 0"
                 v-show="showModel.Check"></div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="目的运营商"
                        prop="totele">
            <el-radio-group v-model="formModel.totele"
                            @change="checkTele"
                            :disabled="formModel.type == 'readOnly'">
              <el-radio label="1"
                        value="1">移动</el-radio>
              <el-radio label="2"
                        value="2">联通</el-radio>
              <el-radio label="3"
                        value="3">电信</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态"
                        prop="state"
                        v-if="formModel.type != 'add'">
            <el-radio-group v-model="formModel.state"
                            :disabled="formModel.type == 'readOnly'">
              <el-radio label="0"
                        value="0">正常</el-radio>
              <el-radio label="1"
                        value="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注"
                        prop="remark">
            <el-input type="textarea"
                      :autosize="{ minRows: 2, maxRows: 4 }"
                      v-model="formModel.remark"
                      :maxlength="80"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('formModel')"
                 v-if="formModel.type == 'add'"
                 :disabled="showModel.loading">重置</el-button>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 v-if="formModel.type != 'readOnly'"
                 :disabled="showModel.loading">保存</el-button>
      <el-button type="primary"
                 @click="formModel.type = 'update'"
                 v-if="formModel.type == 'readOnly'"
                 :disabled="showModel.loading">编辑</el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

  <script>
import { getProvinceLst } from "@/api/basicSetting";
import { checkProvice, getDetail, phtrsSave } from "@/api/phtrs";
import {
  verify_Mobile_YD_RegularExpression,
  verify_Mobile_LT_RegularExpression,
  verify_Mobile_DX_RegularExpression,
  paramsToFormData,
} from "@/utils/tools";

export default {
  name: "phtrs-dialog",
  components: {},
  props: {
    // 弹框的id
    id: {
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
    // 弹框显示、关闭时的操作
    async visible (value, oldVal) {
      if (value) {
        // 模态框显示
        this.resetForm("formModel");
        await this.getProvince();
        // this.showModel.loading = true;
        // await this.$nextTick();
        // await this.getInfo(this.id);

        // this.showModel.loading = false;
        // if (this.id != 0) {
        if (this.id != "0") {
          // 详情
          this.formModel.type = 'readOnly';
          //   await this.$nextTick();
          await this.getInfo(this.id);
        } else {
          // 新增
          this.formModel.type = 'add';
        }
      }
    },
  },
  data () {
    return {
      formModel: {
        phone: "",
        province: "",
        fromtele: "",
        totele: "",
        remark: "",
        state: "0",
        type: "add",
        prenum: "",
      },
      rules: {
        phone: [
          {
            required: true,
            pattern: /^1[3456789]\d{9}$/,
            message: "请输入正确的手机号！",
            trigger: "blur",
          },
        ],
        fromtele: [{ required: true, message: "源运营商为空" }],
        totele: [{ required: true, message: "请选择目的运营商" }],
        remark: [
          { min: 0, max: 60, message: '请输入1~60个字符', trigger: 'blur' }
        ]
      },
      showModel: {
        provinceOptions: [],
        Check: false,
        loading: false, // 弹框是否加载中
      },
    };
  },

  mounted () {
  },

  methods: {
    // 获取省份列表
    async getProvince () {
      let data = new FormData();
      const province = await getProvinceLst(data);
      for (let i = 0; i < province.data.length; i++) {
        this.showModel.provinceOptions.push({
          value: province.data[i].code,
          label: province.data[i].name,
        });
      }
    },

    // 验证号码源运营商及归属地 add by hxl 20190515
    async blurPhonestr () {
      this.resets();
      var mobile = this.formModel.phone;
      await this.fromTeleMatch(mobile);
      await this.provinceMatch(mobile);
    },

    // 源运营商判断 add by hxl 20190515
    async fromTeleMatch (mobile) {
      var ydMobile = mobile.match(verify_Mobile_YD_RegularExpression);
      var ltMobile = mobile.match(verify_Mobile_LT_RegularExpression);
      var dxMobile = mobile.match(verify_Mobile_DX_RegularExpression);
      if (ydMobile) {
        this.formModel.fromtele = "1";
      } else if (ltMobile) {
        this.formModel.fromtele = "2";
      } else if (dxMobile) {
        this.formModel.fromtele = "3";
      } else {
        this.resets();
      }
    },

    // 匹配号码归属地 add by hxl 20190515
    async provinceMatch (mobile) {
      let params = {};
      params.prenum = mobile.substring(0, 7);
      if (this.formModel.fromtele) {
        // let data = new FormData();
        await checkProvice(paramsToFormData(params)).then(async (res) => {
          if (res.rspcode === "00000") {
            /*  匹配号码的归属省份 */
            this.formModel.province = res.province;
          } else {
            /* 弹出框提示错误 */
            //this.$message.error(res.rspmsg);
            this.formModel.province = "";
            return;
          }
        });
      }
    },

    // 判断运营商是否相同
    checkTele () {
      if (this.formModel.fromtele && this.formModel.totele) {
        if (this.formModel.fromtele === this.formModel.totele) {
          this.showModel.Check = true;
          this.$message.error("源运营商不能与目的运营商一致!");
        } else {
          this.showModel.Check = false;
        }
      }
    },

    // 号码变更，重置数据
    resets () {
      this.formModel.fromtele = "";
      this.formModel.totele = "";
      this.formModel.province = "";
      this.showModel.Check = false;
      this.formModel.remark = "";
    },

    // 获取单条信息
    async getInfo (id) {
      this.showModel.loading = true;
      const formData = new FormData();
      formData.append("phone", this.id);
      const res = await getDetail(formData)
        .then(async (res) => {
          if (res.rspcode === "00000") {
            // 给Vue的Data赋值
            for (let p in this.formModel) {
              if (res[p]) {
                this.formModel[p] = res[p];
              }
            }
            this.formModel.phone = res.phone;
            if (
              this.formModel.fromtele === "0" ||
              this.formModel.province == ""
            ) {
              // 确认是否自动获取系统填补信息  add by hxl 20190515
              this.$confirm(
                "源运营商与省份信息不全，是否需要系统自动补全？",
                "提示",
                {
                  confirmButtonText: "确定",
                  cancelButtonText: "取消",
                  type: "warning",
                }
              ).then(function () {
                this.fromTeleMatch(res.phone);
                this.provinceMatch(res.phone);
              });
            }
          }
          this.showModel.loading = false;
        })
        .catch((err) => {
          this.showModel.loading = false;
        });
    },

    // 手机号码输入限制
    usercellInput () {
      this.formModel.phone = this.formModel.phone.replace(/[^\d]/g, "");
    },

    // 提交表单
    async submitForm (formName) {
      let that = this;
      this.showModel.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (valid) {
        if (
          this.formModel.totele == this.formModel.fromtele ||
          this.formModel.totele == ""
        ) {
          this.$message.error("验证错误，请检查运营商");
          this.showModel.loading = false;
          return;
        }
        // this.provinceMatch(this.formModel.phone)
        if (this.type == "add") {
          await this.addInfo();
        } else {
          await this.updateInfo();
        }
      } else {
        this.$message.error("验证错误！");
      }
      this.showModel.loading = false;
    },

    // 新增信息
    async addInfo () {
      this.formModel.type = "add";

      const formData = new FormData();
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }
      const res = await phtrsSave(formData).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message.success("保存成功");
          this.close();
          this.$emit("get-data");
        } else return;
      });
    },

    // 更新信息
    async updateInfo () {
      var that = this;
      that.formModel.type = "update";
      const formData = new FormData();
      for (const i in that.formModel) {
        formData.append(i, that.formModel[i]);
      }
      const res = await phtrsSave(formData);
      if (res.rspcode === "00000") {
        this.$message.success("保存成功");
        this.close();
        this.$emit("get-data");
      }
    },

    // 重置form
    resetForm (formName) {
      if (this.$refs[formName]) {
        this.showModel.entpList = [];
        this.$refs[formName].resetFields();
      }
    },
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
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
