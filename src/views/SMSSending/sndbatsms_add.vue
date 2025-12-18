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
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        style="width: 60%"
                        :disabled="falseShow"
                        noOptionsText="没有数据"
                        :class="{ 'disabled': falseShow }"
                        noResultsText="没有搜索结果"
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
      <el-row :gutter="20">
        <el-col :span="10">
          <el-form-item label="短信产品"
                        prop="prdtid"
                        v-if="falseShow || (showModel.prdtTypeOptions.length != 0 && formModel.custno)">
            <el-select v-model="formModel.prdtid"
                       filterable
                       clearable
                       :disabled="falseShow"
                       style="width: 60%"
                       placeholder="请选择">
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
      <el-row>
        <el-form-item label="是否立即发送"
                      prop="">
          <el-radio-group v-model="formModel.isnow"
                          @change="restimes">
            <el-radio label="1">是</el-radio>
            <el-radio label="0">否</el-radio>
            <!-- <el-radio label="3">定时发送</el-radio> -->
          </el-radio-group>
        </el-form-item>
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
                         :before-upload="beforeUpload"
                         :on-remove="onRemove"
                         :limit="1"
                         :on-exceed="handleExceed"
                         accept=".csv,.txt"
                         ref="upload">
                <el-button size="small" type="primary">点击上传</el-button>
                &nbsp;&nbsp;<span class="el-upload__tip" style="color:#ff0000;font-size: 14px;"> 文件只支持txt及csv文件类型，编码为GBK或UTF8编码，其余编码会导致发送失败，建议下载平台提供的模板文件进行修改上传。</span>
              </el-upload>
            </el-col>
            <!--布局调整 add by hxl 20190517-->
            <el-col>
              <div class=" pull-left" style="width:120px;">
                <span><i class="fa fa-file-excel-o green"></i></span>
                <a href="/template/sndbatsmsTemplate.csv"
                   style="font-style:italic">
                  csv 模板下载
                </a>
              </div>
              <div class=" pull-left" style="width:120px;">
                <span><i class="fa fa-file-text-o green"></i></span>
                <a download="sndbatsmsTemplate.txt"
                   href="/template/sndbatsmsTemplate.txt"
                   style="font-style:italic">
                  txt 模板下载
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
                    :disabled="falseShow"
                    placeholder="【签名】信息内容"
                    v-model="formModel.content"
                    @keyup.native="checkContent">
          </el-input>
          <span style="color: #00ba97">{{ spanShowContent }}</span>
        </el-form-item>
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
      <el-row v-if="formModel.isnow == '3'">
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
                     @click="submitForm('formModel')">保存</el-button>
          <el-button @click="resetForm('formModel')"> 重置 </el-button>
        </el-form-item>
      </el-row>
    </el-form>
    <!--    <addrlst-dialog-->
    <!--      ref="addrlstDialog"-->
    <!--      :visible.sync="dialog1Visible"-->
    <!--      @phonelistchange="updatePhoneList"-->
    <!--    ></addrlst-dialog>-->
    <bconttpl-dialog ref="bconttplDialog"
                     :visible.sync="dialog2Visible"
                     @contentchange="updateContent"></bconttpl-dialog>
    <!--    <phonesort-dialog-->
    <!--      ref="phonesortDialog"-->
    <!--      :visible.sync="dialog4Visible"-->
    <!--    ></phonesort-dialog>-->
  </div>
</template>

<script>
import {
  getCustList,
  getPdtShowdata,
  getaddTDcode,
  getPrdtTypeList,
  checkKeyword,
  getErrorInfo,
  sndbatsmsAddinfo,
  sndrcysmsAddrcybat,
  getAccount
} from "@/api/smssending.js";
import {
  verify_MobileAndIot_RegularExpression,
} from "@/utils/tools";
import store from "@/store";
import addrlstDialog from "./components/addrlstDialog";
import bconttplDialog from "./components/bconttplDialog";
import phonelstDialog from "./components/phonelstDialog";
import phonesortDialog from "./components/phonesortDialog";
import { sndbatsms_upload } from "@/utils/url";
import { paramsToFormData } from "@/utils/tools";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getlst } from "@/api/Busscode"
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { mapGetters } from "vuex";
import { getEntpList } from "@/api/account";
import { getEntpNo } from "@/api/commonApi";

