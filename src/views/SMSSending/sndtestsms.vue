<template>
  <div class="app-container">
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             label-width="100px">
      <el-row>
        <el-form-item label="发送账号"
                      prop="custno">
          <el-select v-model="formModel.custno"
                     placeholder="请选择"
                     filterable
                     clearable
                     @change="custnoChange">
            <el-option v-for="item in showModel.custList"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="短信产品"
                      prop="prdtid"
                      v-if="formModel.custno">
          <el-select v-model="formModel.prdtid"
                     filterable
                     clearable
                     placeholder="请选择">
            <el-option v-for="item in showModel.prdtTypeOptions"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="保留测试信息"
                      prop="ifSave">
          <el-checkbox v-model="ifSave">保留</el-checkbox>
        </el-form-item>
      </el-row>

      <el-row>
        <el-form-item label="用户扩展"
                      prop="extrano">
          <el-input style="width: 18%"
                    v-model="formModel.extrano"> </el-input>
        </el-form-item>
      </el-row>
      <el-row>
        <el-button type="primary"
                   size="mini"
                   style="margin-left: 100px; margin-bottom: 5px; margin-top: -10px">
          <span class="fa fa-plus"
                aria-hidden="true"
                @click="useAddrLstDialog">我的通讯录</span>
        </el-button>
      </el-row>
      <el-row>
        <el-form-item label="接收号码"
                      prop="phone">
          <el-input type="textarea"
                    :rows="7"
                    placeholder="支持批量粘贴，号码上限：1000。多号码半角逗号分隔。"
                    v-model="formModel.phone"
                    v-on:blur="blurPhonestrlist">
          </el-input>
          <span style="color: #00ba97">{{ spanShowCount }}</span>
          <a @click="phoneOperator"
             style="color: orange">{{ see }}</a>
        </el-form-item>
      </el-row>
      <el-row>
        <el-button type="primary"
                   size="mini"
                   style="margin-left: 100px; margin-bottom: 5px; margin-top: -10px">
          <span class="fa fa-plus"
                aria-hidden="true"
                @click="useBcontTplDialog">内容模板</span>
        </el-button>
      </el-row>
      <el-row>
        <el-form-item label="短信内容"
                      prop="content">
          <el-input type="textarea"
                    :rows="7"
                    placeholder="【签名】信息内容"
                    v-model="formModel.content"
                    @keyup.native="checkContent">
          </el-input>
          <span style="color: #00ba97">{{ spanShowContent }}</span>
        </el-form-item>
      </el-row>
      <el-row v-if="formModel.timing == '3'">
        <el-form-item label="状态"
                      prop="state">
          <el-radio-group v-model="formModel.state">
            <el-radio label="0">启用</el-radio>
            <el-radio label="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-row>
      <el-row v-if="formModel.timing == '3'">
        <el-form-item label="备注"
                      prop="remark">
          <el-input type="textarea"
                    v-model="formModel.remark"></el-input>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item>
          <el-button type="danger"
                     @click="checkKeyword">敏感词检查</el-button>
          <el-button type="primary"
                     @click="submitForm('formModel')">发送</el-button>
          <el-button @click="resetForm('formModel')"> 重置</el-button>
          <el-button @click="usePhonesortDialog"> 号码分类</el-button>
        </el-form-item>
      </el-row>
    </el-form>
    <addrlst-dialog ref="addrlstDialog"
                    :visible.sync="dialog1Visible"
                    @phonelistchange="updatePhoneList"></addrlst-dialog>
    <bconttpl-dialog ref="bconttplDialog"
                     :visible.sync="dialog2Visible"
                     @contentchange="updateContent"></bconttpl-dialog>
    <phonelst-dialog ref="phonelstDialog"
                     :visible.sync="dialog3Visible"
                     :phonelist="phoneListModel"
                     :phonenum="phoneListNum"></phonelst-dialog>
    <phonesort-dialog ref="phonesortDialog"
                      :visible.sync="dialog4Visible"></phonesort-dialog>
  </div>
</template>

  <script>
import {
  getCustList,
  getPrdtTypeList,
  checkKeyword,
  sndrcysms,
  sndgnrsms,
  getErrorInfo,
} from "@/api/smssending.js";
import {
  verify_Mobile_RegularExpression,
  verify_Mobile_all_RegularExpression,
  verify_MobileAndIot_RegularExpression,
  verify_Mobile_Iot_RegularExpression,
  verify_Mobile_YD_RegularExpression,
  verify_Mobile_LT_RegularExpression,
  verify_Mobile_DX_RegularExpression,
} from "@/utils/tools";
import addrlstDialog from "./components/addrlstDialog";
import bconttplDialog from "./components/bconttplDialog";
import phonelstDialog from "./components/phonelstDialog";
import phonesortDialog from "./components/phonesortDialog";

