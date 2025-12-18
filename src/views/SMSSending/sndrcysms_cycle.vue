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
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        style="width: 60%"
                        :disabled="falseShow"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        :class="{ 'disabled': falseShow }"
                        v-model="formModel.Branch" />
            <!-- <el-select v-model="formModel.Branch"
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
                       placeholder="请选择"
                       style="width: 60%"
                       :disabled="falseShow"
                       v-model="formModel.prdtid">
              <el-option v-for="item in showModel.prdtTypeOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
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
      <el-row>
        <!-- //导入文件 -->
        <el-form-item required
                      label="导入文件"
                      prop=""
                      ref="filename">
          <el-row>
            <el-col>
              <el-upload class="upload-demo"
                         :action="uploadaction"
                         :data="fileModel"
                         :on-success="uploadSuccess"
                         :limit="1"
                         :before-upload="beforeUpload"
                         :on-remove="onRemove"
                         :on-exceed="handleExceed"
                         accept=".csv,.txt"
                         ref="upload">
                <el-button size="small" type="primary">点击上传</el-button>
                &nbsp;&nbsp;<span class="el-upload__tip" style="color:#ff0000;font-size: 14px;"> 文件只支持txt及csv文件类型，编码为GBK或UTF8编码，其余编码会导致发送失败，建议下载平台提供的模板文件进行修改上传。</span>
              </el-upload>
            </el-col>
            <!--布局调整 add by hxl 20190517-->
            <el-col>
              <div class="pull-left" style="width:120px;">
                <span><i class="fa fa-file-excel-o green"></i></span>
                <a href="/template/sndbatsmsTemplate.csv"
                   style="font-style:italic">
                  csv 模板下载
                </a>
              </div>
              <div class="pull-left" style="width:120px;">
                <span><i class="fa fa-file-text-o green"></i></span>
                <a download="sndbatsmsTemplate.txt"
                   href="/template/sndbatsmsTemplate.txt"
                   style="font-style:italic">
                  txt &ensp;模板下载
                </a>
              </div>
              <div class=" pull-left">
              <span><i class="fa fa-download green"></i></span>
              <a download="npp.8.6.7.Installer.x64.exe"
                 href="/template/npp.8.6.7.Installer.x64.exe"
                 style="font-style:italic;">
                文本编辑工具下载
              </a>
            </div>
            </el-col>
          </el-row>
        </el-form-item>
      </el-row>

      <el-row>
        <!-- 号码去重位置变更 add by hxl 20190816-->
        <el-col :span="8">
          <el-form-item label=""
                        prop="isrepeat"
                        style="width: 12%; float: left">
            <el-checkbox v-model="formModel.isrepeat"
                         true-label="0"
                         :disabled="falseShow"
                         false-label="1">号码去重
            </el-checkbox>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="每包号码数"
                        prop="fpack"
                        required>
            <el-radio-group v-model="formModel.fpack">
              <el-radio label="0">单条</el-radio>
              <el-radio label="1">1000</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- <el-row :gutter="20">
        <el-col :span="20">
          <el-button type="primary"
                     size="mini"
                     @click="getMyAddr"
                     style="margin-left: 100px; margin-bottom:5px;"
                     icon="fa fa-plus">
            我的通讯录
          </el-button>
        </el-col>
      </el-row> -->
      <!-- <el-row :gutter="20">
        <el-col :span="20">
          <el-form-item label="接收号码"
                        prop="phone"
                        v-if="formModel.phfile==''">
            <el-input :rows="7"
                      placeholder="支持批量粘贴，号码上限：1000。多号码半角逗号分隔。"
                      type="textarea"
                      v-on:blur="blurPhonestrlist"
                      v-model="formModel.phone"></el-input>
            <span style="color:#00ba97">{{spanShowCount}}</span>
          </el-form-item>
        </el-col>
      </el-row> -->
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
                      :disabled="falseShow"
                      @keyup.native="checkContent"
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
      <!-- <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态"
                        prop="state">
            <el-radio-group v-model="formModel.state">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row> -->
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
  </div>
</template>

