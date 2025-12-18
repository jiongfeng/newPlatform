<template>
  <div>
    <el-dialog :title="formModel.type === 'add' ? '新增签名黑名单' :formModel.type === 'update'? '编辑签名黑名单':'浏览签名黑名单'"
               :visible="visible"
               @close="close"
               width="50%"
               top="10vh">
      <!-- 表单内容 -->
      <el-form :model="formModel"
               :rules="rules"
               ref="formModel"
               label-width="100px"
               class="showform"
               v-loading="showModel.loading">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="签名内容"
                          prop="signstr">
              <el-input v-model="formModel.signstr"
                        size="mini"
                        :disabled="this.type != 'add'"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="禁止原因"
                          prop="reason">
              <el-input v-model="formModel.reason"
                        size="mini"
                        :disabled="formModel.type == 'readOnly'"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="状态"
                          prop="state">
              <el-radio-group v-model="formModel.state"
                              :disabled="formModel.type == 'readOnly'">
                <el-radio label="0"
                          value="0">启用</el-radio>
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
                        :disabled="formModel.type == 'readOnly'"
                        :autosize="{ minRows: 2, maxRows: 4 }"
                        v-model="formModel.remark"
                        :maxlength="80"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="text-align: right">
          <!-- 底下的按钮 -->
          <el-button @click="resetForm('formModel')"
                     v-if="this.type == 'add'"
                     :disabled="showModel.loading">
            重置
          </el-button>
          <el-button type="primary"
                     @click="submitForm('formModel')"
                     v-if="formModel.type != 'readOnly'"
                     :disabled="showModel.loading">
            保存
          </el-button>
          <el-button type="primary"
                     @click="formModel.type = 'update'"
                     v-if="formModel.type == 'readOnly'"
                     :disabled="showModel.loading">编辑</el-button>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>
    
    <script>
import {
  signblacklistAddinfo,
  signblacklistGetinfo,
  signblacklistUpdateinfo,
} from "@/api/PhoneList/signblacklist.js";

export default {
  name: "signblacklistAddOrUpdate-dialog",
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
        if (this.type !== "add") {
          // 修改
          this.formModel.type = 'readOnly';
          await this.getinfo(this.id);
        } else {
          // 新增
          this.formModel.type = this.type;
        }
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        custno: "*",
        signstr: "",
        reason: "",
        bgtime: new Date(),
        edtime: new Date(),
        state: "0",
        remark: "",
        lasttime: "",
        type: "add",
      },
      rules: {
        signstr: [
          { required: true, message: "请输入签名内容", trigger: "blur" },
          { min: 0, max: 20, message: "请输入1~20个字符" },
        ],
        reason: [
          {
            required: true,
            max: 32,
            message: "请输入禁止原因",
            trigger: "blur",
          },
          { min: 0, max: 32, message: "请输入1~32个字符" },
        ],
      },
      showModel: {
        loading: false, // 弹框是否加载中
      },
      customerOptions: [],
    };
  },

  async mounted () { },

  methods: {
    // 获取签名黑名单单条详情
    async getinfo (id) {
      this.showModel.loading = true;
      const formData = new FormData();
      formData.append("signstr", this.id);
      const res = await signblacklistGetinfo(formData)
        .then(async (res) => {
          if (res.rspcode == "00000") {
            /* 给Vue的Data赋值 */
            for (let p in this.formModel) {
              if (res[p]) {
                this.formModel[p] = res[p];
              }
            }
          }
          this.showModel.loading = false;
        })
        .catch((err) => {
          this.showModel.loading = false;
        });
    },

    // 提交表单
    async submitForm (formName) {
      let that = this;
      this.showModel.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (valid) {
        if (this.type === "add") {
          await this.addInfo();
        } else {
          await this.updatePhlstInfo();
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
      const res = await signblacklistAddinfo(formData).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message.success("添加成功");
          this.close();
          this.$emit("get-data");
        }
      });
    },

    // 更新信息
    async updatePhlstInfo () {
      var that = this;
      that.formModel.type = "update";
      const formData = new FormData();
      for (const i in that.formModel) {
        formData.append(i, that.formModel[i]);
      }
      const res = await signblacklistUpdateinfo(formData);
      if (res.rspcode === "00000") {
        this.$message.success("更新成功");
        this.close();
        this.$emit("get-data");
      }
    },

    // 重置表单
    resetForm (formName) {
      if (this.$refs[formName]) {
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
    