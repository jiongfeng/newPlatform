<template>
  <div>
    <el-dialog title="新增手机名单"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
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
            <el-form-item label="发送机构"
                          prop="Branch">
              <el-select v-model="formModel.Branch"
                         size="small"
                         style="width:70%"
                         filterable
                         clearable
                         placeholder="请选择发送机构"
                         @change="custnoChange">
                <el-option v-for="item in customerOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名单信息"
                          prop="lstcode">
              <el-select v-model="formModel.lstcode"
                         size="small"
                         style="width:70%"
                         filterable
                         clearable
                         placeholder="请选择">
                <el-option v-for="item in phlstinfoOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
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
                        style="width:90%"
                        placeholder="多个号码用“,”隔开(号码最大数量为1000)"></el-input>
              <br>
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
                        :maxlength="80"
                        style="width:90%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="text-align: right">
          <!-- 底下的按钮 -->
          <el-button @click="resetForm('formModel')"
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
import { phonelistAddinfo } from "@/api/PhoneList/phlstinfo.js";
import { getCommonPhlstList } from "@/api/user.js";
import { getCustomerList } from "@/api/smssending.js";
import { getEntpList } from "@/api/account";
import {
  paramsToFormData,
  verify_Mobile_DX_RegularExpression,
  verify_Mobile_LT_RegularExpression,
  verify_Mobile_RegularExpression,
  verify_Mobile_YD_RegularExpression,
} from "@/utils/tools";

export default {
  name: "phonelistquery-add-dialog",
  components: {},
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    // 弹框显示、关闭时的操作
    async visible (value, oldVal) {
      if (value) {
        // 模态框显示
        // this.resetForm("formModel");
        // 获取短信账号、名单信息
        // c;
        this.formModel = {
          ...this.formModel,
          lstcode: "",
          lstname: "",
          phonelst: "",
          remark: "",
          lasttime: "",
          Branch: "",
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
        lasttime: "",
        Branch: "",
      },
      rules: {
        Branch: [
          { required: true, message: "请选择短信账号", trigger: "blur" },
        ],
        lstcode: [{ required: true, message: "请选择名单", trigger: "blur" }],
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
      customerOptions: [],
      phlstinfoOptions: [],
    };
  },

  async mounted () {
    await this.getCustomerList();
  },

  methods: {
    // 获取短信账号列表
    async getCustomerList () {
      this.customerOptions = [{ value: "*", label: "*-所有机构" }];
      const res = await getEntpList();
      let dataList = [];
      if (res.rspcode == "00000") {
        for (let i = 0; i < res.data.length; i++) {
          dataList.push(res.data[i]);
        }
      }
      for (let i = 0; i < dataList.length; i++) {
        this.customerOptions.push({
          value: dataList[i].entpid,
          label: dataList[i].entpid + "-" + dataList[i].entpname,
        });
      }
    },

    // 获取名单列表
    async getLstcodeLst () {
      let that = this;
      const formData = new FormData();
      formData.append("Branch", that.formModel.Branch);
      const res = await getCommonPhlstList(formData);
      if (res.rspcode === "00000") {
        let data = res.data;
        if (res.data.length == 0) {
          this.$message.error('改发送机构下没有名单信息')
          this.formModel.lstcode = ''
        } else {
          for (let i = 0; i < res.data.length; i++) {
            // 只显示选择的短信账号下的手机名单 add by zzw 20181105
            // if (data[i].Branch === that.formModel.Branch || that.formModel.Branch == '*') {
            let option = {
              value: data[i].lstcode,
              label: data[i].lstcode + "-" + data[i].lstname,
            };
            this.phlstinfoOptions.push(option);
            // }
          }
          //按Code排序
          that.phlstinfoOptions.sort(function (obj1, obj2) {
            let val1 = obj1.value;
            let val2 = obj2.value;
            if (val1 < val2) {
              return -1;
            } else if (val1 > val2) {
              return 1;
            } else {
              return 0;
            }
          });
        }

      }
    },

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

    // 提交表单
    async submitForm (formName) {
      let that = this;

      this.showModel.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (valid) {
        await this.addInfo();
      } else {
        this.$message.error("验证错误！");
      }
      this.showModel.loading = false;
    },

    // 新增信息
    async addInfo () {
      let that = this;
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
        <div>已存在数 : <span style="color: black">${res.repetnum}</span></div>
      </div>
    </div>
  `,
          });
          this.close();
        }
      });
    },

    // 重置表单
    resetForm (formName) {
      this.$refs[formName].resetFields();
    },

    // 短信账号选择变更事件
    custnoChange (data) {
      if (data == '') {
        this.formModel.lstcode = '';
        this.phlstinfoOptions = [];
        return;
      }
      this.phlstinfoOptions = [];
      this.getLstcodeLst();
    },

    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
      this.resetForm("formModel");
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
      