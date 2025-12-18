<!-- 定制短信 -->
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
                         :value="item.value"
                         style="width: 320px">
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
                       style="width: 60%;"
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
          <el-form-item label="短信产品"
                        prop="prdtid"
                        v-if="falseShow || (showModel.prdtTypeOptions.length !== 0 && formModel.custno)">
            <el-select v-model="formModel.prdtid"
                       filterable
                       clearable
                       :disabled="falseShow"
                       placeholder="请选择"
                       style="width: 60%;">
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
      <!-- 定制客户 add by zhy 20230629 -->

      <el-form-item required
                    label="导入文件"
                    prop=""
                    ref="filename">
        <el-row>
          <el-col>
            <el-upload class="upload-demo"
                       :action="uploadaction"
                       :data="fileModel"
                       :limit="1"
                       :on-success="uploadSuccess"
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
            <div class=" pull-left" style="width:120px;">
              <span><i class="fa fa-file-excel-o green"></i></span>
              <a download="sndcustsmsTemplate.csv"
                 href="/template/sndcustsmsTemplate.csv"
                 style="font-style:italic;">
                csv&ensp;模板下载
              </a>
            </div>
            <div class=" pull-left" style="width:120px;">
              <span><i class="fa fa-file-text-o green"></i></span>
              <a download="sndcustsmsTemplate.txt"
                 href="/template/sndcustsmsTemplate.txt"
                 style="font-style:italic;">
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
      <el-row>
        <el-form-item>
          <el-checkbox v-model="formModel.tilterow"
                       true-label="1"
                       false-label="0">首行为标题行</el-checkbox>
          <!-- <el-checkbox v-model="
                 formModel.isrepeat"
                       true-label="0"
                       false-label="1">号码去重</el-checkbox> -->
        </el-form-item>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="号码所在列"
                        prop="phonerow">
            csv文件中的第
            <el-select v-model="formModel.phonerow">
              <el-option v-for="item in phonerowOptions"
                         size="small"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
            列
            &nbsp;&nbsp;<span style="color:#ff0000;font-size: 14px;">该列内容为接收用户手机号码,具体详细说明请点击帮助查看</span>
            <i class="el-icon-question"
               style="margin-left: 20px;color: #23c6c8;"></i>
            <!-- <span style="color: #337ab7;cursor: pointer;font-size:14px;"
                  @click="dialog1Visible = true">帮助</span> -->
            <el-popover placement="right-end"
                        title="帮助"
                        width="650"
                        trigger="hover">
              <el-button plain
                         style="border: none;background-color: rgba(255, 255, 255, 0.5);padding: unset;"
                         slot="reference">帮助</el-button>
              <div class="blue">
                <label><span>●</span>&nbsp;&nbsp;汉字、数字和英文都表示1个长度。</label>
              </div>
              <div class="blue">
                <label><span>●</span>&nbsp;&nbsp;发手机一条为70个字。长短信为每条67个字。</label>
              </div>
              <div class="blue">
                <label><span>●</span>&nbsp;&nbsp;点对点短信只支持11位的手机号码。</label>
              </div>
              <div>
                <a href="/sndsmshelp.png"
                   target="_blank">
                  <img src="/sndsmshelp.png"
                       title="点击查看大图"
                       style="width: 592px;height: 494px;" />
                </a>
              </div>
            </el-popover>

          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-form-item label="短信内容"
                      prop="content">
          <el-input id="contentEl"
                    type="textarea"
                    :rows="5"
                    placeholder="【签名】短信内容"
                    ref="content"
                    v-model="formModel.content"
                    @keyup.native="checkContent">
          </el-input>
          <span style="color: #00ba97">{{ spanShowContent }}</span>
          <!--去除长链接转短链接 del by czd 2020/1/4-->
          <!--<span style="margin-left: 20px; color: #FF4949; " v-if="showReplaceLink">已自动转换URL地址</span>
                    <span style="margin-left: 20px; color: #FF4949; " v-else>{{replaceErrMsg}}</span>-->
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
      <el-row>
        <el-form-item label=""
                      prop="insertrow">
          将csv文件中的第
          <el-select v-model="formModel.insertrow">
            <el-option v-for="item in insertrowOptions"
                       size="small"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value">
            </el-option>
          </el-select>
          列
          <el-button type="primary"
                     size="mini"
                     @click="insertintoContent">插入</el-button>
          到短信内容中
        </el-form-item>
      </el-row>
      <el-row>
        <el-form-item>
          <el-button type="danger"
                     @click="checkKeyword">敏感词检查</el-button>
          <el-button type="primary"
                     @click="PrvAndSend">预览并保存</el-button>
          <el-button @click="resetForm('formModel')"> 重置</el-button>
        </el-form-item>
      </el-row>
    </el-form>
    <custompreview-dialog ref="custompreviewDialog"
                          :visible.sync="custprv.dialogVisible"
                          :snddata="custprv.snddata"
                          @dialogClose="resetForm('formModel')">
    </custompreview-dialog>

    <help-dialog :visible.sync="dialog1Visible"></help-dialog>
  </div>
