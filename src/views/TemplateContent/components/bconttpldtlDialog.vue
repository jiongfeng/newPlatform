<template>
  <div>
    <el-dialog :title="this.type === 'add' ? '新增模板内容' : '编辑模板内容'"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
               width="55%"
               top="10vh">
      <el-form :model="formModel"
               :rules="rules"
               ref="formModel"
               style="overflow-y:auto;height: 600px;overflow-x: hidden;"
               v-loading="loading"
               label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="模板编号"
                          prop="tplno">
              <el-input v-model="formModel.tplno"
                        size="small"
                        style="width: 80%"
                        :disabled="this.type == 'update'"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务渠道"
                          prop="bcode">
              <el-select v-model="formModel.bcode"
                         filterable
                         clearable
                         size="small"
                         placeholder="请选择"
                         style="width: 80%">
                <el-option v-for="item in inchnlLists"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12">
            <el-form-item label="归属账号"
                          prop="custno">
              <el-select v-model="formModel.custno"
                         clearable
                         size="small"
                         placeholder="请选择"
                         :disabled="this.type == 'update'"
                         style="width: 80%">
                <el-option v-for="item in customerListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="系统渠道"
                          required>
              <el-select clearable
                         filterable
                         size="small"
                         placeholder="请选择"
                         style="width:80%;"
                         v-model="formModel.inchnl">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in showModel.minChnlListOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="模板类型"
                          required
                          v-if="agentid == 'E0001'">
              <el-select clearable
                         filterable
                         size="small"
                         placeholder="请选择"
                         style="width:80%;"
                         v-model="formModel.tplctry">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in qryHisMtJnlLst">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="模板类型"
                          required
                          v-else>
              <el-select clearable
                         filterable
                         size="small"
                         placeholder="请选择"
                         style="width:80%;"
                         v-model="formModel.tplctry">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in qryHisMtJnlLsts">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品代码"
                          required>
              <el-select clearable
                         filterable
                         size="small"
                         placeholder="请选择"
                         style="width:80%;"
                         v-model="formModel.prdtid">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in showModel.prdtTypeOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="模板名称"
                          prop="tplnm"
                          required>
              <el-input v-model="formModel.tplnm"
                        size="small"
                        style="width: 92%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备案内容"
                          prop="example">
              <!-- 修改change事件 edit by sys 20201010 -->
              <el-input type="textarea"
                        :autosize="{ minRows: 2, maxRows: 5 }"
                        v-model="formModel.example"
                        icon="search"
                        size="small"
                        style="width: 92%"
                        @change="$refs['conttpl'].$emit('el.form.change')">
              </el-input>
              &nbsp;<i class="fa fa-check-circle"
                 v-show="showModel.showCheck"
                 style="color: #69aa46"></i> 
              <br><span v-show="prompt" style="color:#ff0000">{{ spanShowMessage }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="模板内容"
                          prop="conttpl"
                          ref="conttpl">
              <el-input id="contentEl"
                        ref="content"
                        size="small"
                        type="textarea"
                        :autosize="{ minRows: 2, maxRows: 5 }"
                        style="width: 92%"
                        v-model="showModel.showconttpl"></el-input>
              <br><span v-show="prompt" style="color:#ff0000">{{ spanShowMessage }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="模板签名控制"
                          prop="ftpl">
              <el-radio-group v-model="formModel.ftpl"
                              disabled>
                <el-radio label="0">模板内容不包含签名，短信去除签名后匹配</el-radio>
                <el-radio label="1">模板内容包含签名，全内容匹配</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="可选参数"
                          style="margin-bottom: 10px">
              <el-row>
                <el-col :span="6"
                        v-for="(item, index) in tplPrmOptions"
                        :key="index">
                  <el-tooltip effect="dark"
                              placement="top"
                              :open-delay="1000">
                    <el-button style="width: 80%;margin-bottom: 5px;"
                               @click="addTag(item.name)">
                      <!-- {{ item.name }} -->
                      {{ item.name.substring(0, 10) }}
                    </el-button>
                    <div slot="content">变量代码:{{ item.code }}</div>
                    <div slot="content">备注:{{ item.code }}</div>
                  </el-tooltip>
                  <el-tooltip class="item"
                              effect="dark"
                              :content="item.name"
                              placement="right">
                    <i class="el-icon-more-outline"
                       v-show="item.name.length > 10"></i>
                  </el-tooltip>
                  <!-- <el-button style="width: 80%"
                             @click="addTag(item.name)">
                    {{ item.name }}
                  </el-button> -->
                </el-col>
              </el-row>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row :gutter="20">
          <el-form-item>
            <i :class="flagClass"
               aria-hidden="true"
               style="cursor: pointer"
               :title="
                flag
                  ? '点击隐藏正则表达式和参数列表'
                  : '点击显示正则表达式和参数列表'
              "
               @click="flag = !flag"></i></el-form-item>
        </el-row> -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="正则表达式"
                          prop="exprtpl">
              <el-input type="textarea"
                        :autosize="{ minRows: 2, maxRows: 5 }"
                        style="width: 92%"
                        v-model="formModel.exprtpl"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="参数列表"
                          prop="prmlist">
              <el-input type="textarea"
                        v-model="showModel.showprmlist"
                        style="width: 92%"
                        disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注"
                          prop="remark">
              <el-input type="textarea"
                        v-model="formModel.remark"
                        style="width: 92%"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item>
              <el-col :span="22"
                      style="background-color: #f3f3f3">
                <span style="color: red">1."保存"按钮仅当备案内容与模板内容匹配时生效，注意检查变量</span><br />
                <span style="color: red">2.工作时间：周一至周五 9：00~17：00（法定节日除外）</span><br />
                <span style="color: red">3.审核周期：预计2小时完成审核，联系客服。</span>
              </el-col>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20"
                style="text-align: right">
          <!-- 底下的按钮 -->
          <el-col :span="22">
            <el-button type="danger"
                       @click="checkKeyword">敏感词检查</el-button>
            <el-button @click="resets('formModel')"
                       v-if="this.type == 'add'">重置</el-button>
            <el-button type="primary"
                       @click="submitForm('formModel')"
                       v-if="showModel.btnSaveDisabled"
                       disabled>保存
            </el-button>
            <el-button type="primary"
                       @click="submitForm('formModel')"
                       v-else>保存</el-button>
            <el-button @click="close">
              关闭
            </el-button>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import {
  getTplPrmList,
  getbconttpldtl,
  checkkeyword,
  addInfo,
  updateInfo,
} from "@/api/TemplateContent/bconttpl";
import { getPrdtTypeList, getPdtShowdata } from "@/api/smssending.js";
import { getCustNoList } from "@/utils/commonRequests";
import { getinchList } from "@/api/commonApi";
import { getlst } from "@/api/Busscode";
import { mapGetters } from "vuex";

export default {
  name: "bconttpldtl-dialog",
  components: {
  },
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    type: {
      type: String,
      default () {
        return "";
      },
    },
    id: {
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
        await this.$nextTick(async () => {
          await this.resets("formModel");
        });
        this.formModel.type = this.type;
        await this.getinchList()
        if (this.type != 'add') {
          this.formModel.id = this.id;
        }
        if (this.type != "add") {
          await this.getInfo();
        }
      }
    },
    //模板内容变化
    async "showModel.showconttpl" (value) {
      // 一、更改其他参数
      /*检查如果内容含有【】签名，模板签名控制则自动选择包含签名项*/
      if (/^(【(\S{1,20})】)|(【(\S{1,20})】)$/.test(value)) {
        // edit by wcy 20220803
        this.formModel.ftpl = "1";
      } else {
        this.formModel.ftpl = "0";
      }

      let regex = /\{\{(.| )+?\}}/g;
      let showContTplList = value.match(regex);
      let contTpl = value;
      let exprTpl = this.escapedChar(value); //正则表达式
      let prmList = ""; //参数列表
      let showPrmList = ""; //显示的惨呼列表
      if (showContTplList) {
        for (let i = 0; i < showContTplList.length; i++) {
          let paramName = showContTplList[i]
            .replace("{{", "")
            .replace("}}", "");
          //1.获取名称对应的Code
          let comCode = this.getPrmCodeByName(paramName);
          let expr = this.getPrmExprByName(paramName);
          if (comCode) {
            let code = comCode;
            //2.隐藏内容变化
            contTpl = contTpl.replace(
              showContTplList[i],
              "{{" + comCode + "}}"
            );
            //3.正则表达式变化
            exprTpl = exprTpl.replace(this.escapedChar(showContTplList[i]), expr);
            //4.隐藏参数列表变化
            if (prmList == "") {
              prmList = code;
            } else {
              prmList = prmList + "," + code;
            }
            //5.参数列表变化
            if (showPrmList == "") {
              showPrmList = showContTplList[i]
                .replace("{{", "")
                .replace("}}", "");
            } else {
              showPrmList =
                showPrmList +
                "," +
                showContTplList[i].replace("{{", "").replace("}}", "");
            }
          }
        }
      }
      this.formModel.conttpl = contTpl;
      this.formModel.exprtpl = "^" + exprTpl + "$";
      this.formModel.prmlist = "," + prmList + ",";
      this.showModel.showprmlist = showPrmList;

      // 二、验证备案内容
      this.$refs["conttpl"].$emit("el.form.change");
    },
    // 监视产品的变化 add by csm 20240426
    async "formModel.prdtid"(newValue) {
      if (newValue) {
        this.prompt = newValue == "SYDX" ? true : false;
        if (this.prompt) {
          this.IsTDMessage = this.TDMessage;
          this.spanShowMessage =
            "SYDX-商业性短信（宣传营销类）的短信末尾自动添加拒收请回复R。";
        }
      }
    },
  },
  data () {
    let that = this;
    return {
      formModel: {
        id: "0",
        tplno: "",
        custno: "*",
        tplnm: "",
        example: "",
        conttpl: "",
        ftpl: "1", //radio选项默认值改变 add by hxl 20190428
        exprtpl: "",
        prmlist: "",
        state: "0",
        remark: "",
        type: "",
        inchnl: "", // 新增渠道 add by zhy 20230718
        tplctry: "",
        bcode: "",
        indy: '*',
        prdtid:'',
      },
      bttnoagentid: '',
      loading: false,
      prompt: false, // add by syb 20250206   提示语 若是营销类短信产品则显示
      showModel: {
        showconttpl: "",
        showprmlist: "",
        showCheck: false,
        btnSaveDisabled: true,
        prdtTypeOptions: [], // 短信产品列表
      },
      spanShowMessage: "", // add by syb 20250206
      customerListOptions: [],
      tplPrmOptions: [], // 可选参数
      flag: false,
      rules: {
        // custno: [
        //   { required: true, message: "请选择归属账号", trigger: "change" },
        // ],
        tplnm: [
          { required: true, message: "请输入模板名称", trigger: "blur" },
          { min: 0, max: 64, message: "请输入1~64个字符", trigger: "blur" },
        ],
        bcode: [
          { required: true, message: "请选择业务渠道", trigger: "change" },
        ],
        tplno: [
          { required: true, message: "请输入模板编号", trigger: "blur" },
          { min: 0, max: 20, message: "请输入1~20个字符", trigger: "blur" },
        ],
        conttpl: [
          { required: true, message: "请输入模板内容", trigger: "blur" },
          { min: 0, max: 1027, message: "请输入1~1027个字符", trigger: "blur" },
          {
            // 添加提示 add by hbj 20200917
            message: "备案内容与模板内容不匹配",
            validator: function (rule, value, callback) {
              that.validateExmpleContent()
                ? callback()
                : callback(new Error(rule.message));
            },
            trigger: "blur",
          },
          {
            // 添加提示 add by hbj 20200917
            message: "备案内容与模板内容不匹配",
            validator: function (rule, value, callback) {
              // 修复模板内容为空时，备案内容修改导致模板内容触发表单验证的情况
              // 不检测匹配情况 被上面的required检测 add by hbj 20200918
              if (value === "") {
                callback();
              }
              that.validateExmpleContent()
                ? callback()
                : callback(new Error(rule.message));
            },
            trigger: "change", // 靠emit触发，不只是change；change事件是为了和blur事件作出区别
          },
          // {
          //   // 连续变量验证 edit by hbj 20200917
          //   message: "不允许有两个紧邻的 “可选参数”",
          //   validator: function (rule, value, callback) {
          //     if (/\{\{[\S]+\}\}\{\{[\S]+\}\}/.test(value)) {
          //       that.showModel.btnSaveDisabled = true;
          //       callback(new Error(rule.message));
          //     } else {
          //       callback();
          //     }
          //   },
          //   trigger: "blur",
          // },
          // {
          //   // 连续变量验证 edit by sys 20201010
          //   message: "不允许有两个紧邻的 “可选参数”",
          //   validator: function (rule, value, callback) {
          //     if (value === "") {
          //       callback();
          //     }
          //     if (/\{\{[\S]+\}\}\{\{[\S]+\}\}/.test(value)) {
          //       that.showModel.btnSaveDisabled = true;
          //       callback(new Error(rule.message));
          //     } else {
          //       callback();
          //     }
          //   },
          //   trigger: "change", // 靠emit触发，不只是change；change事件是为了和blur事件作出区别
          // },
        ],
        example: [
          { required: true, message: "请输入备案内容", trigger: "blur" },
          { min: 0, max: 6633, message: "请输入1~6633个字符", trigger: "blur" },
          // 判断文本首尾是否存在空格 add by hxl 20190411
          {
            validator: function (rule, value, callback) {
              let blank = new RegExp(/(^\s)|(\s$)/); //文本首尾空格正则表达式
              if (blank.test(value)) {
                that.confirm();
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        remark: [
          { required: false, message: "请输入备注", trigger: "blur" },
          { min: 0, max: 60, message: "请输入1~60个字符", trigger: "blur" },
          // 判断文本首尾是否存在空格 add by hxl 20190411
          {
            validator: function (rule, value, callback) {
              let blank = new RegExp(/(^\s)|(\s$)/); //文本首尾空格正则表达式
              if (blank.test(value)) {
                that.confirmRemark();
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
      },
      qryHisMtJnlLst: [
        {
          label: '系统模板',
          value: '0'
        },
        {
          label: '用户模板',
          value: '1'
        }
      ],
      qryHisMtJnlLsts: [
        {
          label: '用户模板',
          value: '1'
        }
      ],
      inchnlLists: []
    };
  },
  computed: {
    // 控制隐藏按钮的样式 add by hbj 20200917
    flagClass: function () {
      return {
        fa: true,
        "fa-plus-square-o": !this.flag, // 关为+
        "fa-minus-square-o": this.flag, // 开为-
        "fa-lg": true,
        flag: true,
      };
    },
    ...mapGetters([
      'agentid'
    ]),
  },
  async mounted () {
    await this.getTplPrmList();
    await this.GetCustNoList();
    await this.inchnlList();
    await this.getPdtShowdata();
    await this.getPrdtTypeList();
    // 解决必须点了框，才能addTag的问题
    // await this.$nextTick();
    // let dom = this.$refs["content"].$el.querySelector(".w-textarea_input");
    // dom.focus();
    // setTimeout(() => dom.blur(), 0);
  },
  methods: {
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
      this.resets("formModel");
    },
    // 重置数据
    resets (formname) {
      let that = this;
      // 重置不受控制的内容 add by czd 2020/4/2
      this.showModel.showCheck = false;
      this.showModel.showconttpl = ""; // 使用vue的语法 edit by hbj 20200917
      this.showModel.showprmlist = "";
      this.showModel.btnSaveDisabled = true;
      this.formModel.inchnl = "";
      this.formModel.tplctry = "";
      this.flag = false; // 正则和参数列表默认隐藏 放到这里 add by sys 20200917
      // resetFields放到最后 edit by hbj 20200918
      this.$nextTick(() => {
        that.$refs[formname].resetFields();
      });
    },
    //获取短信账号列表
    async GetCustNoList () {
      const list = await getCustNoList();
      this.customerListOptions = list;
      this.customerListOptions.unshift({
        value: "*",
        label: "*-所有账号",
      });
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
      const res = await getPrdtTypeList(params);
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        if (this.PdtShowdata.includes(data[i].prdtid)) {
          let option = { value: data[i].prdtid, label: data[i].prdtname };
          this.showModel.prdtTypeOptions.push(option);
        }
      }
      return this.showModel.prdtTypeOptions;
    },
    //插入模板参数
    addTag (name) {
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
        this.showModel.showconttpl.substr(0, position.start) +
        "{{" +
        name +
        "}}" +
        this.showModel.showconttpl.substr(position.end);
      this.showModel.showconttpl = content;
      //设置文本光标位置
      const setCursorPosition = (ctrl, pos) => {
        ctrl.focus();
        ctrl.setSelectionRange(pos, pos);
      };
      setTimeout(() => {
        setCursorPosition(props, position.start + name.length + 4);
      }, 0);
    },
    //获取模板短信参数列表
    async getTplPrmList () {
      let list = this.tplPrmOptions;
      list.splice(0, list.length);
      let params = {};
      params.state = "0";
      await getTplPrmList(paramsToFormData(params))
        .then(async (res) => {
          if (res.rspcode === "00000") {
            let data = res.data;
            for (let i = 0; i < data.length; i++) {
              let option = {
                code: data[i].prmcode,
                name: data[i].prmnm,
                express: data[i].prmval,
                remark: data[i].remark,
              };
              list.push(option);
            }
          }
          this.tplPrmOptions = list;
        })
        .catch((err) => {
          this.tplPrmOptions = [];
        });
    },
    //检查敏感词
    async checkKeyword () {
      // if (!this.formModel.custno) {
      //   this.$message.error("请选择用户");
      //   return;
      // }
      if (!this.formModel.example) {
        this.$message.error("请输入备案内容");
        return;
      }
      let params = {};
      params.custno = this.formModel.custno;
      params.msgcont = this.formModel.example;
      const res = await checkkeyword(paramsToFormData(params));
      if (res.rspcode == "00000") {
        this.$message.success("敏感词检查通过");
      }
      // else {
      //   this.$message.error(res.rspmsg);
      // }
    },
    //提交表单
    submitForm (formname) {
      let that = this;
      this.$refs[formname].validate((valid) => {
        if (valid) {
          if (!this.formModel.example) {
            this.$message.error("请输入备案内容");
            return;
          }
          let params = {};
          params.custno = this.formModel.custno;
          params.msgcont = this.formModel.example;
          checkkeyword(paramsToFormData(params)).then(res => {
            if (res.rspcode == "00000") {
              this.$message.success("敏感词检查通过");
              if (this.type == "add") {
                this.addInfo();
              } else {
                this.undateInfo();
              }
            }
          })
        } else {
          this.$message.error("验证错误");
          return false;
        }
      });
    },
    //新增
    async addInfo () {
      let params = {};
      for (let i in this.formModel) {
        if (this.formModel[i]) {
          params[i] = this.formModel[i];
        }
      }
      const res = await addInfo(paramsToFormData(params));
      if (res.rspcode == "00000") {
        this.$message.success("保存成功");
        this.close();
        this.$emit("get-data");
      }
      // else {
      //   this.$message.error(res.rspcode);
      // }
    },
    //修改
    async undateInfo () {
      let params = {};
      for (let i in this.formModel) {
        if (this.formModel[i]) {
          params[i] = this.formModel[i];
        }
      }
      const res = await updateInfo(paramsToFormData(params));
      if (res.rspcode == "00000") {
        this.$message.success("保存成功");
        this.close();
        this.$emit("get-data");
      }
      // else {
      //   this.$message.error(res.rspcode);
      // }
    },
    //验证备案内容
    validateExmpleContent () {
      // 由于数据库中的正则为GBK，此处需要暂时转换做测试
      let reg = new RegExp(
        this.formModel.exprtpl.replace(
          /\\x{4e00}-\\x{9fa5}/g,
          "\\u4e00-\\u9fa5u"
        )
      ); // utf8中文匹配的情况 edit by sys 20200803
      if (
        this.formModel.exprtpl &&
        this.formModel.example &&
        reg.test(this.formModel.example)
      ) {
        this.showModel.showCheck = true;
        this.showModel.btnSaveDisabled = false;
        return true; // 加上返回值 add by hbj 20200917
      } else {
        this.showModel.showCheck = false;
        this.showModel.btnSaveDisabled = true;
        return false; // 加上返回值 add by hbj 20200917
      }
    },
    //定义弹框
    confirm () {
      // 描述添加备案内容 edit by hbj 20200917
      this.$confirm("备案内容开头或结尾存在空格，请确认是否正确", "提示", {
        confirmButtonText: "确定",
        showCancelButton: false,
        type: "warning",
      })
        .then(function () { })
        .catch(function () { });
    },
    //定义弹框
    confirmRemark () {
      // 描述添加备注内容 add by sz 20211201
      this.$confirm("备注内容开头或结尾存在空格，请确认是否正确", "提示", {
        confirmButtonText: "确定",
        showCancelButton: false,
        type: "warning",
      })
        .then(function () { })
        .catch(function () { });
    },
    //获取单条信息
    async getInfo () {
      this.loading = true
      let params = {};
      params.tplid = this.id;
      const res = await getbconttpldtl(paramsToFormData(params));
      if (res.rspcode == "00000") {
        this.formModel.tplno = res.tplno;
        this.formModel.custno = res.custno;
        this.formModel.tplnm = res.tplnm;
        this.formModel.example = res.example;
        this.showModel.showconttpl = this.getInfoWIthShowConttpl(res.conttpl);
        this.formModel.ftpl = res.ftpl;
        this.formModel.exprtpl = res.exprtpl;
        this.formModel.prmlist = res.prmlist;
        this.formModel.remark = res.remark;
        let prmlist = res.prmlist.split(",");
        this.formModel.inchnl = res.inchnl;
        this.formModel.tplctry = res.tplctry;
        this.formModel.bcode = res.bcode;
        let showprmlist = "";
        for (let i = 0; i < prmlist.length; i++) {
          if (prmlist[i]) {
            showprmlist = showprmlist + this.getPrmNameByCode(prmlist[i]) + ",";
          }
        }
        this.showModel.showprmlist = showprmlist;
        this.flag = false;
      }
      this.loading = false
    },
    //展示模板内容
    getInfoWIthShowConttpl (value) {
      let regex = /\{\{(.| )+?\}}/g;
      let codeList = value.match(regex);
      let contTpl = value;
      if (codeList) {
        for (let i = 0; i < codeList.length; i++) {
          let code = codeList[i].replace("{{", "").replace("}}", "");
          contTpl = contTpl.replace(
            codeList[i],
            "{{" + this.getPrmNameByCode(code) + "}}"
          );
        }
      }
      return contTpl;
    },
    //获取code对应的name
    getPrmNameByCode (code) {
      for (let i = 0; i < this.tplPrmOptions.length; i++) {
        if (this.tplPrmOptions[i].code === code) {
          return this.tplPrmOptions[i].name;
        }
      }
    },
    //获取name对应的正则表达式
    getPrmExprByName (name) {
      for (let i = 0; i < this.tplPrmOptions.length; i++) {
        if (this.tplPrmOptions[i].name === name) {
          return this.tplPrmOptions[i].express;
        }
      }
    },
    //获取name对应的code
    getPrmCodeByName (name) {
      for (let i = 0; i < this.tplPrmOptions.length; i++) {
        if (this.tplPrmOptions[i].name === name) {
          return this.tplPrmOptions[i].code;
        }
      }
    },
    //替换特殊字符
    escapedChar (str) {
      if (str) {
        let fbArr = [
          "\\",
          "/",
          "$",
          "(",
          ")",
          "*",
          "+",
          ".",
          "[",
          "]",
          "?",
          "^",
          "|",
        ];
        for (let i = 0; i < fbArr.length; i++) {
          if (str.indexOf(fbArr[i]) >= 0) {
            str = str.replace(
              new RegExp("\\" + fbArr[i], "g"),
              "\\" + fbArr[i]
            );
          }
        }
      }
      return str;
    },
    //获取系统渠道
    getinchList () {
      getinchList().then(res => {
        let status = ''
        res.data.forEach((item, index) => {
          if (item.state == 1) {
            status = '(已停用)'
          } else {
            status = ''
          }
          item.value = item.inchnl
          item.label = `${item.inchnl}${status} - ${item.inchnlnm}`
        })
        this.showModel.minChnlListOptions = res.data
        this.showModel.minChnlListOptions.unshift({
          value: "*",
          label: "*-所有渠道",
        });
      })
    },
    //新增业务渠道 add by zhy 20230731
    inchnlList () {
      getlst().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.bcode
          item.label = `${item.bcode} - ${item.bcodenm}`
        })
        this.inchnlLists = res.data
        this.inchnlLists.unshift({ label: '*-所有业务渠道', value: '*' })
      })
    }
  },
};
</script>