export default {
  name: "sndtestsms",
  components: {
    addrlstDialog,
    bconttplDialog,
    phonelstDialog,
    phonesortDialog,
  },
  data () {
    return {
      formModel: {
        custno: "", //短信账号
        timing: "1", //是否立即发送
        frcyl: "Y", //循环周期
        wkmon: "1",
        wkday: "1",
        wkhour: "0",
        wkmin: "0",
        state: "0", // 定时短信状态 原116为0
        // phfile: "",    // 上传的文件（没用）
        phone: "", //手机号码
        content: "", //短信内容
        prdtid: "", //信息产品
        ischknum: "0", //TODO 不知道有什么用，但是要作为判断依据
        extrano: "", // 用户扩展
      },
      showModel: {
        custList: [], // 短信账号列表
        prdtTypeOptions: [], // 短信产品列表
      },
      wekdayOptions: [
        { value: "1", label: "周一" },
        { value: "2", label: "周二" },
        { value: "3", label: "周三" },
        { value: "4", label: "周四" },
        { value: "5", label: "周五" },
        { value: "6", label: "周六" },
        { value: "0", label: "周日" },
      ],
      phoneListModel: {
        yd: "",
        lt: "",
        dx: "",
        ioT: "",
      },
      phoneListNum: {
        yd: "0",
        lt: "0",
        dx: "0",
        ioT: "0",
      },
      spanShowCount: "共有号码：0个（移动/广电：0，联通：0，电信：0）", // 去除物联网卡 add by zhy 20231109
      spanShowContent:
        "最多可输入1000个字符，已输入0个字符。（所有号码总计费条数0）",
      see: "",
      phoneNum: "",
      ifSave: true, //保留测试信息 add by sz 20210910
      rules: {
        prdtid: [
          { required: true, message: "请选择短信产品", trigger: "change" },
        ],
        custno: [
          { required: true, message: "请选择发送账号", trigger: "change" },
        ],
        phone: [{ required: true, message: "请输入接收号码", trigger: "blur" }],
        content: [
          { required: true, message: "请输入短信内容", trigger: "blur" },
          { max: 500, message: "短信内容长度超长", trigger: "blur" },
        ],
        extrano: [
          {
            pattern: /^\d+$/,
            min: 1,
            max: 20,
            message: "请输入1~20个数字",
            trigger: "blur",
          },
        ],
      },
      dialog1Visible: false,
      dialog2Visible: false,
      dialog3Visible: false,
      dialog4Visible: false,
    };
  },
  mounted () {
    this.getCustList();
  },
  methods: {
    /* NEED TODO
     * submit函数中 原116有 ‘解决定时短信新增无法发送短信的问题’
     * 调用了 GetQueryString 函数 这里没管
     */

    /* 获取短信账号列表 */
    async getCustList () {
      let list = [];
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
      this.showModel.custList = list;
      return list;
    },
    /* 发送账号选择变更事件 */
    custnoChange: function (data) {
      this.formModel.prdtid = "";
      this.showModel.prdtTypeOptions = [];
      /*判断data的值是否为空，如果不为空获取短信产品单选控件*/
      if (data !== "") {
        this.getPrdtTypeList();
      }
    },
    /* 获取产品列表 */
    async getPrdtTypeList () {
      let list = [];
      let params = {};
      params.custno = this.formModel.custno;
      const res = await getPrdtTypeList(params);
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({
          value: data[i].prdtid,
          label: data[i].prdtname + '(可用条数：' + data[i].validcnt + ')',
        });
      }
      this.showModel.prdtTypeOptions = list;
      return list;
    },
    /* 重置日期 */
    restimes: function () {
      if (this.formModel.timing == "3") {
        this.formModel.frcyl = "Y";
        this.formModel.wkday = "1";
        this.formModel.wkhour = 0;
        this.formModel.wkmin = 0;
        this.formModel.wkmon = 1;
      }
    },
    /* 接受号码列表blur事件 */
    blurPhonestrlist: function () {
      this.phoneListModel = {};
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      // 适应号码包括国际 mod by hxl 20190910
      // var reg = verify_MobileAndIot_RegularExpression;
      var reg = verify_Mobile_all_RegularExpression;
      var mobiles = this.formModel.phone;
      var mobileList = mobiles.match(reg);
      var ydsum = 0,
        ltsum = 0,
        dxsum = 0,
        ioTsum = 0;
      if (mobileList) {
        /*检查是否有重复号码*/
        var repeatMobile = this.checkUniqueMobile(mobileList);
        var showMobiles = mobileList.join(",");
        this.formModel.phone = showMobiles;
        if (repeatMobile.length > 0) {
          this.$message.error(repeatMobile.join(",") + "号码重复！");
          this.spanShowCount = "";
          this.see = "";
        } else {
          // 判断非国际号码 mod by hxl 20190910
          var regs = verify_MobileAndIot_RegularExpression;
          var andIotmobileList = mobiles.match(regs);
          if (andIotmobileList) {
            var showMobiles = andIotmobileList.join();
            var ydMobileList = showMobiles.match(
              verify_Mobile_YD_RegularExpression
            ); // mod by zhj 20190215
            if (ydMobileList) {
              ydsum = ydMobileList.length;
              // 移动运营商号码列表 add By dlw at 20181105
              this.phoneListModel.yd = [];
              this.phoneListNum.yd = ydsum;
              this.phoneListModel.yd = ydMobileList.join("\r\n");
            }
            var ltMobileList = showMobiles.match(
              verify_Mobile_LT_RegularExpression
            ); // mod by zhj 20190215
            if (ltMobileList) {
              ltsum = ltMobileList.length;
              // 联通运营商号码列表 add By dlw at 20181105
              this.phoneListModel.lt = [];
              this.phoneListNum.lt = ltsum;
              this.phoneListModel.lt = ltMobileList.join("\r\n");
            }
            var dxMobileList = showMobiles.match(
              verify_Mobile_DX_RegularExpression
            ); // mod by zhj 20190215
            if (dxMobileList) {
              dxsum = dxMobileList.length;
              // 电信运营商号码列表 add By dlw at 20181105
              this.phoneListModel.dx = [];
              this.phoneListNum.dx = dxsum;
              this.phoneListModel.dx = dxMobileList.join("\r\n");
            }
            //var ioTReg = /\+?106\d{10}/g;
            var ioTMobileList = showMobiles.match(
              verify_Mobile_Iot_RegularExpression
            ); // mod by zhj 20190215
            if (ioTMobileList) {
              ioTsum = ioTMobileList.length;
              // 物联网运营商号码列表 add By dlw at 20181105
              this.phoneListModel.ioT = [];
              this.phoneListNum.ioT = ioTsum;
              this.phoneListModel.ioT = ioTMobileList.join("\r\n");
            }
          }
          // this.spanShowCount =
          //   "共有号码：" +
          //   mobileList.length +
          //   "个（移动：" +
          //   ydsum +
          //   "，联通：" +
          //   ltsum +
          //   "，电信：" +
          //   dxsum +
          //   "，物联网卡：" +
          //   ioTsum +
          //   "）";

          this.spanShowCount =
            "共有号码：" +
            mobileList.length +
            "个（移动/广电：" +
            ydsum +
            "，联通：" +
            ltsum +
            "，电信：" +
            dxsum +
            "）";
          this.see = "查看";

          /*检查号码不允许超过1000  add by zhl 2018/7/17*/
          this.phoneNum = mobileList.length;
          if (this.phoneNum > 1000) {
            this.$message.error("号码数量不能超过1000");
            return;
          }
        }
      } else {
        this.formModel.phone = "";
        this.spanShowCount = "";
        this.see = "";
      }
      this.checkContent();
    },
    /* 去除重复号码 */
    checkUniqueMobile: function (arr) {
      var result = [],
        hash = {};
      for (var i = 0, elem; (elem = arr[i]) != null; i++) {
        if (!hash[elem]) {
          hash[elem] = true;
        } else {
          if (-1 === result.indexOf(elem)) {
            result.push(elem);
          }
        }
      }
      return result;
    },
    /* 统计短信内容字数 */
    checkContent: function () {
      var reg = verify_MobileAndIot_RegularExpression;
      var mobiles = this.formModel.phone;
      var count = mobiles.match(reg);
      count = count === null ? 0 : count.length;
      var contentF = this.formModel.content;
      this.spanShowContent =
        "最多可输入1000个字符，已输入" +
        contentF.length +
        "个字符。（所有号码总计费条数 " +
        this.calcMessageCount(contentF.length, count) +
        "）";
    },
    /* 计算短信的条数 */
    calcMessageCount: function (length, count) {
      if (length <= 0) {
        // mod by zhj 20190215
        return 0;
      } else if (length <= 70) {
        return 1 * count;
      } else {
        return Math.ceil(length / 67) * count;
      }
    },
    /* 进入运营商归属列表框 add By dlw at 20181105 */
    phoneOperator: function () {
      if (!this.formModel.phone) {
        this.phoneListModel = {};
      }
      this.dialog3Visible = true;
    },
    /* 敏感词检查 */
    async checkKeyword () {
      if (!this.formModel.custno) {
        this.$message.error("请选择用户");
        return;
      }
      if (!this.formModel.content) {
        this.$message.error("请输入短信内容");
        return;
      }
      let params = {};
      params.custno = this.formModel.custno;
      params.msgcont = this.formModel.content;
      const res = await checkKeyword(params);
      if (res.rspcode == "00000") {
        this.$message.success("敏感词检查通过");
      } else {
        this.$message.error(data.rspmsg);
      }
    },
    /* 重置form */
    resetForm: function () {
      this.spanShowCount =
        "共有号码：0个（移动/广电：0，联通：0，电信：0）";  // 去除物联网卡 add by zhy 20231109
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      this.spanShowContent =
        "最多可输入500个字符，已输入0个字符。（所有号码总计费条数0）";
      this.formModel.timing = "1";
      this.formModel.custno = "";
      this.formModel.extrano = "";
      this.formModel.prdtid = "";
      this.formModel.remark = "";
      this.formModel.phone = "";
      this.formModel.content = "";
    },
    /* 打开通讯录弹框 */
    useAddrLstDialog () {
      this.dialog1Visible = true;
    },
    /* 打开内容模板弹框 */
    useBcontTplDialog () {
      this.dialog2Visible = true;
    },
    /* 接收来自通讯录弹框的号码列表 */
    updatePhoneList (e) {
      this.formModel.phone = this.formModel.phone + "," + e;
      this.blurPhonestrlist();
    },
    /* 打开号码分类模板弹框 */
    usePhonesortDialog () {
      this.dialog4Visible = true;
    },
    /* 接收来自内容模板弹框的模板内容 */
    updateContent (e) {
      this.formModel.content = e;
      //TODO 统计字数
      this.checkContent();
    },
    /* 提交表单（发送短信） */
    async submitForm (formName) {
      var that = this;
      /* 如果号码数量大于1000不允许提交 add by zhl  2018/7/10 */
      if (this.phoneNum > 1000) {
        this.$message.error("号码数量不能超过1000");
        return false;
      }
      /*如果短信产品为空 就报该用户没有选择短信产品  add by zhl 2017/7/19*/
      if (this.formModel.prdtid == "") {
        this.$message.error("该用户没有选择短信产品");
        return false;
      }

      this.$refs[formName].validate(function (valid) {
        if (valid) {
          that.addInfo();
        } else {
          isError(that);
          this.$message.error("验证错误");
          return false;
        }
      });
    },
    /* 第一个错误位置获得焦点 add by zzw 20190711*/
    isError (that) {
      var isError = document.getElementsByClassName("is-error");
      that.$nextTick(function () {
        var errField;
        if (isError[0].querySelector("input") != null) {
          errField = isError[0].querySelector("input");
        }
        if (isError[0].querySelector("textarea") != null) {
          errField = isError[0].querySelector("textarea");
        }
        errField.focus();
      });
    },
    /* 新增信息 */
    async addInfo () {
      /* url选择 */
      if (this.formModel.timing == "3") {
        const res = await sndrcysms(this.formModel);
        if (res.rspcode == "00000") {
          this.$message.success("提交成功");
          this.resetForm();
        }
        // else {
        //   this.$message.error(res.rspmsg);
        // }
      } else {
        const res = await sndgnrsms(this.formModel);
        if (res.rspcode === "00000") {
          if (res.errPhCnt !== 0 && this.formModel.ischknum == 0) {
            this.$message.success(
              "保存成功，文件中至少<span class='yellow'> " +
              res.errPhCnt +
              "个</span> 号码有误,<span class='yellow'>已跳过</span>。"
            );
          } else {
            this.$message.success("发送成功");
          }
          if (!this.ifSave) {
            //add by yyh 20221116
            this.resetForm();
          }
        } else {
          var errorTips = res.rspmsg;
          var errorCode = errorTips.match(/([^\[\]]+)(?=\])/g); // 获取错误编码
          if (errorCode) {
            const res = await getErrorInfo({ errorcode: errorCode[0] });
            if (res.rspcode == "00000") {
              // 判断数据是否返还空值 add by hxl 20190513
              if (res.data.length !== 0) {
                errorTips = "<div style='line-height: 1.5'>" + errorTips + "<br>(" + res.data[0].errormsg + ")" + "</div>";
              }
              /* 弹出框提示错误 */
              /* 弹出框提示错误 */
              this.$message({
                type: 'error',
                dangerouslyUseHTMLString: true,
                message: errorTips,
              })
            }
            // else {
            //   this.$message.error(res.rspmsg);
            // }
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
        }
      }
    },
  },
};
</script>

  <style scoped>
.app-container {
  min-height: calc(100vh - 84px);
  background-color: #f3f3f4;
}
</style>