</template>

<script>
import {
  getCustList,
  getPrdtTypeList,
  getPdtShowdata,
  getaddTDcode,
  checkKeyword,
  getAccount
} from "@/api/smssending.js";
import store from "@/store";
import { sndcustomsms_upload } from "@/utils/url";
import custompreviewDialog from "./components/custompreviewDialog";
import helpDialog from "./components/helpDialog";
import { getEntpNoLst } from "@/utils/commonRequests";
import { paramsToFormData } from "@/utils/tools";
import { getlst } from "@/api/Busscode"
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { mapGetters } from "vuex";
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "sndcustomsms",
  components: {
    custompreviewDialog,
    helpDialog,
    Treeselect
  },
  data () {
    return {
      formModel: {
        custno: "",
        prdtid: "",
        content: "",
        // isrepeat: "0",
        tilterow: "0",
        filename: "",
        filesize: '',
        phonerow: "A",
        insertrow: "[(B)]",
        inchnl: 'SMSS', // 系统渠道 add by fqf 20210420
        Branch: null,//发送机构 add by zhy 20230712
        bcode: '',
      },
      PdtShowdata: [], // add by csm 20250225 运行参数定义的数据
      prompt: false, // add by csm 20250225   提示语 若是营销类短信产品则显示
      TDMessage: "", // add by csm 20250225 获取参数中的退订信息
      IsTDMessage: "", // add by csm 20250225
      spanShowMessage: "", // add by csm 20250225
      showModel: {
        custList: [],
        prdtTypeOptions: [],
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
      uploadaction: sndcustomsms_upload,
      phonerowOptions: [
        { value: "A", label: "A" },
        { value: "B", label: "B" },
        { value: "C", label: "C" },
        { value: "D", label: "D" },
        { value: "E", label: "E" },
        { value: "F", label: "F" },
        { value: "G", label: "G" },
        { value: "H", label: "H" },
        { value: "I", label: "I" },
        { value: "J", label: "J" },
        { value: "K", label: "K" },
        { value: "L", label: "L" },
        { value: "M", label: "M" },
        { value: "N", label: "N" },
        { value: "O", label: "O" },
        { value: "P", label: "P" },
        { value: "Q", label: "Q" },
        { value: "R", label: "R" },
        { value: "S", label: "S" },
      ],
      insertrowOptions: [
        { value: "[(A)]", label: "A" },
        { value: "[(B)]", label: "B" },
        { value: "[(C)]", label: "C" },
        { value: "[(D)]", label: "D" },
        { value: "[(E)]", label: "E" },
        { value: "[(F)]", label: "F" },
        { value: "[(G)]", label: "G" },
        { value: "[(H)]", label: "H" },
        { value: "[(I)]", label: "I" },
        { value: "[(J)]", label: "J" },
        { value: "[(K)]", label: "K" },
        { value: "[(L)]", label: "L" },
        { value: "[(M)]", label: "M" },
        { value: "[(N)]", label: "N" },
        { value: "[(O)]", label: "O" },
        { value: "[(P)]", label: "P" },
        { value: "[(Q)]", label: "Q" },
        { value: "[(R)]", label: "R" },
        { value: "[(S)]", label: "S" },
      ],
      spanShowContent: "最多可输入1000个字符，已输入0个字符，计费0条。",
      custprv: {
        snddata: [],
        dialogVisible: false,
      },
      dialog1Visible: false,
      rules: {
        Branch: [
          { required: true, message: "请选择发送机构", trigger: "change" },
        ], //发送机构表单验证 add by zhy 20230629
        custno: [
          { required: true, message: "请选择发送账号", trigger: "change" },
        ],
        prdtid: [
          { required: true, message: "请选择信息产品", trigger: "change" },
        ],
        bcode: [
          { required: true, message: "请选择业务渠道", trigger: "change" },
        ],
        filename: [{ required: true, message: "请上传文件", trigger: "blur" }],
        content: [
          { required: true, message: "请输入短信内容", trigger: "blur" },
          { max: 500, message: "短信内容长度超长", trigger: "blur" },
        ],
      },
      inchnlLists: [],
      fileList: [],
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
              this.showModel.custList.forEach((item, index) => {
                if (item.value == res.data[0].custno) {
                  this.formModel.custno = item.value
                  this.getPrdtTypeList();
                  // this.formModel.prdtid = 'QFDX'
                }
              })
            } else {
              this.formModel.prdtid = ''
              this.$message.error('该机构没有配置关联短信账号')
              this.formModel.custno = ''
            }
          })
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
  async mounted () {
    await this.getCustList();
    await this.getEntpNo();
    if (this.userrole == '02') {
      this.falseShow = true
      this.formModel.Branch = this.agentid
      this.formModel.bcode = 'WDYDX'
    } else {
      this.falseShow = false
    }
    await this.getEntpList();
    await this.inchnlList();
    await this.getPdtShowdata();
    await this.getaddTDcode();
  },
  methods: {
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
    custnoChange (data) {
      // this.formModel.prdtid = "QFDX";
      this.showModel.prdtTypeOptions = [];
      /*判断data的值是否为空，如果不为空获取短信产品单选控件*/
      if (data !== "") {
        this.getPrdtTypeList();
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
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
      })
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
        toastr.error("退订获取失败,请配置运行参数");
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
      //     prdtid: data[i].prdtid,
      //     prdtname: data[i].prdtname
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
    /* 上传成功之后 */
    uploadSuccess (response, file, fileList) {
      this.formModel.filename = response.filename;
      this.formModel.filesize = response.size;
      this.fileList = fileList
      // 文件上传成功后，去除 “请上传文件” 提示 add by czd 2020/5/25
      this.$refs.formModel.validateField('filename');
      if (response.rspmsg != 'Success') {
        this.$message.error(JSON.stringify(response.rspmsg));
      }
    },
    /* 文件上传之前 */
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
    /* 清除文件 */
    onRemove () {
      this.formModel.filename = "";
    },
    /* 统计短信内容字数 */
    checkContent () {
      var contentF = this.formModel.content;
      if (contentF.length <= 0) {
        var smsCnt = 0;
      } else if (contentF.length <= 70) {
        var smsCnt = 1;
      } else {
        var smsCnt = Math.ceil(contentF.length / 67);
      }
      this.spanShowContent =
        "最多可输入1000个字符，已输入" +
        contentF.length +
        "个字符，计费 " +
        smsCnt +
        "条 。"; // 统计计费数 mod by zhj 20190215
    },
    /* 将excel中的序号插入内容中 */
    insertintoContent () {
      let index = this.formModel.insertrow;
      let props = document.getElementById("contentEl");
      const getPositionForTextArea = (ctrl) => {
        let CaretPos = {
          start: 0,
          end: 0,
        };
        if (ctrl.selectionStart) {
          CaretPos.start = ctrl.selectionStart;
        }
        if (ctrl.selectionEnd) {
          CaretPos.end = ctrl.selectionEnd;
        }
        return CaretPos;
      };
      const position = getPositionForTextArea(props); //获取光标位置
      let content = "";
      content =
        this.formModel.content.substr(0, position.start) +
        index +
        this.formModel.content.substr(position.end);
      this.formModel.content = content;
      //设置文本光标位置
      const setCursorPosition = (ctrl, pos) => {
        ctrl.focus();
        ctrl.setSelectionRange(pos, pos);
      };
      setTimeout(() => {
        setCursorPosition(props, position.start + 5);
      }, 0);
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
    resetForm (formName) {
      this.spanShowContent =
        "最多可输入500个字符，已输入0个字符。（所有号码总计费条数0）";
      this.formModel.custno = "";
      this.formModel.prdtid = "";
      this.formModel.phone = "";
      this.formModel.content = "";
      this.formModel.tilterow = "0";
      this.formModel.filename = ''
      this.$refs.upload.clearFiles();
      this.$refs[formName].resetFields();
    },
    /* 预览并发送 */
    PrvAndSend () {
      if (!this.formModel.prdtid) {
        this.$message.error("未选择短信产品");
        return;
      }
      if (!this.formModel.filename) {
        this.$message.error("未上传文件");
        return;
      }
      if (!this.formModel.content) {
        this.$message.error("未填写短信内容");
        return;
      }
      if (!this.formModel.bcode) {
        this.$message.error("未选择业务渠道");
        return;
      }
      if (this.formModel.Branch == 'E0001') {
        this.$message.error('顶级机构E0001不允许发短信')
        return false;
      }
      // 预览展示数据
      if (this.formModel.prdtid == "SYDX") {
        // 如果是商业类型短信则末尾添加上"拒收请回复R"
        this.formModel.content = this.formModel.content.replace(new RegExp(this.TDMessage, "g"), "") + this.IsTDMessage;
      } else {
        this.formModel.content = this.formModel.content;
      }
      this.custprv.snddata = this.formModel;
      this.custprv.dialogVisible = true;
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
.badge {
  background-color: #d1dade;
  color: #5e5e5e;
  font-family: 'Open Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 11px;
  font-weight: 600;
  padding-bottom: 4px;
  padding-left: 6px;
  padding-right: 6px;
  text-shadow: none;
}
.badge-info {
  background-color: #23c6c8;
  color: #ffffff;
  border-radius: 50%;
  padding-top: 1px;
}
</style>
<style>
.pull-right {
  margin-left: 10px;
}
.branch .vue-treeselect--disabled .vue-treeselect__control {
  background-color: #f5f7fa;
  cursor: not-allowed;
}
.branch .vue-treeselect--disabled .vue-treeselect__single-value {
  color: #c0c4cc;
}
</style>
