<!-- 循环短信 add by zhy 20230626 -->
<template>
  <div class="app-container">
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             label-width="100px">
      <el-row :gutter="20">
        <el-col :span="10">
          <el-form-item label="发送机构"
                        class="branch"
                        prop="Branch">
            <!-- <el-select v-model="formModel.Branch"
                       filterable
                       placeholder="请选择"
                       style="width: 60%">
              <el-option v-for="item in showModel.entpList"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         style="width: 320px">
              </el-option>
            </el-select> -->
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        style="width: 60%"
                        :disabled="falseShow"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.Branch" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- <el-row :gutter="20">
        <el-col :span="10">
          <el-form-item label="发送账号"
                        prop="custno"
                        v-if="formModel.Branch">
            <el-select @change="custnoChange"
                       class="selector"
                       clearable
                       filterable
                       placeholder="请选择"
                       remote
                       style="width: 60%"
                       v-model="formModel.custno">
              <el-option v-for="item in customerListOptions"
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
          <el-form-item label="短信产品"
                        prop="prdtid"
                        v-if="falseShow || (showModel.prdtTypeOptions.length != 0 && formModel.custno)">
            <el-select clearable
                       filterable
                       :disabled="falseShow"
                       placeholder="请选择"
                       style="width: 60%"
                       v-model="formModel.prdtid">
              <el-option v-for="item in showModel.prdtTypeOptions"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                         style="width: 80">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="10">
          <el-form-item label="业务渠道"
                        prop="bcode">
            <!-- v-if="formModel.custno" -->
            <el-select v-model="formModel.bcode"
                       filterable
                       clearable
                       placeholder="请选择"
                       style="width: 60%">
              <el-option v-for="item in inchnlLists"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="20">
          <el-form-item label="循环周期"
                        prop="frcyl">
            <el-radio-group v-model="formModel.frcyl"
                            @change="frcylChange">
              <el-radio label="Y">年</el-radio>
              <el-radio label="M">月</el-radio>
              <el-radio label="N">月末</el-radio>
              <el-radio label="W">周</el-radio>
              <el-radio label="D">天</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="4">
          <el-form-item label="月"
                        v-if="formModel.frcyl == 'Y'">
            <el-input-number :min="1"
                             :max="12"
                             size="small"
                             v-model="formModel.wkmon"></el-input-number>
          </el-form-item>
        </el-col>
        <el-col :span="4"><el-form-item label="日"
                        v-if="formModel.frcyl == 'Y' || formModel.frcyl == 'M'">
            <el-input-number :min="1"
                             :max="31"
                             size="small"
                             v-model="formModel.wkday"></el-input-number> </el-form-item></el-col>
        <el-col :span="4"><el-form-item label="周"
                        v-if="formModel.frcyl == 'W'">
            <el-select v-model="formModel.wkday"
                       clearable
                       filterable
                       placeholder="请选择">
              <el-option v-for="item in wekdayOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select> </el-form-item></el-col>
        <el-col :span="4"><el-form-item label="时">
            <el-input-number :min="0"
                             :max="23"
                             size="small"
                             v-model="formModel.wkhour"></el-input-number> </el-form-item></el-col>
        <el-col :span="4"><el-form-item label="分">
            <el-input-number :min="0"
                             :max="59"
                             size="small"
                             v-model="formModel.wkmin"></el-input-number> </el-form-item></el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="20">
          <!-- <el-form-item label="起止时间">
            <el-date-picker v-model="daterange"
                            type="daterange"
                            :clearable="false"
                            placeholder="选择日期范围"></el-date-picker>
          </el-form-item> -->
          <el-form-item label="起止时间">
            <!-- 二批次-时间必填 -->
            <el-date-picker :clearable="false"
                            :editable="false"
                            placeholder="选择日期范围"
                            type="daterange"
                            @change="changedaterge"
                            value-format="yyyyMMdd"
                            v-model="daterange">
            </el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="20">
          <el-button type="primary"
                     size="mini"
                     @click="getMyAddr"
                     style="margin-left: 100px; margin-bottom: 5px"
                     icon="fa fa-plus">
            我的通讯录
          </el-button>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="20">
          <el-form-item label="接收号码"
                        prop="phone"
                        v-if="formModel.phfile == ''">
            <el-input :rows="7"
                      placeholder="支持批量粘贴，号码上限：1000。多号码半角逗号分隔。"
                      type="textarea"
                      v-on:blur="blurPhonestrlist"
                      v-model="formModel.phone"></el-input>
            <span style="color: #00ba97">{{ spanShowCount }}</span>
            <a @click="phoneOperator"
               style="color: orange">{{ see }}</a>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col>
          <el-button type="primary"
                     size="mini"
                     style="margin-left: 100px; margin-bottom: 5px; margin-top: -10px"
                     @click="useBcontTplDialog">
            <span class="fa fa-plus"
                  aria-hidden="true">内容模板</span>
          </el-button>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="20">
          <el-form-item label="短信内容"
                        prop="content">
            <el-input :rows="5"
                      placeholder="【签名】短信内容"
                      type="textarea"
                      @keyup.native="checkContent"
                      :disabled="falseShow"
                      v-model="formModel.content"></el-input>
            <span style="color: #00ba97">{{ spanShowContent }}</span>
          </el-form-item>
        </el-col>
      </el-row>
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
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item class="col-md-6 col-sm-6 col-xs-12"
                        label="状态"
                        prop="state">
            <el-radio-group v-model="formModel.state">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注"
                        prop="remark">
            <el-input type="textarea"
                      v-model="formModel.remark"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-form-item>
            <el-button type="danger"
                       @click="checkKeyword">敏感词检查</el-button>
            <el-button @click="submitForm('formModel')"
                       type="primary">保存
            </el-button>
            <el-button @click="resetForm('formModel')"> 清除内容</el-button>
          </el-form-item>
        </el-col>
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
  </div>
