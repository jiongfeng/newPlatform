<template>
  <el-dialog :title="formModel.type === 'add' ? '新增信息' : formModel.type === 'update' ? '编辑信息' : '浏览信息'"
             :visible="visible"
             @close="close"
             :append-to-body="true"
             width="60%"
             :close-on-click-modal="false"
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
          <el-form-item label="中文姓名"
                        prop="usrnm">
            <el-input v-model="formModel.usrnm"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号码"
                        prop="phone">
            <el-input v-model="formModel.phone"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态"
                        prop="status"
                        class="col-sm-6 col-md-6 col-xs-12">
            <el-radio-group v-model="formModel.status"
                            :disabled="formModel.type == 'readOnly'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="18">
          <el-form-item label="运营商"
                        prop="teletp"
                        class="col-sm-6 col-md-6 col-xs-12"
                        v-if="formModel.type != 'add'">
            <el-radio-group v-model="formModel.teletp"
                            :disabled="formModel.type != 'add'">
              <el-radio label="0">全网</el-radio>
              <el-radio label="1">移动</el-radio>
              <el-radio label="2">联通</el-radio>
              <el-radio label="3">电信</el-radio>
              <el-radio label="4">虚拟运营商</el-radio>
              <el-radio label="5">物联网</el-radio>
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
import { saveGrp, saveAddGrp, getGrpInfo } from "@/api/PhoneList/addlstinfo";
import { getAddrInfo, saveAddr, saving } from "@/api/PhoneList/addresslist";

export default {
  name: "addlstinfo-dialog",
  components: {},
  props: {
    // 弹框的id
    id: {
      type: String,
      default () {
        return "0";
      },
    },
    grpid: {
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

        if (this.id != "0") {
          // 详情
          this.formModel.type = 'readOnly';
          await this.getInfo(this.id);
        } else {
          // 新增
          this.formModel.type = 'add';
          this.formModel.grpid = this.grpid;
        }
      }
    },
  },
  data () {
    return {
      formModel: {
        id: "0",
        grpid: "",
        usrnm: "",
        phone: "",
        status: "0",
        type: "add",
        remark: "",
        teletp: "",
      },
      rules: {
        phone: [
          { required: true, message: '请输入手机号码', trigger: 'blur' },
          {
            pattern: /^1[3456789]\d{9}$/,
            message: "请输入正确的手机号！",
            trigger: "blur",
          }, // 添加手机号码正则 add by sys 20200818
        ],
        usrnm: [
          { required: true, message: "请输入中文姓名", trigger: "blur" },
          { min: 0, max: 10, message: "请输入1~10个字符", trigger: "blur" },
        ],
        remark: [
          { min: 0, max: 60, message: "请输入1~60个字符", trigger: "blur" },
        ]
      },
      showModel: {
        entpList: [],
        loading: false, // 弹框是否加载中
      },
    };
  },

  mounted () {
  },

  methods: {
    // 获取单条信息
    async getInfo (id) {
      this.showModel.loading = true;
      const formData = new FormData();
      formData.append("id", this.id);
      const res = await getAddrInfo(formData)
        .then(async (res) => {
          if (res.rspcode === "00000") {
            // 给Vue的Data赋值
            for (let p in this.formModel) {
              if (res[p]) {
                this.formModel[p] = res[p];
              }
            }
          }
          this.showModel.loading = false;
        })
        .catch((err) => {
          toastr.error(res.rspcode + "-" + res.rspmsg);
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
      const res = await saveAddr(formData).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message.success("保存成功");
          this.close();
          this.$emit("get-data");
        }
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
      const res = await saving(formData);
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
