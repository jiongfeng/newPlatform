<template>
  <el-dialog :title="formModel.type === 'add' ? '新增通讯录' : formModel.type === 'update' ? '编辑通讯录' : '浏览通讯录'"
             :visible="visible"
             @close="close"
             :close-on-click-modal="false"
             width="60%"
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
          <el-form-item label="归属机构"
                        prop="entpno"
                        v-if="formModel.type != 'add'">
            <el-select v-model="formModel.entpno"
                       filterable
                       :disabled="formModel.type != 'add'"
                       style="width: 100%">
              <el-option v-for="item in showModel.entpList"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         style="width: 320px">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="简称"
                        prop="addrname">
            <el-input v-model="formModel.addrname"
                      :disabled="formModel.type != 'add'"></el-input>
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
        <el-col :span="12">
          <el-form-item label="最后更新时间"
                        prop="lasttime"
                        v-if="formModel.type != 'add'">
            <el-input v-model="formModel.lasttime"
                      :disabled="formModel.type != 'add'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="20">
          <el-form-item label="共享"
                        prop="fshare"
                        class="col-sm-6 col-md-6 col-xs-12">
            <el-radio-group v-model="formModel.fshare"
                            :disabled="formModel.type == 'readOnly'">
              <el-radio label="0">用户私有，不共享</el-radio>
              <!-- <el-radio label="1">企业内部共享</el-radio> -->
              <el-radio label="2">所有用户共享</el-radio>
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
//   import { checkProvice, getDetail, phtrsSave } from "@/api/phtrs";
import { saveGrp, saveAddGrp, getGrpInfo } from "@/api/PhoneList/addlstinfo";
import { paramsToFormData } from "@/utils/tools";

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
    entpnames: {
      type: String,
      default () {
        return "";
      },
    }
  },
  watch: {
    // 弹框显示、关闭时的操作
    async visible (value, oldVal) {
      if (value) {
        // 模态框显示
        this.resetForm("formModel");
        if (this.id != "0") {
          // 详情
          this.formModel.type = 'readOnly'
          await this.getInfo(this.id);
        } else {
          // 新增
          this.formModel.type = 'add'
        }
      }
    },
  },
  data () {
    return {
      formModel: {
        id: "0",
        entpno: "",
        addrname: "",
        status: "0",
        fshare: "0",
        type: "add",
        remark: "",
        lasttime: "",
      },
      rules: {
        addrname: [
          { required: true, message: "请输入简称", trigger: "blur" },
          { min: 0, max: 32, message: "请输入1~32个字符", trigger: "blur" },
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

  mounted () { },

  methods: {
    // 获取单条信息
    async getInfo (id) {
      this.showModel.loading = true;
      const formData = new FormData();
      formData.append("id", this.id);
      const res = await getGrpInfo(formData)
        .then(async (res) => {
          if (res.rspcode === "00000") {
            // 给Vue的Data赋值
            for (let p in this.formModel) {
              if (res[p]) {
                this.formModel[p] = res[p];
              }
            }
            this.formModel.entpno = this.entpnames
          }
          this.showModel.loading = false;
        })
        .catch((err) => {
          this.$message.error(res.rspcode + "-" + res.rspmsg);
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
      const res = await saveAddGrp(formData).then(async (res) => {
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
      const res = await saveGrp(formData);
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