</template>

<script>
import {
  getCustList,
  getAddrPhoneList,
  getPdtShowdata,
  getaddTDcode,
  getPrdtTypeList,
  checkKeyword,
  sndrcysms,
  getAccount
} from "@/api/smssending.js";
import { getEntpNo } from "@/api/commonApi";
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
import { getEntpNoLst } from "@/utils/commonRequests";
import { paramsToFormData } from "@/utils/tools";
import { getlst } from "@/api/Busscode"
import { getLst } from "@/api/basicSetting"
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { mapGetters } from "vuex";

export default {
  name: "sndrcysms_detail",
  components: {
    addrlstDialog,
    bconttplDialog,
    phonelstDialog,
    phonesortDialog,
    Treeselect
  },
  data () {
    return {
      formModel: {
        taskno: "",
        custno: "",
        content: "",
        phone: "",
        prdtid: "",
        state: "0",
        lasttime: "",
        cretime: "",
        remark: "",
        rcylbg: "",
        rcyled: "",
        wkmon: "1",
        wkday: "1",
        wkhour: "0",
        wkmin: "0",
        frcyl: "Y", //循环周期 Y-年  M-月初  W-月末  W-周  D-天
        ttlcnt: "",
        sndcnt: "",
        phfile: "",
        defbat: "",
        inchnl: "SMSS", // 系统渠道 add by fqf 20210420
        Branch: null, //发送机构 add by zhy 20230712
        bcode: ""
      },
      PdtShowdata: [], // add by csm 20250225 运行参数定义的数据
      prompt: false, // add by csm 20250225   提示语 若是营销类短信产品则显示
      TDMessage: "", // add by csm 20250225 获取参数中的退订信息
      IsTDMessage: "", // add by csm 20250225
      spanShowMessage: "", // add by syb 20250225
      showModel: {
        entpList: [], // 客户列表 add by zhy 20230629
        prdtTypeOptions: [],  // 短信产品列表
      },
      phoneNum: "",
      spanShowCount: "共有号码：0个（移动/广电：0，联通：0，电信：0）",  // 去除物联网卡 add by zhy 20231109
      spanShowContent:
        "最多可输入1000个字，已输入0个字。（所有号码总计费条数0）",
      rules: {
        Branch: [
          { required: true, message: "请选择发送机构", trigger: "change" },
        ], //发送机构表单验证 add by zhy 20230629
        custno: [
          { required: true, message: "请选择发送账号", trigger: "change" },
        ],
        prdtid: [
          { required: true, message: "请选择短信产品", trigger: "change" },
        ],
        bcode: [
          { required: true, message: "请选择业务渠道", trigger: "change" },
        ],
        phone: [{ required: true, message: "请输入接收号码", trigger: "blur" }],
        content: [
          { required: true, message: "请输入短信内容", trigger: "blur" },
          { max: 1000, message: "短信内容长度超长", trigger: "blur" },
        ],
        remark: [
          { min: 0, max: 80, message: "请输入0~80个字符", trigger: "blur" },
        ],
      },
      addrlstListOptions: [], //add by zj.2018/4/3
      daterange: [],
      customerListOptions: [],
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
      see: "",
      verify_MobileList: {
        //后端返回接入号码正则校验 add by hbj 20201023
        verify_Mobile_Iot: "",
        verify_Mobile_YD: "",
        verify_Mobile_LT: "",
        verify_Mobile_DX: "",
        verify_MobileAndIot: "",
        verify_OneMobileAndIot: "",
      },
      dialog1Visible: false,
      dialog2Visible: false,
      inchnlLists: [],
      dialog3Visible: false,
      datalist: [{
        id: '',
        label: '',
        children: []
      }],
      //如果机构下面没有内容的话去除下拉图标以及样式  add by zhy 20231031
      normalizer: (node) => {
        return {
          id: node.entpid,
          label: node.label,
          children: node.children && node.children.length > 0 ? node.children : 0,
        }
        // return {
        //   children: node.children && node.children.length > 0 ? node.children : 0,
        // }
      },
      falseShow: false
    };
  },
  watch: {
    async 'formModel.Branch' (newValue) {
      if (newValue) {
        if (this.formModel.Branch == 'E0001') {
          this.$message.error('顶级机构E0001不允许发短信')
        } else {
          let params = {}
          params.entpid = this.formModel.Branch
          getAccount(paramsToFormData(params)).then(res => {
            if (res.data.length !== 0) {
              this.customerListOptions.forEach((item, index) => {
                if (item.value == res.data[0].custno) {
                  this.formModel.custno = item.value
                  this.getPrdtTypeList();
                  // this.formModel.prdtid = 'QFDX'
                }
              })
            } else {
              this.$message.error('该机构没有配置关联短信账号')
              this.formModel.prdtid = ''
              this.formModel.custno = ''
            }
          })
        }
      }
    },
    // 监视产品的变化 add by csm 20250225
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
  computed: {
    ...mapGetters([
      'userrole', 'agentid'
    ]),
  },
  async mounted () {
    // this.getPrdtTypeList();
    this.customerListOptions = [];
    this.formModel.taskno = this.$route.query.taskno;
    await this.getEntpNo();
    await this.getCustList();
    if (this.userrole == '02') {
      this.falseShow = true
      this.formModel.Branch = this.agentid
      this.formModel.bcode = 'WDYDX'
    } else {
      this.falseShow = false
    }
    await this.getEntpList();
    await this.inchnlList();
    await this.getPdtShowdata(); // add by csm 20250225
    await this.getaddTDcode();
    await this.getVerifyMobileList();
    // /* 初始化时间 */
    var dateNow = new Date();
    dateNow.setFullYear(new Date().getFullYear() + 1);
    this.formModel.rcylbg = new Date().format("Ymd");
    this.formModel.rcyled = dateNow.format("Ymd");
    /*清空daterange数组    note by zhl*/
    this.daterange = [];
    let data1 = new Date().format("Y-m-d");
    let data2 = dateNow.format("Y-m-d");
    this.daterange.push(new Date(data1.replace(/-/g, "/")));
    /*将结束时间放到定义的daterange数组里   note by zhl*/
    this.daterange.push(new Date(data2.replace(/-/g, "/")));
  },
  methods: {
    /* 提交表单（发送短信） */
    async submitForm (formName) {
      let that = this;
      /* 如果号码数量大于1000不允许提交 add by zhl  2018/7/10 */
      if (this.phoneNum > 1000) {
        this.$message.error("号码数量不能超过1000");
        return false;
      }
      /*如果短信产品为空 就报该用户没有选择短信产品  add by zhl 2017/7/19*/
      // if (this.formModel.prdtid == "") {
      //   this.$message.error("该用户没有选择短信产品");
      //   return false;
      // }
      if (this.formModel.prdtid == "SYDX") {
        // 如果是商业类型短信则末尾添加上"拒收请回复R"
        this.formModel.content = this.formModel.content.replace(new RegExp(this.TDMessage, "g"), "");
      } else {
        this.formModel.content = this.formModel.content;
      }
      if (this.formModel.Branch == 'E0001') {
        this.$message.error('顶级机构E0001不允许发短信')
        return false;
      }
      let params = {};
      params.custno = this.formModel.custno;
      params.msgcont = this.formModel.content;
      const res = await checkKeyword(params);
      if (res.rspcode == "00000") {
        this.$refs[formName].validate(function (valid) {
          if (valid) {
            that.addInfo();
          } else {
            this.$message.error("验证错误");
            return false;
          }
        });
      }
    },
    /* 获取企业列表 */
    async getEntpList () {
      // this.showModel.entpList = await getEntpNoLst();
      await getEntpList().then(res => {
        const matchingItems = []
        for (let index = 0; index < res.data.length; index++) {
          const item = res.data[index]
          if (item.status == '0') {
            if (this.datalist[0].entpid == item.pentpno || !item.pentpno && this.datalist[0].entpid !== item.entpid) {
              item.children = []
              item.id = item.entpid
              item.label = item.entpid + '-' + item.entpname
              this.datalist[0].children.push(item)
            } else {
              matchingItems.push(item)
            }
          }
        }
        for (let index = 0; index < matchingItems.length; index++) {
          const item = matchingItems[index]
          for (let ex = 0; ex < this.datalist[0].children.length; ex++) {
            const el = this.datalist[0].children[ex]
            if (el.entpid == item.pentpno && el.status == '0') {
              item.children = []
              item.id = item.entpid
              item.label = item.entpid + '-' + item.entpname
              el.children.push(item)
            }
          }
        }
      })
    },
    //获取子组件列表
    async getEntpNo () {
      this.showModel.loading = true;
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
        this.showModel.loading = false;
      })
    },
    /* 获取机构列表 add by zhy 20230629 */
    // async getEntpList () {
    //   this.showModel.entpList = await getEntpNoLst();
    // },
    //获取短信账号列表
    async getCustList () {
      await getCustList().then(async (res) => {
        let list = [];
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
      });
    },

    // 获取其他运行参数中前端产品展示数据 add by csm 20250225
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
    /* 添加退订代码 add by csm 20250225 */
    async getaddTDcode() {
      let params = {};
      params.prmtp = "SYS";
      params.prmcode = "TDMessage";
      const res = await getaddTDcode(params);
      if (res.rspcode === "00000") {
        this.TDMessage = res.data[0].prmval;
      } else {
        toastr.error("退订获取失败,请配置运行参数");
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
      /*如果短信产品没有的情况下提示错误 node by zhl on 2018/9/11*/
      if (data.length === 0) {
        this.$message.error("该账号无可用短信产品！");
      }
      // for (let i = 0; i < data.length; i++) {
      //   list.push({
      //     prdtid: data[i].prdtid,
      //     // label: data[i].prdtname + "(可用条数：" + data[i].validcnt + ")",
      //     prdtname: data[i].prdtname
      //   });
      // }
      // this.showModel.prdtTypeOptions = list;
      // return list;
      for (let i = 0; i < data.length; i++) {
        if (this.PdtShowdata.includes(data[i].prdtid)) {
          let option = { value: data[i].prdtid, label: data[i].prdtname };
          this.showModel.prdtTypeOptions.push(option);
        }
      }
      return this.showModel.prdtTypeOptions;
    },

    // 接收来自通讯录弹框的号码列表
    updatePhoneList (e) {
      // this.formModel.phone = this.formModel.phone + "," + e;
      this.formModel.phone = e;
      this.blurPhonestrlist();
    },

    //  选择通讯录
    getMyAddr () {
      this.addrlstListOptions = [];
      this.dialog1Visible = true;
      this.getAddrPhoneList();
    },

    /* 获取通讯录列表*/
    async getAddrPhoneList () {
      await getAddrPhoneList({
        custno: this.formModel.custno,
        isusable: "Y",
        state: "0",
      }).then(async (res) => {
        var data = res.data;
        for (var i = 0; i < data.length; i++) {
          var share = "";
          if (data[i].fshare === "1") share = "(机构共享)";
          else if (data[i].fshare === "2") share = "(他人共享)";
          else share = "";
          var option = { value: data[i].id, label: data[i].addrname + share };
          this.addrlstListOptions.push(option);
        }
      });
    },

    /* 循环周期变更事件 */
    frcylChange (data) {
      /* 初始化时间 */
      var dateNow = new Date();

      // 循环周期变更时初始化年、月、日、时、分 edit by czd 2020/4/21
      if (data == "Y") {
        /*循环周期年份的变更  note by zhl*/
        dateNow.setFullYear(new Date().getFullYear() + 1);
        this.formModel.wkmon = "1";
        this.formModel.wkday = "1";
        this.formModel.wkhour = "0";
        this.formModel.wkmin = "0";
      } else if (data == "M") {
        /*循环周期月初的变更  note by zhl*/
        dateNow.setMonth(new Date().getMonth() + 1);
        this.formModel.wkday = "1";
        this.formModel.wkhour = "0";
        this.formModel.wkmin = "0";
      } else if (data == "N") {
        /*循环周期月末的变更  note by zhl*/
        dateNow.setMonth(new Date().getMonth() + 1);
        this.formModel.wkhour = "0";
        this.formModel.wkmin = "0";
      } else if (data == "W") {
        /*循环周期一周的变更  note by zhl*/
        dateNow.setDate(dateNow.getDate() + 7);
        this.formModel.wkday = "1";
        this.formModel.wkhour = "0";
        this.formModel.wkmin = "0";
      } else if (data == "D") {
        /*循环周期一天的变更  note by zhl*/
        dateNow.setDate(dateNow.getDate() + 1);
        this.formModel.wkhour = "0";
        this.formModel.wkmin = "0";
      }

      const dateObject = new Date(dateNow);
      const dateObject2 = new Date();
      const formattedTime = `${dateObject.getFullYear()}${(
        dateObject.getMonth() + 1
      )
        .toString()
        .padStart(2, "0")}${dateObject.getDate().toString().padStart(2, "0")}`;
      const formattedTime2 = `${dateObject2.getFullYear()}${(
        dateObject2.getMonth() + 1
      )
        .toString()
        .padStart(2, "0")}${dateObject2.getDate().toString().padStart(2, "0")}`;
      this.daterange = [];
      this.daterange[0] = formattedTime2;
      this.daterange[1] = formattedTime;
      this.formModel.rcylbg = formattedTime2;
      this.formModel.rcyled = formattedTime;
    },

    /* 新增信息 */
    async addInfo () {
      /* url选择 */
      var that = this;
      let params = {};
      params.custno = this.formModel.custno;
      params.extrano = this.formModel.extrano;
      params.prdtid = this.formModel.prdtid;
      params.phone = this.formModel.phone;
      params.content = this.formModel.content;
      params.remark = this.formModel.remark;
      params.state = this.formModel.state;
      params.rcylbg = this.formModel.rcylbg;
      params.rcyled = this.formModel.rcyled;
      params.frcyl = this.formModel.frcyl;
      params.wkmon = this.formModel.wkmon;
      params.wkday = this.formModel.wkday;
      params.wkhour = this.formModel.wkhour;
      params.wkmin = this.formModel.wkmin;
      params.inchnl = this.formModel.inchnl;
      params.Branch = this.formModel.Branch;
      params.bcode = that.formModel.bcode;
      await sndrcysms(params).then(async (res) => {
        if (res.rspcode === "00000") {
          this.$message.success("保存成功");
          this.resetForm('formModel')
          this.$router.push("/sndrcysms_add");
        }
        // else {
        //   /* 弹出框提示错误 */
        //   this.$message.error(res.rspmsg);
        // }
      });
    },
    /* 重置form */
    resetForm (formName) {
      this.spanShowCount =
        "共有号码：0个（移动/广电：0，联通：0，电信：0）"; // 去除物联网卡 add by zhy 20231109
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      this.spanShowContent =
        "最多可输入1000个字，已输入0个字。（所有号码总计费条数0）";
      this.showModel.prdtTypeOptions = [];
      this.formModel.Branch = null;
      this.$refs[formName].resetFields();
    },
    /* 获取后端手机号码段归属正则 mod by hbj 20200928*/
    getVerifyMobileList () {
      getLst().then(res => {
        var data = res.data;
        var allreg = '';
        var onereg = ''; // 单个号码格式验证正则 add by hbj 20201119
        for (var i = 0; i < data.length; i++) {
          if (data[i].telecom === 'telecom') {
            var dxreg = data[i].phoneset.replace("^", "").replace("$", "")
            this.verify_MobileList.verify_Mobile_DX = new RegExp("\\+?" + dxreg, "g");
          } else if (data[i].telecom === 'mobile') {
            var ydreg = data[i].phoneset.replace("^", "").replace("$", "")
            this.verify_MobileList.verify_Mobile_YD = new RegExp("\\+?" + ydreg, "g");
          } else if (data[i].telecom === 'iot') {
            var iotreg = data[i].phoneset.replace("^", "").replace("$", "")
            this.verify_MobileList.verify_Mobile_Iot = new RegExp("\\+?" + iotreg, "g");
          } else if (data[i].telecom === 'unicom') {
            var ltreg = data[i].phoneset.replace("^", "").replace("$", "")
            this.verify_MobileList.verify_Mobile_LT = new RegExp("\\+?" + ltreg, "g");
          }
          // 组合成手机格式验证的正则表达式 add by hbj 20200928
          if (data[i].telecom !== 'all') {
            if (allreg != '') {
              onereg += '|' + "(" + data[i].phoneset + ")";
              allreg += '|' + data[i].phoneset.replace("^", "(").replace("$", ")");
            } else {
              onereg += "(" + data[i].phoneset + ")";
              allreg += data[i].phoneset.replace("^", "(").replace("$", ")");
            }
          }
        }
        this.verify_MobileList.verify_MobileAndIot = new RegExp("\\b\\+?" + allreg + "\\b", "g");
        this.verify_MobileList.verify_OneMobileAndIot = new RegExp("\\b\\+?" + onereg + "\\b", "g");
      })
    },
    /* 二批次-新增检测错误号码 mod by hbj 20201119*/
    errorMobile (arr) {
      var reg = this.verify_MobileList.verify_OneMobileAndIot;
      var result = {
        'error': [],
        'right': []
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
    checkMobile (arr) {
      var result = [], hash = {};
      for (var i = 0, elem; (elem = arr[i]) != null; i++) {
        if (!hash[elem]) {
          hash[elem] = true;
          result.push(elem);
        }
      }
      return result;
    },
    /*接收号码列表*/
    blurPhonestrlist () {
      this.phoneListModel.dx = '';
      this.phoneListModel.lt = '';
      this.phoneListModel.yd = '';
      this.phoneListModel.ioT = '';
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      // 适应号码包括国际 mod by hxl 20190910
      // let reg = verify_MobileAndIot_RegularExpression;
      let mobiles = this.formModel.phone;
      var errorlst = this.formModel.phone.split(/[,，\n]/); //2021.10.21修改增加\n
      var result = this.errorMobile(errorlst);
      if (result.error[0] != '' && result.error.length != 0) {
        errorlst = this.checkMobile(result.error);
        this.$message.error(errorlst.join(",") + "号码格式错误！");
      }
      let mobileList = result.right;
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
          this.spanShowCount = "";
          this.see = "";
          // this.$message.error(repeatMobile.join(",") + "号码重复！");
          this.$message.error({
            message: repeatMobile.join(",") + "号码重复！",
            offset: 75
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
              this.phoneListModel.yd = '';
              this.phoneListNum.yd = ydsum;
              this.phoneListModel.yd = ydMobileList.join("\r\n");
            }
            let ltMobileList = showMobiles.match(
              verify_Mobile_LT_RegularExpression
            ); // mod by zhj 20190215
            if (ltMobileList) {
              ltsum = ltMobileList.length;
              // 联通运营商号码列表 add By dlw at 20181105
              this.phoneListModel.lt = '';
              this.phoneListNum.lt = ltsum;
              this.phoneListModel.lt = ltMobileList.join("\r\n");
            }
            let dxMobileList = showMobiles.match(
              verify_Mobile_DX_RegularExpression
            ); // mod by zhj 20190215
            if (dxMobileList) {
              dxsum = dxMobileList.length;
              // 电信运营商号码列表 add By dlw at 20181105
              this.phoneListModel.dx = '';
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
              this.phoneListModel.ioT = '';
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
    //二批次-去除重复号码 改 检测重复号码
    /* 检测重复号码 */
    checkUniqueMobile (arr) {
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
    checkContent () {
      var reg = this.verify_MobileList.verify_MobileAndIot;
      var mobiles = this.formModel.phone;
      var count = mobiles.match(reg);
      count = count === null ? 0 : count.length;
      var contentF = this.formModel.content;
      this.spanShowContent =
        "最多可输入1000个字，已输入" +
        contentF.length +
        "个字。（所有号码总计费条数 " +
        this.calcMessageCount(contentF.length, count) +
        "）";
    },
    /* 计算短信的条数 */
    calcMessageCount (length, count) {
      if (length <= 70) {
        return 1 * count;
      } else {
        return Math.ceil(length / 67) * count;
      }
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
      }
    },
    /* 发送账号选择变更事件 */
    // custnoChange (data) {
    //   this.formModel.prdtid = "QFDX";
    //   this.showModel.prdtTypeOptions = [];

    //   /*判断data的值是否为空，如果不为空获取短信产品单选控件*/
    //   if (data !== "") {
    //     this.getPrdtTypeList();
    //   }
    // },
    /* 打开内容模板弹框 */
    useBcontTplDialog () {
      this.dialog2Visible = true;
    },
    /* 接收来自内容模板弹框的模板内容 */
    updateContent (e) {
      this.formModel.content = e;
      //TODO 统计字数
      this.checkContent();
    },
    //新增业务渠道 add by zhy 20230731
    inchnlList () {
      getlst().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.bcode
          item.label = `${item.bcode} - ${item.bcodenm}`
        })
        this.inchnlLists = res.data
      })
    },
    //改变时间
    changedaterge () {
      this.formModel.rcylbg = this.daterange[0]
      this.formModel.rcyled = this.daterange[1]
    },
    /* 进入运营商归属列表框 add By dlw at 20181105 */
    phoneOperator () {
      if (!this.formModel.phone) {
        this.phoneListModel = {};
      }
      this.dialog3Visible = true;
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
