<template>
  <div>
    <el-dialog :title="this.type === 'add' ? '新增关键词优先级' : '编辑关键词优先级'"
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
            <el-form-item label="短信账号:"
                          prop="custno">
              <el-select v-model="formModel.custno"
                         clearable
                         placeholder="请选择">
                <el-option v-for="item in customerListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发送优先级"
                          prop="chklvl">
              <el-input-number :min="1"
                               :max="8"
                               v-model="formModel.chklvl"
                               size="mini"></el-input-number>
              <span style="color: #dea726">1-8，数字越大优先级越高</span>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="匹配表达式"
                          prop="regexpr">
              <el-input type="textarea"
                        :autosize="{ minRows: 2, maxRows: 6 }"
                        v-model="formModel.regexpr"
                        :maxlength="80"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态"
                          prop="state">
              <el-radio-group v-model="formModel.state">
                <el-radio label="0">启用</el-radio>
                <el-radio label="1">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row style="text-align: right">
          <!-- 底下的按钮 -->
          <el-button @click="resets()"
                     v-if="this.type == 'add'"
                     :disabled="showModel.loading">
            重置
          </el-button>
          <el-button type="primary"
                     @click="submitForm('formModel')"
                     :disabled="showModel.loading">
            保存
          </el-button>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { saveInfo, getInfo, getCustList } from "@/api/TemplateContent/bcontmdl";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "bcontmdl-dialog",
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
        if (this.type != "add") {
          // 修改
          this.formModel.type = this.type;
          this.getInfo(this.id);
        } else {
          // 新增
          this.formModel.type = this.type;
        }
      }
    },
  },
  data () {
    // var this = this;
    return {
      formModel: {
        id: "0",
        chklvl: 6, // 添加发送优先级
        custno: "*",
        regexpr: "",
        explains: "",
        state: "0",
        tplctry: "1",
        remark: "",
        type: "add",
      },
      // 类别内容从ctgyOptions获取
      customerListOptions: [{ value: "*", label: "*-所有账号" }],
      rules: {
        chklvl: [
          // 添加发送优先级
          {
            validator: function (rule, value, callback) {
              if (!Number.isInteger(value)) {
                callback(new Error("请输入1-8的整数"));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        // 短信账号必填验证
        custno: [
          { required: true, message: "请输入短信账号", trigger: "change" },
        ],
        regexpr: [
          { required: true, message: "请输入正则表达式", trigger: "blur" },
          { min: 0, max: 255, message: "请输入1~255个字符", trigger: "blur" },
        ],
      },

      showModel: {
        loading: false, // 弹框是否加载中
      },
    };
  },

  async mounted () {
    this.getCustList();
  },

  methods: {
    // 获取短信账号列表
    async getCustList () {
      let list = [{ value: "*", label: "*-所有账号" }];
      const res = await getCustList();
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({
          value: data[i].custno,
          label: data[i].custno + "-" + data[i].custname,
        });
      }
      this.customerListOptions = list;
      return list;
    },
    // 获取单条信息
    async getInfo (id) {
      this.showModel.loading = true;

      const res = await getInfo(paramsToFormData({ uid: id, id: id }));
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        this.formModel.custno = res.custno;
        this.formModel.chklvl = res.chklvl;
        this.formModel.regexpr = res.regexpr;
        this.formModel.state = res.state;
        this.formModel.id = res.id;
      }
      //  else {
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
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }
      const res = await saveInfo(formData).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message.success("添加成功");
          this.close();
          this.$emit("get-data");
        }
      });
    },

    // 更新信息
    async updateInfo () {
      this.formModel.type = "update";
      const formData = new FormData();
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }

      const res = await saveInfo(formData);
      if (res.rspcode === "00000") {
        this.$message.success("更新成功");
        this.close();
        this.$emit("get-data");
      }
    },

    // 重置数据
    resets (formName) {
      this.formModel.custno = "*";
      this.formModel.chklvl = 6;
      this.formModel.regexpr = "";
      this.formModel.state = "0";
      this.$refs[formName].resetFields();
    },
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
      this.resets('formModel');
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
