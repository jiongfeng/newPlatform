<template>
  <div>
    <el-dialog :title="formModel.type === 'add' ? '新增IP地址黑名单' : formModel.type === 'update' ? '编辑IP地址黑名单' : '浏览IP地址黑名单'"
               :visible="visible"
               @close="close"
               width="60%"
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
            <el-form-item label="IP地址:"
                          prop="ipaddr">
              <el-input :disabled="formModel.type !== 'add'"
                        v-model="formModel.ipaddr"
                        style="width: 80%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="禁止原因:"
                          prop="reason">
              <el-input v-model="formModel.reason"
                        style="width: 80%"
                        :disabled="formModel.type == 'readOnly'"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="有效日期">
              <el-date-picker v-model="datetimerange"
                              :clearable="false"
                              :editable="false"
                              type="daterange"
                              placeholder="选择时间范围"
                              :disabled="formModel.type == 'readOnly'">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="禁止类型"
                          prop="blocktp">
              <el-radio-group v-model="formModel.blocktp"
                              :disabled="formModel.type == 'readOnly'">
                <el-radio label="0"
                          value="0">类型1</el-radio>
                <el-radio label="1"
                          value="1">类型2</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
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
                        :autosize="{ minRows: 2, maxRows: 4 }"
                        v-model="formModel.remark"
                        :maxlength="80"
                        :disabled="formModel.type == 'readOnly'"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="resets('formModel')"
                   v-if="formModel.type == 'add'"
                   :disabled="showModel.loading">重置
        </el-button>
        <el-button type="primary"
                   @click="submitForm('formModel')"
                   v-if="formModel.type != 'readOnly'"
                   :disabled="showModel.loading">保存
        </el-button>
        <el-button type="primary"
                   @click="formModel.type = 'update'"
                   v-if="formModel.type == 'readOnly'"
                   :disabled="showModel.loading">编辑
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { addInfo, updateInfo, getInfo } from "@/api/PhoneList/ipblacklist";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "ipblacklist-dialog",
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
        this.$nextTick(() => {
          this.resets('formModel');
        })

        if (this.id != "0") {
          // 修改
          this.formModel.type = 'readOnly';
          await this.getInfo(this.id);
        } else {
          // 新增
          // await this.getAddTime();
          this.formModel.type = 'add';
        }
      }
    },
  },
  data () {
    // var this = this;
    return {
      formModel: {
        ipaddr: "",
        reason: "",
        blocktp: "0",
        bgtime: "",
        edtime: "",
        state: "0",
        remark: "",
        lasttime: "",
        type: "add",
      },
      rules: {
        ipaddr: [
          { required: true, message: "请输入签名内容", trigger: "blur" },
          { min: 0, max: 16, message: "请输入1~16个字符" },
        ],
        reason: [
          { required: true, message: "请输入禁止原因", trigger: "blur" },
          { min: 0, max: 32, message: "请输入1~32个字符" },
        ],
      },
      datetimerange: [+new Date(), new Date().setFullYear(new Date().getFullYear() + 30)],

      showModel: {
        loading: false, // 弹框是否加载中
      },
    };
  },

  methods: {
    // async getAddTime() {
    //   /* 初始化时间 */
    //   var dateNow = new Date();
    //   var date = {
    //     year: dateNow.getFullYear(),
    //     month: dateNow.getMonth() + 1,
    //     day: dateNow.getDate(),
    //   };
    //   this.formModel.bgtime =
    //     date.year +
    //     "-" +
    //     (date.month >= 10 ? date.month : "0" + date.month) +
    //     "-" +
    //     (date.day >= 10 ? date.day : "0" + date.day); // 开始时间
    //   dateNow.setFullYear(dateNow.getFullYear() + 30);
    //   date = {
    //     year: dateNow.getFullYear(),
    //     month: dateNow.getMonth() + 1,
    //     day: dateNow.getDate(),
    //   };
    //   this.formModel.edtime =
    //     date.year +
    //     "-" +
    //     (date.month >= 10 ? date.month : "0" + date.month) +
    //     "-" +
    //     (date.day >= 10 ? date.day : "0" + date.day); // 结束时间
    //   this.datetimerange = [];
    //   this.datetimerange.push(this.formModel.bgtime);
    //   this.datetimerange.push(this.formModel.edtime);
    // },
    // 获取单条信息
    async getInfo (uid) {
      this.showModel.loading = true;

      const res = await getInfo(paramsToFormData({ ipaddr: uid }));
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        this.formModel.ipaddr = res.ipaddr;
        this.formModel.reason = res.reason;
        this.formModel.blocktp = res.blocktp;
        this.formModel.state = res.state;
        this.formModel.remark = res.remark;
        this.formModel.lasttime = res.lasttime;

        this.datetimerange = [
          new Date(res.bgtime.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1/$2/$3")),
          new Date(res.edtime.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1/$2/$3")),
        ];
      }
      // else {
      //   this.$message.error(res.rspmsg);
      // }
      this.showModel.loading = false;
    },

    // 提交表单
    async submitForm (formName) {
      this.showModel.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (valid) {
        if (this.type === "add") {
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

      formData.append("ipaddr", this.formModel.ipaddr);
      formData.append("reason", this.formModel.reason);
      formData.append("blocktp", this.formModel.blocktp);
      formData.append("bgtime", new Date(this.datetimerange[0]).format("Y-m-d"));
      formData.append("edtime", new Date(this.datetimerange[1]).format("Y-m-d"));
      formData.append("state", this.formModel.state);
      formData.append("remark", this.formModel.remark);
      formData.append("type", this.formModel.type);
      const res = await addInfo(formData).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message.success("保存成功");
          this.close();
          this.$emit("get-data");
        }
      });
    },

    // 更新信息
    async updateInfo () {
      // var this = this;
      this.formModel.type = "update";
      const formData = new FormData();
      //   for (const i in this.formModel) {
      //     formData.append(i, this.formModel[i]);
      //   }
      formData.append("ipaddr", this.formModel.ipaddr);
      formData.append("reason", this.formModel.reason);
      formData.append("blocktp", this.formModel.blocktp);
      formData.append("bgtime", "20" + this.datetimerange[0].format("y-m-d"));
      formData.append("edtime", "20" + this.datetimerange[1].format("y-m-d"));
      formData.append("state", this.formModel.state);
      formData.append("remark", this.formModel.remark);
      formData.append("type", this.formModel.type);
      const res = await updateInfo(formData);
      if (res.rspcode === "00000") {
        this.$message.success("保存成功");
        this.close();
        this.$emit("get-data");
      }
    },

    // 重置数据
    resets (formName) {
      this.formModel.ipaddr = "";
      this.formModel.reason = "";
      this.formModel.state = "0";
      this.formModel.blocktp = "0";
      this.formModel.remark = "";
      this.$refs[formName].resetFields();
      // this.getAddTime();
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
