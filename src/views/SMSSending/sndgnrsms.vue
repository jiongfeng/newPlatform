<!-- 普通短信 -->
<template>
  <div class="app-container">
    <el-form
      :model="formModel"
      :rules="rules"
      ref="formModel"
      label-width="100px"
    >
      <el-row :gutter="20">
        <el-col :span="10">
          <el-form-item label="发送机构" prop="branch" class="branch">
            <treeselect
              :options="datalist"
              :normalizer="normalizer"
              style="width: 60%"
              :disabled="falseShow"
              placeholder="请选择发送机构"
              noChildrenText="没有数据了"
              noOptionsText="没有数据"
              noResultsText="没有搜索结果"
              :class="{ disabled: falseShow }"
              v-model="formModel.branch"
            />

            <!-- <el-select v-model="formModel.branch"
                       filterable
                       placeholder="请选择"
                       style="width: 60%">
              <el-option v-for="item in showModel.entpList"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select> -->
          </el-form-item>
        </el-col>
      </el-row>
      <!-- <el-row :gutter="20">
        <el-col :span="10">
          <el-form-item label="发送账号"
                        prop="custno"
                        v-if="formModel.Branch">
            <el-select v-model="formModel.custno"
                       placeholder="请选择"
                       filterable
                       clearable
                       style="width: 60%"
                       @change="custnoChange">
              <el-option v-for="item in showModel.custList"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row> -->
      <el-row :gutter="20">
        <el-col :span="10">
          <el-form-item
            label="短信产品"
            prop="prdtid"
            v-if="
              falseShow ||
              (showModel.prdtTypeOptions.length != 0 && formModel.custno)
            "
          >
            <!-- v-if="formModel.custno" -->
            <el-select
              v-model="formModel.prdtid"
              filterable
              clearable
              :disabled="falseShow"
              placeholder="请选择"
              style="width: 60%"
            >
              <el-option
                v-for="item in showModel.prdtTypeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="10">
          <el-form-item label="业务渠道" prop="bcode">
            <!-- v-if="formModel.custno" -->
            <el-select
              v-model="formModel.bcode"
              filterable
              clearable
              placeholder="请选择"
              style="width: 60%"
            >
              <el-option
                v-for="item in inchnlLists"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-button
          type="primary"
          size="mini"
          style="margin-left: 100px; margin-bottom: 5px; margin-top: -10px"
          @click="useAddrLstDialog"
        >
          <span class="fa fa-plus" aria-hidden="true">我的通讯录</span>
        </el-button>
      </el-row>
      <el-row>
        <el-form-item label="接收号码" prop="phone">
          <el-input
            type="textarea"
            :rows="7"
            placeholder="支持批量粘贴，号码上限：1000。多号码半角逗号分隔。"
            v-model="formModel.phone"
            v-on:blur="blurPhonestrlist"
          >
          </el-input>
          <span style="color: #00ba97">{{ spanShowCount }}</span>
          <a @click="phoneOperator" style="color: orange">{{ see }}</a>
        </el-form-item>
      </el-row>
      <el-row>
        <el-button
          type="primary"
          size="mini"
          style="margin-left: 100px; margin-bottom: 5px; margin-top: -10px"
          @click="useBcontTplDialog"
        >
          <span class="fa fa-plus" aria-hidden="true">内容模板</span>
        </el-button>
      </el-row>
      <el-row>
        <el-form-item label="短信内容" prop="content">
          <el-input
            type="textarea"
            :rows="7"
            placeholder="【签名】信息内容"
            :disabled="falseShow"
            v-model="formModel.content"
            @keyup.native="checkContent"
          >
          </el-input>
          <span style="color: #00ba97">{{ spanShowContent }}</span>
        </el-form-item>
      </el-row>
      <!-- <el-row>
        <el-form-item label="状态"
                      prop="state">
          <el-radio-group v-model="formModel.state">
            <el-radio label="0">启用</el-radio>
            <el-radio label="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item label="备注"
                      prop="remark">
          <el-input type="textarea"
                    v-model="formModel.remark"></el-input>
        </el-form-item>
      </el-row> -->
      <el-row v-show="prompt">
        <el-form-item label="退订参数">
          <el-input
            disabled
            style="width: 18%"
            v-model="IsTDMessage"
          ></el-input>
          <span style="color: #ff0000">{{ spanShowMessage }}</span>
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item>
          <el-button type="danger" @click="checkKeyword">敏感词检查</el-button>
          <el-button type="primary" @click="PrvAndSend('formModel')"
            >预览并发送</el-button
          >
          <el-button @click="resetForm('formModel')"> 重置</el-button>
        </el-form-item>
      </el-row>
    </el-form>
    <addrlst-dialog
      ref="addrlstDialog"
      :visible.sync="dialog1Visible"
      @phonelistchange="updatePhoneList"
    ></addrlst-dialog>
    <bconttpl-dialog
      ref="bconttplDialog"
      :visible.sync="dialog2Visible"
      @contentchange="updateContent"
    ></bconttpl-dialog>
    <phonelst-dialog
      ref="phonelstDialog"
      :visible.sync="dialog3Visible"
      :phonelist="phoneListModel"
      :phonenum="phoneListNum"
    ></phonelst-dialog>
    <phonesort-dialog
      ref="phonesortDialog"
      :visible.sync="dialog4Visible"
    ></phonesort-dialog>
    <contentpreview-dialog
      ref="contentpreviewDialog"
      :visible.sync="dialog5Visible"
      :snddata="snddata"
      :intfRspCodes="intfRspCodes"
      @dialogClose="resetForm('formModel')"
    ></contentpreview-dialog>
  </div>