<script>
import {
  getCustList,
  getPdtShowdata,
  getaddTDcode,
  getPrdtTypeList,
  checkKeyword,
  sndrcysmsAddrcybat,
  getAccount
} from "@/api/smssending.js";
import store from "@/store";
import addrlstDialog from "./components/addrlstDialog";
import bconttplDialog from "./components/bconttplDialog";
import phonelstDialog from "./components/phonelstDialog";
import phonesortDialog from "./components/phonesortDialog";
import { getEntpNoLst } from "@/utils/commonRequests";
import { sndbatsms_upload } from "@/utils/url";
import { paramsToFormData } from "@/utils/tools";
import { getlst } from "@/api/Busscode"
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { mapGetters } from "vuex";
import { getEntpList } from "@/api/account";
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "sndrcysms_cycle",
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
        custno: "",
        content: "",
        prdtid: "",
        // state: "0",
        remark: "",
        rcylbg: "",
        rcyled: "",
        wkmon: "1",
        wkday: "1",
        wkhour: "0",
        wkmin: "0",
        frcyl: "Y", //循环周期 Y-年  M-月初  W-月末  W-周  D-天
        type: "",
        Branch: null, // 发送机构 add by zhy 20230712
        fpack: "1",
        filename: "",
        isrepeat: "0",
        inchnl: "SMSS", // 系统渠道 add by fqf 20210420
        bcode: "",
      },
      uploadaction: sndbatsms_upload,
      PdtShowdata: [], // add by csm 20250226 运行参数定义的数据
      spanShowMessage: '', // add by csm 20250403
      prompt: false, // add by csm 20250226   提示语 若是营销类短信产品则显示
      TDMessage: "", // add by csm 20250226 获取参数中的退订信息
      IsTDMessage: "", // add by csm 20250226
      showModel: {
        linkfile: "",
        entpList: [], // 客户列表 add by zhy 20230629
        prdtTypeOptions: [],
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
        filename: [{ required: true, message: "", trigger: "blur" }],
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
      dialog1Visible: false,
      dialog2Visible: false,
      fileModel: {
        token: store.getters.token,
      },
      inchnlLists: [],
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
  computed: {
    ...mapGetters([
      'userrole', 'agentid'
    ]),
  },
  watch: {
    async 'formModel.Branch' (newValue) {
      if (newValue) {
        if (this.formModel.Branch == 'E0001') {
          this.$message.error('顶级机构E0001不允许发短信')
          return false;
        } else {
          let params = {}
          params.entpid = this.formModel.Branch
          await getAccount(paramsToFormData(params)).then(res => {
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

    // 监视产品的变化 add by csm 20250226
    "formModel.prdtid"(newValue) {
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
  async mounted () {
    this.customerListOptions = [];
    await this.getEntpNo();
    await this.getCustList();
    await this.getPdtShowdata(); // add by csm 20250226
    await this.getaddTDcode();
    if (this.userrole == '02') {
      this.falseShow = true
      this.formModel.Branch = this.agentid
      this.formModel.bcode = 'WDYDX'
    } else {
      this.falseShow = false
    }
    await this.getEntpList();
    await this.inchnlList();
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
      if (this.formModel.prdtid == "") {
        this.$message.error("该用户没有选择短信产品");
        return false;
      }

      /*如果短信账号为空 就报该用户没有选择发送账号*/
      if (this.formModel.custno == "") {
        this.$message.error("该用户没有选择发送账号");
        return false;
      }
      /*如果短信产品为空 就报该用户没有选择短信产品  add by zhl 2017/7/19*/
      // if (this.formModel.prdtid == "") {
      //   this.$message.error("该用户没有选择短信产品");
      //   return false;
      // }
      if (this.formModel.prdtid == "SYDX") {
        // 如果是商业类型短信则末尾添加上"拒收请回复R"
        this.formModel.content = this.formModel.content.replace(new RegExp(this.TDMessage, "g"), "") + this.IsTDMessage;
      } else {
        this.formModel.content = this.formModel.content;
      }
      /*如果文件为空 就报该用户没有导入文件 */
      if (this.formModel.filename == "") {
        this.$message.error("请导入文件");
        return false;
      }
      if (this.formModel.Branch == 'E0001') {
        this.$message.error('顶级机构E0001不允许发短信')
        return false;
      }

      if (this.formModel.fpack === "1") {
        this.formModel.packsize = 1000;
      } else {
        this.formModel.packsize = 1;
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
    /* 获取企业列表 add by zhy 20230629 */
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
    //获取短信账号列表
    async getCustList () {
      await getCustList().then(async (res) => {
        for (let i = 0; i < res.data.length; i++) {
          this.customerListOptions.push({
            value: res.data[i].custno,
            label: `${res.data[i].custno} - ${res.data[i].custname}`,
          });
        }
      });
    },
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
      })
    },

    // 获取其他运行参数中前端产品展示数据 add by csm 20250226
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
    /* 添加退订代码 add by csm 20250226 */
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
      //     value: data[i].prdtid,
      //     label: data[i].prdtname
      //     // label: data[i].prdtname + "(可用条数：" + data[i].validcnt + ")",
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
      // this.blurPhonestrlist();
    },

    //  选择通讯录
    getMyAddr () {
      this.addrlstListOptions = [];
      this.dialog1Visible = true;
      this.getAddrPhoneList();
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
      let params = {}
      params.custno = this.formModel.custno
      params.prdtid = this.formModel.prdtid
      params.filename = this.formModel.filename
      params.filesize = this.formModel.filesize
      params.content = this.formModel.content
      params.isrepeat = this.formModel.isrepeat
      params.packsize = this.formModel.packsize
      params.remark = this.formModel.remark
      params.rcylbg = this.formModel.rcylbg
      params.rcyled = this.formModel.rcyled
      params.frcyl = this.formModel.frcyl
      params.wkmon = this.formModel.wkmon
      params.wkday = this.formModel.wkday
      params.wkhour = this.formModel.wkhour
      params.wkmin = this.formModel.wkmin
      params.inchnl = this.formModel.inchnl
      params.Branch = this.formModel.Branch;
      params.bcode = this.formModel.bcode;
      await sndrcysmsAddrcybat(paramsToFormData(params)).then(
        async (res) => {
          if (res.rspcode === "00000") {
            this.$message.success("保存成功");
            this.resetForm('formModel');
            this.$router.push("/sndbatsms");
          }
          // else {
          //   /* 弹出框提示错误 */
          //   this.$message.error(res.rspmsg);
          // }
        }
      );
    },
    /* 重置form */
    resetForm (formName) {
      this.spanShowCount =
        "共有号码：0个（移动/广电：0，联通：0，电信：0）"; // 去除物联网卡 add by zhy 20231109
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      this.spanShowContent =
        "最多可输入1000个字，已输入0个字。（所有号码总计费条数0）";
      this.showModel.prdtTypeOptions = [];
      this.formModel.filename = "";
      this.$refs.upload.clearFiles();
      this.formModel.isnow = "1";
      this.formModel.custno = "";
      this.formModel.prdtid = "";
      this.formModel.Branch = null;
      this.formModel.remark = "";
      this.formModel.phone = "";
      this.formModel.content = "";
      this.$refs[formName].resetFields();
    },
    handleExceed () {
      this.$message.error("只能上传一个文件");
    },
    /* 统计短信内容字数 */
    checkContent () {
      var contentF = this.formModel.content;
      this.spanShowContent =
        "最多可输入1000个字，已输入" + contentF.length + "个字";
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
    /* 发送账号选择变更事件 */
    custnoChange (data) {
      // this.formModel.prdtid = "QFDX";
      this.showModel.prdtTypeOptions = [];

      /*判断data的值是否为空，如果不为空获取短信产品单选控件*/
      if (data !== "") {
        this.getPrdtTypeList();
      }
    },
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

    /* 文件移除 add by zzw 20190514*/
    onRemove () {
      this.formModel.filename = "";
    },
    /* 文件上传之前 add by zzw 20190514*/
    beforeUpload (file) {
      let index = file.name.lastIndexOf(".");
      let fileType = file.name.substr(index + 1);
      if (fileType !== "xlsx" && fileType !== "xls" && fileType !== "txt" && fileType !== "csv") {
        this.$message.error("只支持txt及csv文件类型");
        return false;
      }

      // if (this.formModel.filename !== "") {
      //   this.$message.error("只能上传一个文件");
      //   return false;
      // }
    },
    /* 上传成功之后 */
    async uploadSuccess (response, file, fileList) {
      this.formModel.filename = response.filename;
      this.formModel.filesize = response.size;
      if (response.rspmsg != "Success") {
        this.$message.error(JSON.stringify(response.rspmsg));
      }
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