export default {
  name: "sndbatsms_add",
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
        custno: "", //短信账号
        isnow: "1", //是否立即发送
        frcyl: "Y", //循环周期
        wkmon: "1",
        wkday: "1",
        fpack: "1",
        wkhour: "0",
        wkmin: "0",
        phone: "", //手机号码
        filename: "",
        filesize: "",
        content: "", //短信内容
        remark: "", //备注
        prdtid: "", //信息产品
        isrepeat: "0",
        Branch: null, // 发送机构 add by zhy 20230712
        ischknum: "0", //TODO 不知道有什么用，但是要作为判断依据
        packsize: "1000",
        inchnl: "SMSS", // 系统渠道 add by fqf 20210420
        bcode: "",
      },
      inchnlLists: [],
      PdtShowdata: [], // add by csm 20250226 运行参数定义的数据
      prompt: false, // add by csm 20250226   提示语 若是营销类短信产品则显示
      TDMessage: "", // add by csm 20250226 获取参数中的退订信息
      spanShowMessage: '', // add by csm 20250403
      IsTDMessage: "", // add by csm 20250226
      showModel: {
        custList: [], // 短信账号列表
        prdtTypeOptions: [], // 短信产品列表
        entpList: [], // 客户列表 add by zhy 20230629
      },
      fileModel: {
        token: store.getters.token,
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
      spanShowContent:
        "最多可输入1000个字符，已输入0个字符。（所有号码总计费条数0）",
      see: "",
      uploadaction: sndbatsms_upload,
      rules: {
        Branch: [
          { required: true, message: "请选择发送机构", trigger: "change" },
        ], //发送机构表单验证 add by zhy 20230629
        prdtid: [
          { required: true, message: "请选择短信产品", trigger: "change" },
        ],
        bcode: [
          { required: true, message: "请选择业务渠道", trigger: "change" },
        ],
        custno: [
          { required: true, message: "请选择发送账号", trigger: "change" },
        ],
        content: [
          { required: true, message: "请输入短信内容", trigger: "blur" },
          { max: 500, message: "短信内容长度超长", trigger: "blur" },
        ],

        filename: [{ required: true, message: "", trigger: "blur" }],
        packsize: [
          { pattern: /^\d+$/, message: "请输入整数", trigger: "blur" },
        ],
        ischknum: [
          {
            required: true,
            message: "请选择是否进行严格地号码检查",
            trigger: "blur",
          },
        ],
      },
      dialog1Visible: false,
      dialog2Visible: false,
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
  async mounted () {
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
  },
  watch: {
    'formModel.Branch' (newValue) {
      if (newValue) {
        if (this.formModel.Branch == 'E0001') {
          this.$message.error('顶级机构E0001不允许发短信')
          return false;
        } else {
          let params = {}
          params.entpid = this.formModel.Branch
          getAccount(paramsToFormData(params)).then(res => {
            if (res.data.length !== 0) {
              this.showModel.custList.forEach((item, index) => {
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
  methods: {
    // 提交表单
    submitForm (formName) {
      var that = this;
      that.$refs[formName].validate(function (valid) {
        if (valid) {
          /*如果短信产品为空 就报该用户没有选择短信产品  add by zhl 2017/7/19*/
          if (that.formModel.filename == "") {
            that.$message.error("请上传文件");
            return false;
          }
          // if (that.formModel.prdtid == "") {
          //   that.$message.error("该用户没有选择短信产品");
          //   return false;
          // }
          if (that.formModel.prdtid == "SYDX") {
            // 如果是商业类型短信则末尾添加上"拒收请回复R"
            that.formModel.content = that.formModel.content.replace(new RegExp(that.TDMessage, "g"), "") + that.IsTDMessage;
          } else {
            that.formModel.content = that.formModel.content;
          }
          if (that.formModel.Branch == 'E0001') {
            that.$message.error('顶级机构E0001不允许发短信')
            return false;
          }
          let params = {};
          params.custno = that.formModel.custno;
          params.msgcont = that.formModel.content;
          checkKeyword(params).then(async (res) => {
            if (res.rspcode == "00000") {
              that.addNew(formName);
            }
          });
        } else {
          /* 测试 */
          that.$message.error("验证错误");
          return false;
        }
      });
    },
    /* 敏感词通过 add by gdc  2019/12/16 */
    async addNew (formName) {
      var that = this;
      that.$refs[formName].validate(function (valid) {
        if (valid) {
          that
            .$confirm("您确定给文件中的号码发送短信吗？", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            })
            .then(async () => {
              that.isShowBtn = false;
              that.loading = true;
              /*每包号码数转换*/
              if (that.formModel.fpack === "1") {
                that.formModel.packsize = 1000;
              } else {
                that.formModel.packsize = 1;
              }
              let params = {};
              params.custno = that.formModel.custno;
              params.prdtid = that.formModel.prdtid;
              params.filename = that.formModel.filename;
              params.filesize = that.formModel.filesize;
              params.content = that.formModel.content;
              params.isnow = that.formModel.isnow;
              params.isrepeat = that.formModel.isrepeat;
              params.packsize = that.formModel.packsize;
              params.remark = that.formModel.remark;
              params.ischknum = that.formModel.ischknum;
              params.inchnl = that.formModel.inchnl;
              params.Branch = that.formModel.Branch;
              params.bcode = that.formModel.bcode;
              await sndbatsmsAddinfo(paramsToFormData(params)).then(
                async (res) => {
                  if (res.rspcode === "00000") {
                    that.$message.success("保存成功");
                    setTimeout(function () {
                      that.resetForm('formModel')
                      that.$router.push("/sndbatsms");
                    }, 3000);
                  }
                  // else {
                  //   /* 弹出框提示错误 */
                  //   that.$message.error(res.rspmsg);
                  //   that.isShowBtn = true;
                  // }
                }
              );
              that.loading = false;
            })
            .catch(function () { });
        } else {
          /* 测试 */
          that.$message.error("验证错误");
          return false;
        }
      });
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

    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
      })
    },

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
    /* 重置日期 */
    restimes () {
      if (this.formModel.isnow == "3") {
        this.formModel.frcyl = "Y";
        this.formModel.wkday = "1";
        this.formModel.wkhour = 0;
        this.formModel.wkmin = 0;
        this.formModel.wkmon = 1;
      }
    },
    /* 统计短信内容字数 */
    checkContent () {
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
    calcMessageCount (length, count) {
      if (length <= 0) {
        // mod by zhj 20190215
        return 0;
      } else if (length <= 70) {
        return 1 * count;
      } else {
        return Math.ceil(length / 67) * count;
      }
    },
    /* 敏感词检查 */
    async checkKeyword () {
      if (!this.formModel.custno) {
        this.$message.error("请选择发送账号");
        return;
      }
      if (!this.formModel.prdtid) {
        this.$message.error("请选择短信产品");
        return;
      }
      // /*如果文件为空 就报该用户没有导入文件 */
      // if (this.formModel.filename == "") {
      //   this.$message.error("请导入文件");
      //   return false;
      // }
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
    resetForm (formName) {
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      this.spanShowContent =
        "最多可输入1000个字符，已输入0个字符。（所有号码总计费条数0）";
      this.showModel.prdtTypeOptions = [];
      this.formModel.Branch = null;
      this.$refs.upload.clearFiles();
      this.formModel.filename = "";
      this.formModel.isnow = "1";
      this.formModel.custno = "";
      this.formModel.prdtid = "";
      this.formModel.remark = "";
      this.formModel.phone = "";
      this.formModel.content = "";
      this.$refs[formName].resetFields();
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

    /* 上传成功之后 */
    async uploadSuccess (response, file, fileList) {
      this.formModel.filename = response.filename;
      this.formModel.filesize = response.size;
      if (response.rspmsg != "Success") {
        this.$message.error(JSON.stringify(response.rspmsg));
      }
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
    handleExceed () {
      this.$message.error("只能上传一个文件");
    },
    /* 文件移除 add by zzw 20190514*/
    onRemove () {
      this.formModel.filename = "";
    },

    /* 批量短信定时发送 */
    async addrcybat () {
      let params = {};
      for (let p in this.formModel) {
        if (this.formModel[p]) {
          params[p] = this.formModel[p];
        }
      }
      const res = await sndrcysmsAddrcybat(paramsToFormData(params));
      if (res.rspcode === "00000") {
        if (res.errPhCnt !== 0 && this.formModel.ischknum == 0) {
          this.$message.success("保存成功");
          this.$router.push("/sndbatsms");
        }
        this.resetForm("formModel");
      } else {
        var errorTips = res.rspmsg;
        var errorCode = errorTips.match(/([^\[\]]+)(?=\])/g); // 获取错误编码
        if (errorCode) {
          const res = await getErrorInfo(errorCode[0]);
          if (res.rspcode == "00000") {
            // 判断数据是否返还空值 add by hxl 20190513
            if (res.data.length !== 0) {
              errorTips = errorTips + "<br>(" + res.data[0].errormsg + ")";
            }
            /* 弹出框提示错误 */
            this.$message.error(errorTips);
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
        }
        // else {
        //   this.$message.error(res.rspmsg);
        // }
      }
    },

    /* 批量短信立即发送 */
    async sndbatsmsAddinfoNow () {
      let params = {};
      for (let p in this.formModel) {
        if (this.formModel[p]) {
          params[p] = this.formModel[p];
        }
      }
      const res = await sndbatsmsAddinfo(paramsToFormData(params));
      if (res.rspcode === "00000") {
        if (res.errPhCnt !== 0 && this.formModel.ischknum == 0) {
          this.$message.success("保存成功");
          this.$router.push("/sndbatsms");
        }
        this.resetForm("formModel");
      } else {
        var errorTips = res.rspmsg;
        var errorCode = errorTips.match(/([^\[\]]+)(?=\])/g); // 获取错误编码
        if (errorCode) {
          const res = await getErrorInfo(errorCode[0]);
          if (res.rspcode == "00000") {
            // 判断数据是否返还空值 add by hxl 20190513
            if (res.data.length !== 0) {
              errorTips = errorTips + "<br>(" + res.data[0].errormsg + ")";
            }
            /* 弹出框提示错误 */
            this.$message.error(errorTips);
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
        }
        // else {
        //   this.$message.error(res.rspmsg);
        // }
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
    }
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