</template>

<script>
import {
  getCustList,
  getPrdtTypeList,
  getPdtShowdata,
  getaddTDcode,
  checkKeyword,
  sndgnrsms,
  getErrorInfo,
  getAccount,
} from "@/api/smssending.js";
import { getEntpNo } from "@/api/commonApi";
import { getRevInfo } from "@/api/statistics.js";
import { paramsToFormData } from "@/utils/tools";
import { getLst } from "@/api/basicSetting";
import { getEntpList } from "@/api/account";
import {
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
import contentpreviewDialog from "./components/contentpreviewDialog";
import { getlst } from "@/api/Busscode";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { mapGetters } from "vuex";

export default {
  name: "sndgnrsms",
  components: {
    addrlstDialog,
    bconttplDialog,
    phonelstDialog,
    phonesortDialog,
    contentpreviewDialog,
    Treeselect,
  },

  data() {
    return {
      formModel: {
        custno: "", //短信账号
        frcyl: "Y", //循环周期
        wkmon: "1",
        wkday: "1",
        wkhour: "0",
        wkmin: "0",
        state: "0", // 定时短信状态 原116为0
        // phfile: "", // 上传的文件（没用）
        phone: "", //手机号码
        content: "", //短信内容
        prdtid: "", //信息产品
        bcode: "",
        ischknum: "0", //TODO 不知道有什么用，但是要作为判断依据
        branch: null, //发送机构 add by zhy 20230712
        inchnl: "SMSS", // 系统渠道 add by fqf 20210420
      },
      PdtShowdata: [], // add by syb 20250206 运行参数定义的数据
      prompt: false, // add by syb 20250206   提示语 若是营销类短信产品则显示
      TDMessage: "", // add by syb 20250206 获取参数中的退订信息
      IsTDMessage: "", // add by syb 20250206
      intfRspCodes: [], // add by gdc 20200107
      showModel: {
        custList: [], // 短信账号列表
        prdtTypeOptions: [], // 短信产品列表
        entpList: [], // 客户列表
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
      spanShowMessage: "", // add by syb 20250206
      see: "",
      phoneNum: "",
      rules: {
        branch: [
          { required: true, message: "请选择发送机构", trigger: "blur" },
        ], //发送机构表单验证 add by zhy 20230629
        prdtid: [
          { required: true, message: "请选择信息产品", trigger: "change" },
        ],
        bcode: [
          { required: true, message: "请选择业务渠道", trigger: "change" },
        ],
        custno: [
          { required: true, message: "请选择发送账号", trigger: "change" },
        ],
        phone: [{ required: true, message: "请输入接收号码", trigger: "blur" }],
        content: [
          { required: true, message: "请输入短信内容", trigger: "blur" },
          { max: 500, message: "短信内容长度超长", trigger: "blur" },
        ],
      },
      snddata: {},
      dialog1Visible: false,
      dialog2Visible: false,
      dialog3Visible: false,
      dialog4Visible: false,
      dialog5Visible: false,
      inchnlLists: [],
      verify_MobileList: {
        //后端返回接入号码正则校验 add by syb 20220330
        verify_Mobile_Iot: "",
        verify_Mobile_YD: "",
        verify_Mobile_LT: "",
        verify_Mobile_DX: "",
        verify_MobileAndIot: "",
        verify_OneMobileAndIot: "",
      },
      datalist: [
        {
          id: "",
          label: "",
          children: [],
        },
      ],
      //如果机构下面没有内容的话去除下拉图标以及样式  add by zhy 20231031
      normalizer: (node) => {
        return {
          id: node.entpid,
          label: node.label,
          children:
            node.children && node.children.length > 0 ? node.children : 0,
        };
        // return {
        //   children: node.children && node.children.length > 0 ? node.children : 0,
        // }
      },
      falseShow: false,
    };
  },
  computed: {
    ...mapGetters(["userrole", "agentid"]),
  },
  watch: {
    async "formModel.branch"(newValue) {
      if (newValue) {
        if (this.formModel.branch == "E0001") {
          this.$message.error("顶级机构E0001不允许发短信");
        } else {
          let params = {};
          params.entpid = this.formModel.branch;
          getAccount(paramsToFormData(params)).then((res) => {
            if (res.data.length !== 0) {
              this.showModel.custList.forEach((item, index) => {
                if (item.value == res.data[0].custno) {
                  this.formModel.custno = item.value;
                  this.getPrdtTypeList();
                  // this.formModel.prdtid = 'QFDX'
                }
              });
            } else {
              this.formModel.custno = "";
              this.formModel.prdtid = "";
              this.$message.error("该机构没有配置关联短信账号");
            }
          });
        }
      }
    },
    // 监视产品的变化 add by csm 20240426
    async "formModel.prdtid"(newValue) {
      if (newValue) {
        this.prompt = newValue == "SYDX" ? true : false;
        this.checkContent(); // 短信提示语中提示语的改变 短信字数发生变化
        if (this.prompt) {
          this.IsTDMessage = this.TDMessage;
          this.spanShowMessage =
            "发送SYDX-商业性短信（宣传营销类）时，短信平台会自动在短信末尾添加" +
            " “" +
            this.TDMessage +
            "”" +
            "字样，" +
            "若您发送的内容里有相同退订字样短信平台将会自动去除。";
        }
      }
    },
  },
  async mounted() {
    await this.getEntpNo();
    await this.getCustList();
    if (this.userrole == "02") {
      this.falseShow = true;
      this.formModel.branch = this.agentid;
      this.formModel.bcode = "WDYDX";
    } else {
      this.falseShow = false;
    }
    await this.getEntpList();
    await this.getIntfRspCodeList();
    await this.inchnlList();
    await this.getPdtShowdata();
    await this.getaddTDcode();
    const msgid = this.$route.query.msgid;
    var that = this;
    if (msgid) {
      that.getRevInfo(msgid);
    }
    this.getVerifyMobileList();
  },
  methods: {
    /* NEED TODO
     * submit函数中 原116有 ‘解决定时短信新增无法发送短信的问题’
     * 调用了 GetQueryString 函数 这里没管
     */
    // 下行短信重新发送 add by zhy 20230703
    async getRevInfo(id) {
      let params = {};
      params.MsgId = id;
      params.TrxCode = "qryMtInfo";
      const res = await getRevInfo(paramsToFormData(params));
      this.formModel.branch = res.Branch;
      this.formModel.bcode = res.BCode;
      this.formModel.custno = res.CustNo;
      this.formModel.state = res.Status;
      this.formModel.phone = res.Phone;
      this.formModel.content = res.Content;
      this.formModel.prdtid = res.PrdtId;
      this.formModel.inchnl = res.InChnl;
    },
    /* 预览并发送 */
    async PrvAndSend(formName) {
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

      // 预览展示数据
      if (this.formModel.prdtid == "SYDX") {
        // 如果是商业类型短信则末尾添加上"拒收请回复R"
        this.formModel.content = this.formModel.content.replace(new RegExp(this.TDMessage, "g"), "") + this.IsTDMessage;
      } else {
        this.formModel.content = this.formModel.content;
      }
      this.snddata = this.formModel;
      this.dialog5Visible = true;
    },
    /* 获取短信账号列表 */
    async getCustList() {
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
    // custnoChange (data) {
    //   this.formModel.prdtid = "";
    //   this.showModel.prdtTypeOptions = [];
    //   /*判断data的值是否为空，如果不为空获取短信产品单选控件*/
    //   if (data !== "") {
    //     this.getPrdtTypeList();
    //   }
    // },
    /* 获取企业列表 add by zhy 20230629 */
    async getEntpList() {
      // this.showModel.entpList = await getEntpNoLst();
      await getEntpList().then((res) => {
        if (!this.$route.query.msgid) {
          const matchingItems = [];
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index];
            if (item.status == "0") {
              if (
                this.datalist[0].entpid == item.pentpno ||
                (!item.pentpno && this.datalist[0].entpid !== item.entpid)
              ) {
                item.children = [];
                item.id = item.entpid;
                item.label = item.entpid + "-" + item.entpname;
                this.datalist[0].children.push(item);
              } else {
                matchingItems.push(item);
              }
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index];
            for (let ex = 0; ex < this.datalist[0].children.length; ex++) {
              const el = this.datalist[0].children[ex];
              if (el.entpid == item.pentpno && el.status == "0") {
                item.children = [];
                item.id = item.entpid;
                item.label = item.entpid + "-" + item.entpname;
                el.children.push(item);
              }
            }
          }
        } else {
          const matchingItems = [];
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index];
            let status = "";
            if (item.status == "0") {
              status = "";
            } else {
              status = "(已停用)";
            }
            if (
              this.datalist[0].entpid == item.pentpno ||
              (!item.pentpno && this.datalist[0].entpid !== item.entpid)
            ) {
              item.children = [];
              item.id = item.entpid;
              item.label = status + item.entpid + "-" + item.entpname;
              this.datalist[0].children.push(item);
            } else {
              matchingItems.push(item);
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index];
            let status = "";
            if (item.status == "0") {
              status = "";
            } else {
              status = "(已停用)";
            }
            for (let ex = 0; ex < this.datalist[0].children.length; ex++) {
              const el = this.datalist[0].children[ex];
              if (el.entpid == item.pentpno) {
                item.children = [];
                item.id = item.entpid;
                item.label = status + item.entpid + "-" + item.entpname;
                el.children.push(item);
              }
            }
          }
        }
      });
    },
    //获取子组件列表
    async getEntpNo() {
      await getEntpNo().then((res) => {
        this.datalist[0].label =
          res.data[0].entpid + "-" + res.data[0].entpname;
        this.datalist[0].entpid = res.data[0].entpid;
        this.datalist[0].children = [];
      });
    },
    /* 添加退订代码 add by csm 20240307 */
    async getaddTDcode() {
      let params = {};
      params.prmtp = "SYS";
      params.prmcode = "TDMessage";
      const res = await getaddTDcode(params);
      if (res.rspcode === "00000") {
        this.TDMessage = res.data[0].prmval;

      } else {
        this.$message.error("退订获取失败,请配置运行参数");
      }
    },
    // 获取其他运行参数中前端产品展示数据 add by csm 20240416
    async getPdtShowdata() {
      let params = {};
      params.prmtp = "SYS";
      params.prmcode = "PdtShowdata";
      const res = await getPdtShowdata(params);
      if (res.rspcode === "00000") {
        var PdData = res.data[0].prmval.split("、");
        this.PdtShowdata = PdData;
      }
      return 0;
    },
    /* 获取产品列表 */
    async getPrdtTypeList() {
      let list = [];
      let params = {};
      params.custno = this.formModel.custno;
      const res = await getPrdtTypeList(params);
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      /*如果短信产品没有的情况下提示错误 node by zhl on 2018/9/11*/
      if (data.length === 0) {
        this.$message.error("该账号无可用短信产品！");
      }

      // for (let i = 0; i < data.length; i++) {
      //   list.push({
      //     value: data[i].prdtid,
      //     // label: data[i].prdtname + "(可用条数：" + data[i].validcnt + ")",
      //     label: data[i].prdtname
      //   });
      // }

      for (let i = 0; i < data.length; i++) {
        if (this.PdtShowdata.includes(data[i].prdtid)) {
          let option = { value: data[i].prdtid, label: data[i].prdtname };
          this.showModel.prdtTypeOptions.push(option);
        }
      }
      return this.showModel.prdtTypeOptions;
    },
    /* 重置日期 */
    restimes() {
      this.formModel.frcyl = "Y";
      this.formModel.wkday = "1";
      this.formModel.wkhour = 0;
      this.formModel.wkmin = 0;
      this.formModel.wkmon = 1;
    },
    /* 获取后端手机号码段归属正则 mod by hbj 20200928*/
    getVerifyMobileList() {
      getLst().then((res) => {
        var data = res.data;
        var allreg = "";
        var onereg = ""; // 单个号码格式验证正则 add by hbj 20201119
        for (var i = 0; i < data.length; i++) {
          if (data[i].telecom === "telecom") {
            var dxreg = data[i].phoneset.replace("^", "").replace("$", "");
            this.verify_MobileList.verify_Mobile_DX = new RegExp(
              "\\+?" + dxreg,
              "g"
            );
          } else if (data[i].telecom === "mobile") {
            var ydreg = data[i].phoneset.replace("^", "").replace("$", "");
            this.verify_MobileList.verify_Mobile_YD = new RegExp(
              "\\+?" + ydreg,
              "g"
            );
          } else if (data[i].telecom === "iot") {
            var iotreg = data[i].phoneset.replace("^", "").replace("$", "");
            this.verify_MobileList.verify_Mobile_Iot = new RegExp(
              "\\+?" + iotreg,
              "g"
            );
          } else if (data[i].telecom === "unicom") {
            var ltreg = data[i].phoneset.replace("^", "").replace("$", "");
            this.verify_MobileList.verify_Mobile_LT = new RegExp(
              "\\+?" + ltreg,
              "g"
            );
          }
          // 组合成手机格式验证的正则表达式 add by hbj 20200928
          if (data[i].telecom !== "all") {
            if (allreg != "") {
              onereg += "|" + "(" + data[i].phoneset + ")";
              allreg +=
                "|" + data[i].phoneset.replace("^", "(").replace("$", ")");
            } else {
              onereg += "(" + data[i].phoneset + ")";
              allreg += data[i].phoneset.replace("^", "(").replace("$", ")");
            }
          }
        }
        this.verify_MobileList.verify_MobileAndIot = new RegExp(
          "\\b\\+?" + allreg + "\\b",
          "g"
        );
        this.verify_MobileList.verify_OneMobileAndIot = new RegExp(
          "\\b\\+?" + onereg + "\\b",
          "g"
        );
      });
    },
    /* 二批次-新增检测错误号码 mod by hbj 20201119*/
    errorMobile(arr) {
      var reg = this.verify_MobileList.verify_OneMobileAndIot;
      var result = {
        error: [],
        right: [],
      };
      for (var i = 0; i < arr.length; i++) {
        if (arr[i].search(reg) == -1) {
          result.error.push(arr[i]);
        } else {
          result.right.push(arr[i]);
        }
      }
      return result;
    },
    /* 二批次-新增去除重复号码 add by czd 2020/4/10*/
    checkMobile(arr) {
      var result = [],
        hash = {};
      for (var i = 0, elem; (elem = arr[i]) != null; i++) {
        if (!hash[elem]) {
          hash[elem] = true;
          result.push(elem);
        }
      }
      return result;
    },
    /* 接受号码列表blur事件 */
    blurPhonestrlist() {
      this.phoneListModel.dx = "";
      this.phoneListModel.lt = "";
      this.phoneListModel.yd = "";
      this.phoneListModel.ioT = "";
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      var errorlst = this.formModel.phone.split(/[,，\n]/); //2021.10.21修改增加\n
      var result = this.errorMobile(errorlst);
      if (result.error[0] != "" && result.error.length != 0) {
        errorlst = this.checkMobile(result.error);
        this.$message.error(errorlst.join(",") + "号码格式错误！");
      }
      let mobileList = result.right;
      let mobiles = this.formModel.phone;
      let ydsum = 0,
        ltsum = 0,
        dxsum = 0,
        ioTsum = 0;
      if (mobileList) {
        /*检查是否有重复号码*/
        let repeatMobile = this.checkUniqueMobile(mobileList);
        let showMobiles = mobileList.join(",");
        this.formModel.phone = showMobiles;
        var uniquePhone = this.checkMobile(mobileList);
        if (repeatMobile.length > 0) {
          this.formModel.phone = uniquePhone.join(",");
          // this.$message.error(repeatMobile.join(",") + "号码重复！");
          this.spanShowCount = "";
          this.see = "";
          this.$message.error({
            message: repeatMobile.join(",") + "号码重复！",
            offset: 75,
          });
        } else {
          // 判断非国际号码 mod by hxl 20190910
          let regs = verify_MobileAndIot_RegularExpression;
          let andIotmobileList = mobiles.match(regs);
          if (andIotmobileList) {
            let showMobiles = andIotmobileList.join();
            let ydMobileList = showMobiles.match(
              verify_Mobile_YD_RegularExpression
            ); // mod by zhj 20190215
            if (ydMobileList) {
              ydsum = ydMobileList.length;
              // 移动运营商号码列表 add By dlw at 20181105
              this.phoneListModel.yd = "";
              this.phoneListNum.yd = ydsum;
              this.phoneListModel.yd = ydMobileList.join("\r\n");
            }
            let ltMobileList = showMobiles.match(
              verify_Mobile_LT_RegularExpression
            ); // mod by zhj 20190215
            if (ltMobileList) {
              ltsum = ltMobileList.length;
              // 联通运营商号码列表 add By dlw at 20181105
              this.phoneListModel.lt = "";
              this.phoneListNum.lt = ltsum;
              this.phoneListModel.lt = ltMobileList.join("\r\n");
            }
            let dxMobileList = showMobiles.match(
              verify_Mobile_DX_RegularExpression
            ); // mod by zhj 20190215
            if (dxMobileList) {
              dxsum = dxMobileList.length;
              // 电信运营商号码列表 add By dlw at 20181105
              this.phoneListModel.dx = "";
              this.phoneListNum.dx = dxsum;
              this.phoneListModel.dx = dxMobileList.join("\r\n");
            }
            //let ioTReg = /\+?106\d{10}/g;
            let ioTMobileList = showMobiles.match(
              verify_Mobile_Iot_RegularExpression
            ); // mod by zhj 20190215
            if (ioTMobileList) {
              ioTsum = ioTMobileList.length;
              // 物联网运营商号码列表 add By dlw at 20181105
              this.phoneListModel.ioT = "";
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
      // this.checkContent();
    },
    /* 去除重复号码 */
    checkUniqueMobile(arr) {
      let result = [],
        hash = {};
      for (let i = 0, elem; (elem = arr[i]) != null; i++) {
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
    checkContent() {
      let reg = verify_MobileAndIot_RegularExpression;
      let mobiles = this.formModel.phone;
      let count = mobiles.match(reg);
      count = count === null ? 0 : count.length;
      let contentF = this.formModel.content;
      this.spanShowContent =
        "最多可输入1000个字符，已输入" +
        contentF.length +
        "个字符。（所有号码总计费条数 " +
        this.calcMessageCount(contentF.length, count) +
        "）";
    },
    /* 计算短信的条数 */
    calcMessageCount(length, count) {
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
    phoneOperator() {
      if (!this.formModel.phone) {
        this.phoneListModel = {};
      }
      this.dialog3Visible = true;
    },
    /* 敏感词检查 */
    async checkKeyword() {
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
      }
      // else {
      //   this.$message.error(data.rspmsg);
      // }
    },
    /* 重置form */
    resetForm(formName) {
      this.spanShowCount = "共有号码：0个（移动/广电：0，联通：0，电信：0）"; // 去除物联网卡 add by zhy 20231109
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      this.spanShowContent =
        "最多可输入500个字符，已输入0个字符。（所有号码总计费条数0）";
      this.formModel.custno = "";
      this.formModel.branch = null;
      this.formModel.prdtid = "";
      this.formModel.remark = "";
      this.formModel.phone = "";
      this.formModel.content = "";
      this.showModel.prdtTypeOptions = [];
      this.$refs[formName].resetFields();
    },
    /* 打开通讯录弹框 */
    useAddrLstDialog() {
      this.dialog1Visible = true;
    },
    /* 打开内容模板弹框 */
    useBcontTplDialog() {
      this.dialog2Visible = true;
    },
    /* 接收来自通讯录弹框的号码列表 */
    updatePhoneList(e) {
      this.formModel.phone = this.formModel.phone + "," + e;
      this.blurPhonestrlist();
    },
    /* 打开号码分类模板弹框 */
    usePhonesortDialog() {
      this.dialog4Visible = true;
    },
    /* 接收来自内容模板弹框的模板内容 */
    updateContent(e) {
      this.formModel.content = e;
      //TODO 统计字数
      this.checkContent();
    },
    /* 获取状态码列表 */
    getIntfRspCodeList() {
      var that = this;
      const res = getErrorInfo();
      if (res.rspcode === "00000") {
        var data = res.data;
        for (var i = 0; i < data.length; i++) {
          that.intfRspCodes.push({
            value: data[i].errorcode,
            label: data[i].errormsg,
          });
        }
      }
    },
    //新增业务渠道 add by zhy 20230731
    inchnlList() {
      getlst().then((res) => {
        res.data.forEach((item, index) => {
          item.value = item.bcode;
          item.label = `${item.bcode} - ${item.bcodenm}`;
        });
        this.inchnlLists = res.data;
      });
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
<style>
.branch .vue-treeselect--disabled .vue-treeselect__control {
  background-color: #f5f7fa;
  cursor: not-allowed;
}
.branch .vue-treeselect--disabled .vue-treeselect__single-value {
  color: #c0c4cc;
}
</style>
