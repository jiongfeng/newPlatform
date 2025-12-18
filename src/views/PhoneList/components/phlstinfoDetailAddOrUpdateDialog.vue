<template>
  <div>
    <el-dialog :title="this.type === 'add' ? '新增手机名单' : '编辑手机名单'"
               :visible="visible"
               @close="close"
               width="50%"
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
            <el-form-item label="名单编号"
                          prop="lstcode">
              <el-input v-model="formModel.lstcode"
                        size="small"
                        disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名单名称"
                          prop="lstname">
              <el-input v-model="formModel.lstname"
                        size="small"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="手机号码"
                          prop="phonelst">
              <el-input type="textarea"
                        v-model="formModel.phonelst"
                        :rows="3"
                        v-on:blur="blurPhonestrlist"
                        size="small"
                        placeholder="多个号码用“,”隔开(号码最大数量为1000)"></el-input>
              <span v-show="showModel.spanIsShow"
                    style="color: #f56c6c">{{
                showModel.spanShowCount
              }}</span>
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
                        :maxlength="80"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="text-align: right">
          <!-- 底下的按钮 -->
          <el-button @click="resets('formModel')"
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
import {
  phlstinfoGetinfo,
  phlstinfoUpdateinfo,
  phonelistAddinfo,
} from "@/api/PhoneList/phlstinfo.js";
import {
  paramsToFormData,
  verify_Mobile_DX_RegularExpression,
  verify_Mobile_LT_RegularExpression,
  verify_Mobile_RegularExpression,
  verify_Mobile_YD_RegularExpression,
} from "@/utils/tools";

export default {
  name: "phlstinfoDetailAddOrUpdate-dialog",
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
        if (this.type != "add") {
          // 修改
          this.formModel.type = this.type;
          await this.getphtrsinfo(this.id);
        } else {
          // 新增
          this.formModel.type = this.type;
          await this.getphtrsinfo(this.id);
        }
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        lstcode: "",
        lstname: "",
        phonelst: "",
        remark: "",
        type: "add",
      },
      // type:"",
      rules: {
        lstcode: [{ required: true }],
        phonelst: [
          { required: true, message: "请输入手机号码", trigger: "blur" },
        ],
        remark: [
          { min: 0, max: 60, message: "请输入1~60个字符" },
        ],
      },
      showModel: {
        spanShowCount: "",
        spanIsShow: false,
        loading: false, // 弹框是否加载中
      },
      phoneNum: ''
    };
  },

  async mounted () { },

  methods: {
    // 手机号码失焦事件
    blurPhonestrlist () {
      let reg = verify_Mobile_RegularExpression;
      let mobiles = this.formModel.phonelst;
      let mobilesArr = mobiles.split(/[,，]/); // 以'，'或','分隔签名字符串，获得号段数组
      let mobileList = mobiles.match(reg);
      let ydsum = 0,
        ltsum = 0,
        dxsum = 0;
      if (mobileList) {
        /*检查是否有重复号码*/
        let repeatMobile = this.checkUniqueArr(mobileList);
        let showMobiles = mobileList.join(",");
        this.formModel.phonelst = showMobiles;

        /* 手机号码列表数组超过3个，就返回3个手机号码来提示  node by zhl on 2018.8.21 */
        let repeatMobiles = this.checkUniqueArr(mobilesArr); // 手机号码数组去重
        if (repeatMobiles.length > 0 && repeatMobiles.length < 4) {
          this.$message.error(
            '"' + repeatMobiles.join(",&emsp;") + '" 手机号码重复，已去重！'
          );
        } else if (repeatMobiles.length > 3) {
          repeatMobiles.splice(3, 1);
          this.$message.error(
            '"' + repeatMobiles.join(",&emsp;") + '" 等手机号码重复，已去重！'
          );
        }

        if (repeatMobile.length > 0) {
          this.showModel.spanShowCount = "";
        } else {
          let ydMobileList = mobiles.match(verify_Mobile_YD_RegularExpression);
          if (ydMobileList) {
            ydsum = ydMobileList.length;
          }
          let ltMobileList = mobiles.match(verify_Mobile_LT_RegularExpression);
          if (ltMobileList) {
            ltsum = ltMobileList.length;
          }
          let dxMobileList = mobiles.match(verify_Mobile_DX_RegularExpression);
          if (dxMobileList) {
            dxsum = dxMobileList.length;
          }
          this.showModel.spanShowCount =
            "共有号码：" +
            mobileList.length +
            "个,其中移动/广电：" +
            ydsum +
            "，联通：" +
            ltsum +
            "，电信：" +
            dxsum;

          /*检查号码不允许超过1000  add by zhl 2018/7/17*/
          this.phoneNum = mobileList.length;
          if (this.phoneNum > 1000) {
            this.$message.error("号码数量不能超过1000");
            return;
          }
        }

        this.showModel.spanIsShow = true;
      } else {
        this.formModel.phonelst = "";
        this.showModel.spanShowCount = "";
      }
    },
    /* 检查重复项并去重重复项,大于三项则返回三项 */
    checkUniqueArr (arr) {
      let result = [],
        hash = {};
      for (let i = 0, elem; (elem = arr[i]) != null; i++) {
        if (!hash[elem]) {
          hash[elem] = true;
        } else {
          if (-1 === result.indexOf(elem) && result.length < 4) {
            result.push(elem);
          }
          arr.splice(i, 1);
          i = i - 1;
        }
      }
      return result;
    },

    // 获取手机名单定义详情
    async getphtrsinfo (id) {
      this.showModel.loading = true;
      const formData = new FormData();
      formData.append("lstcode", this.id);
      const res = await phlstinfoGetinfo(formData)
        .then(async (res) => {
          if (res.rspcode == "00000") {
            /* 给Vue的Data赋值 */
            // for (let p in this.formModel) {
            //   if (res[p]) {
            //     this.formModel[p] = res[p];
            //   }
            // }
            this.formModel.lstcode = res.lstcode
            this.formModel.lstname = res.lstname
            this.formModel.remark = "";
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
        that.addInfo();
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
      await phonelistAddinfo(formData).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message.success({
            showClose: true,
            dangerouslyUseHTMLString: true,
            message: `
    <div class="row" style="padding-left: 10px">
      <div>新增成功!</div>
      <div class="pull-left">
        <div>号码总数 : ${res.total}</div>
        <div>失败总数 : <span style="color: red">${res.failnum}</span></div>
      </div>
      <div class="pull-left" style="padding-left: 30px">
        <div>成功总数 : ${res.succnum}</div>
        <div>已存在数 : <span style="color: yellow">${res.repetnum}</span></div>
      </div>
    </div>
  `,
          });
          this.close();
          this.$emit("get-data");
        }
      });
    },

    // 重置数据
    resets (formName) {
      this.$refs[formName].resetFields();
      this.showModel.spanIsShow = false
      this.formModel.phonelst = "";
      this.formModel.remark = "";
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
    