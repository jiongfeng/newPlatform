<template>
  <div>
    <el-dialog :title="this.type === 'add' ? '新增状态报告' : '编辑状态报告'"
               :visible="visible"
               @close="close"
               width="60%"
               :close-on-click-modal="false"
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
            <el-form-item label="状态报告值:"
                          prop="stat">
              <el-input v-model="formModel.stat"
                        :disabled="this.type === 'update'"
                        style="width: 80%"></el-input>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12">
            <el-form-item label="运营商:" prop="teletp" required>
              <el-select
                v-model="formModel.teletp"
                clearable
                placeholder="请选择"
              >
                <el-option
                  v-for="item in teletpOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item label="类别"
                          prop="ctgy"
                          required>
              <el-select v-model="formModel.ctgy"
                         clearable
                         placeholder="请选择">
                <el-option v-for="item in ctgyOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否可以优化"
                          prop="canopti">
              <el-radio-group v-model="formModel.canopti">
                <el-radio label="0">可以优化</el-radio>
                <el-radio label="1">不可优化</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类别"
                          prop="ctgy"
                          required>
              <el-select v-model="formModel.ctgy"
                         clearable
                         placeholder="请选择">
                <el-option v-for="item in ctgyOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row> -->

        <!-- <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否携号转网"
                          prop="ftrsarea">
              <el-radio-group v-model="formModel.ftrsarea">
                <el-radio label="0">否</el-radio>
                <el-radio label="1">是</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row> -->

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="中文说明"
                          prop="zhdesc">
              <el-input type="textarea"
                        :autosize="{ minRows: 2, maxRows: 6 }"
                        v-model="formModel.zhdesc"
                        :maxlength="80"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="解决方案"
                          prop="nxtflw">
              <el-input type="textarea"
                        :autosize="{ minRows: 2, maxRows: 6 }"
                        v-model="formModel.nxtflw"
                        :maxlength="80"></el-input>
            </el-form-item>
          </el-col>
        </el-row> -->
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
          <el-button @click="close">
            关闭
          </el-button>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>
        
        <script>
import { getSaveStat, getInfo } from "@/api/basicSetting";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "stat-dialog",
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
        this.formModel = {
          ...this.formModel,
          id: "0",
          canopti: "0",
          ctgy: "",
          nxtflw: "",
          stat: "",
          teletp: "",
          ftrsarea: "0",
          zhdesc: "",
          type: "add",
        }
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
        canopti: "0",
        ctgy: "",
        nxtflw: "",
        stat: "",
        teletp: "",
        ftrsarea: "0",
        zhdesc: "",
        type: "add",
      },
      // 类别内容从ctgyOptions获取
      ctgyOptions: [
        // { value: "0", label: "不分类" },
        // { value: "1", label: "送达" },
        // { value: "2", label: "黑名单" },
        // { value: "3", label: "停机、关机、空号、信号异常" },
        // { value: "4", label: "内容管控" },
        // { value: "5", label: "号段错误" },
        // { value: "6", label: "拦截" },
        // { value: "7", label: "其他" },
        { value: '0', label: '未分类' },
        { value: '1', label: '送达' },
        { value: '2', label: '黑名单' },
        { value: '3', label: '空号' },
        { value: '4', label: '内容管控' }
      ],
      //运营商分类
      teletpOptions: [
        { value: "0", label: "未分类" },
        { value: "1", label: "移动" },
        { value: "2", label: "联通" },
        { value: "3", label: "电信" },
      ],
      rules: {
        teletp: [
          { required: true, message: "请选择运营商", trigger: "blur" }
        ],
        ctgy: [
          { required: true, message: "请选择类别", trigger: "blur" }
        ],
        stat: [
          { required: true, message: "请输入状态报告值", trigger: "blur" },
          { min: 0, max: 10, message: "请输入1~10个字符", trigger: "blur" },
        ],
        zhdesc: [
          { required: true, min: 0, max: 60, message: "请输入1~60个字符", trigger: "blur" },
        ],
        nxtflw: [
          { min: 0, max: 255, message: "请输入1~255个字符", trigger: "blur" },
        ],
      },

      showModel: {
        loading: false, // 弹框是否加载中
      },
    };
  },

  async mounted () {
    // this.getSysPrm();
  },

  methods: {
    //获取类别列表
    // async getSysPrm () {
    //   // let data = new FormData();
    //   // data.append("fedit", 1);
    //   // //   data.append("prmtp", "STATCTGY");

    //   // const res = await getSysPrmLst(data);
    //   // this.ctgyOptions = res.data
    //   //   .filter(function (value, index) {
    //   //     return value.prmtp == "STATCTGY" && value.state == "0";
    //   //   })
    //   // // .map(function (value) {
    //   // //   return { value: value.prmcode, label: value.prmnm };
    //   // // });
    // },
    // 获取单条信息
    async getInfo (uid) {
      this.showModel.loading = true;
      const res = await getInfo(paramsToFormData({ id: uid, stat: uid }));
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        this.formModel.stat = res.stat;
        this.formModel.teletp = res.teletp;
        this.formModel.canopti = res.canopti;
        this.formModel.ctgy = res.ctgy;
        this.formModel.ftrsarea = res.ftrsarea;
        this.formModel.zhdesc = res.zhdesc;
        this.formModel.nxtflw = res.nxtflw;
        this.formModel.id = res.id;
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
          await this.addPhlstInfo();
        } else {
          await this.updatePhlstInfo();
        }
      } else {
        this.$message.error("验证错误！");
      }
      this.showModel.loading = false;
    },

    // 新增信息
    async addPhlstInfo () {
      this.formModel.type = "add";
      const formData = new FormData();
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }
      const res = await getSaveStat(formData).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message.success("添加成功");
          this.close();
          this.$emit("get-data");
        }
      });
    },

    // 更新信息
    async updatePhlstInfo () {
      this.formModel.type = "update";
      const formData = new FormData();
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }

      const res = await getSaveStat(formData);
      if (res.rspcode === "00000") {
        this.$message.success("更新成功");
        this.close();
        this.$emit("get-data");
      }
    },

    // 重置数据
    resets () {
      this.formModel.stat = "";
      this.formModel.teletp = "";
      this.formModel.canopti = "0";
      this.formModel.ctgy = "";
      this.formModel.ftrsarea = "0";
      this.formModel.zhdesc = "";
      this.formModel.nxtflw = "";
      this.$refs['formModel'].resetFields();
    },
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
      this.resets();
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
        