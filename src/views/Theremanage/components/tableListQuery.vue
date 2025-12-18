<template>
  <div class="app-container">
    <el-form ref="formModel"
             :rules="rules"
             :model="formModel"
             label-width="80px">
      <div style="display: flex;">
        <div style="width: 50%;">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="归属机构"
                            prop="orgNo"
                            style="margin-bottom:20px;">
                <!-- <el-select v-model="formModel.orgNo"
                           style="width:320px"
                           class="custom-select"
                           disabled
                           placeholder="">
                  <template #prefix>
                    <i class="el-input__icon el-icon-search"
                       style="cursor: pointer;float: right;"
                       @click="handleinstitutionClick"></i>
                  </template>
                </el-select> -->
                <treeselect :options="datalist"
                            :normalizer="normalizer"
                            style="font-size: 12px;width: 320px"
                            placeholder="请选择发送机构"
                            noChildrenText="没有数据了"
                            noOptionsText="没有数据"
                            noResultsText="没有搜索结果"
                            v-model="formModel.orgNo" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="渠道名称"
                            prop="chnlNo"
                            style="margin-bottom:20px;">
                <el-select filterable
                           placeholder="请选择"
                           style="width:320px"
                           v-model="formModel.chnlNo">
                  <el-option :key="item.value"
                             :label="item.label"
                             :value="item.value"
                             v-for="item in showModel.ChanListOption">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="验证类型"
                            style="margin-bottom:20px;">
                <el-select filterable
                           placeholder="请选择"
                           style="width:320px"
                           v-model="formModel.fctgy"
                           @change="fctgyChange">
                  <el-option :key="item.value"
                             :label="item.label"
                             :value="item.value"
                             v-for="item in showModel.FctgyListOption">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="接收号码"
                            class="telno"
                            prop="telNo">
                <el-input placeholder="请输入手机号码"
                          style="width: 320px"
                          maxlength="11"
                          @blur="blurPhonestrlist"
                          v-model="formModel.telNo"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="20"
                    style="margin-top: 5px;margin-bottom: 20px;">
              <span style="color:#00ba97;font-size: 14px;margin-left: 80px;">{{spanShowCount}}</span>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="姓名"
                            prop="name"
                            style="margin-bottom:20px;"
                            v-if="formModel.fctgy=='1'">
                <el-input placeholder="请输入姓名"
                          style="width: 320px"
                          v-model="formModel.name">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="证件号码"
                            prop="idNo"
                            style="margin-bottom:20px"
                            v-if="formModel.fctgy=='1'">
                <el-input placeholder="请输入证件号码"
                          style="width: 320px"
                          v-model="formModel.idNo">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="验证日期"
                            prop="dateTime"
                            v-if="formModel.fctgy==2"
                            style="margin-bottom: 20px;">
                <el-date-picker v-model="showModel.dateTime"
                                type="date"
                                placeholder="选择日期"
                                :editable="false"
                                :clearable="false">
                </el-date-picker>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div style="width: 50%;"
             v-if="resultquery == 0">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="查询结果"
                            class="resuleone"
                            style="width: 50%">
                <el-input type="textarea"
                          :value="showCheckRet"
                          style="width: 350px;height:100%;"
                          :rows="10"
                          disabled></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div style="width: 50%;"
             v-else-if="resultquery == 1">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="查询结果"
                            class="resuletwo"
                            style="width: 50%">
                <el-input type="textarea"
                          :value="showCheckRet"
                          style="width: 350px;height:100%;"
                          :rows="10"
                          disabled></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div style="width: 50%;"
             v-else-if="resultquery == 2">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="查询结果"
                            class="resulethree"
                            style="width: 50%">
                <el-input type="textarea"
                          :value="showCheckRet"
                          style="width: 350px;height:100%;"
                          :rows="10"
                          disabled></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div style="width: 50%;"
             v-else>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="查询结果"
                            style="width: 50%">
                <el-input type="textarea"
                          :value="showCheckRet"
                          style="width: 350px;height:100%;"
                          :rows="10"
                          disabled></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

    </el-form>
    <div style="margin-left: 80px;">
      <el-button type="primary"
                 @click="submitForm('formModel')"> 查询</el-button>
      <el-button type="primary"
                 @click="resetForm('formModel')">重置</el-button>
    </div>

    <institution-dialog ref="institutionDialog"
                        :visible.sync="entpModel.entpFormVisible"
                        @selected-items="updateSelectedItems" />
  </div>
</template>
<script>
import institutionDialog from './institutionDialog.vue';
import {
  addinfo, checkMobile2nd, checkMobileStat
} from "@/api/checkapi";
import { getinchList } from "@/api/commonApi";
import { getLst } from "@/api/basicSetting"
import {
  verify_Mobile_all_RegularExpression,
  verify_MobileAndIot_RegularExpression,
  verify_Mobile_Iot_RegularExpression,
  verify_Mobile_YD_RegularExpression,
  verify_Mobile_LT_RegularExpression,
  verify_Mobile_DX_RegularExpression,
  tevCode
} from "@/utils/tools";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'

export default {
  name: "tableListQuery",
  components: { institutionDialog, Treeselect },
  computed: {
  },
  props: {
    id: {
      type: String,
      default () {
        return "0";
      },
    },
    datalist: {
      type: Array,
      default () {
        return [];
      }
    }
  },

  data () {
    return {
      formModel: {
        telNo: "",
        idNo: "",
        name: "",
        fromTp: "1",
        reqNo: "",
        chnlNo: "SMSS",
        orgNo: "8990000",
        fctgy: '1',
        dateTime: '',
        filename: "",
        filesize: "",
        OTeleTp: "",
      },
      showModel: {
        loading: false,
        telNo: "",
        idNo: "",
        name: "",
        dateTime: '',
        advanceSearchFlag: false,
        advarceIconClass: 'fa fa-chevron-circle-down',
        agentid: '8990000',
        entpNm: '',
        ChanListOption: [],
        productListOptions: [],
        advanceSearchFlag: false,
        FctgyListOption: [
          { value: '1', label: '三要素验证' },
          { value: '2', label: '二次卡验证' },
          { value: '3', label: '号码状态验证' },
        ]
      },
      rules: {
        orgNo: [
          { required: true, message: '请输入归属机构', trigger: 'blur' }
        ],
        chnlNo: [
          { required: true, message: '请输入渠道名称', trigger: 'blur' }
        ],
        telNo: [
          { required: true, message: '请输入接收号码', trigger: 'blur' }
        ],
        name: [
          { required: true, message: "请输入姓名", trigger: "blur" }
        ],
        idNo: [
          { required: true, message: "请输入证件号码", trigger: "blur" },
          {
            pattern: /^[1-9]\d{7}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}$|^[1-9]\d{5}[1-9]\d{3}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}([0-9]|X)$/,
            message: "身份证格式错误!",
            trigger: "blur",
          },
        ],
      },
      entpModel: {
        defaultProps: {
          children: 'children',
          label: 'label'
        },
        treeData: [],
        curNode: '',
        pentpid: '',
        entpFormVisible: false,
        entpNm: '',
      },
      phoneListNum: {
        yd: 0,
        lt: 0,
        dx: 0,
        ioT: 0,
      },
      phoneListModel: {
        yd: "",
        lt: "",
        dx: "",
        ioT: "",
      },
      checkRetList: {
        rspCode: "",
        rspDesc: "",
        chkRetDesc: "",
        teleTpDesc: "",
      },
      uploadModel: {
        orifilenm: "",
        savedir: "",
        filenm: "",
        fileext: "",
        filesize: "",
        remark: "",
        showtxt: "",
        thmbext: "",
        thmbnm: "",
        thmbsize: "",
        thmburl: "",
        thmbtime: "",
        ctgy: "",
        chnlno: "SMSS", // 添加通道编号 add by sys 20210108
      },
      msgtext: "",
      spanShowCount: '共有号码：0个（移动/广电：0，联通：0，电信：0）', // 去除物联网卡 add by zhy 20231109
      showCheckRet: "",
      verify_MobileList: {//后端返回接入号码正则校验 add by syb 20220330
        verify_Mobile_Iot: '',
        verify_Mobile_YD: '',
        verify_Mobile_LT: '',
        verify_Mobile_DX: '',
        verify_MobileAndIot: '',
        verify_OneMobileAndIot: ''
      },
      resultquery: 3,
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
    }
  },
  mounted () {
    this.getinchList()
    this.getVerifyMobileList()
  },
  methods: {
    // 点击归属机构 add by zhy 20230703
    handleinstitutionClick () {
      this.entpModel.entpFormVisible = true;
    },
    /* 验证类型切换事件 add by wcy 20230411 */
    fctgyChange () {
      this.formModel.name = '';
      this.formModel.telNo = '';
      this.formModel.idNo = '';
      this.spanShowCount = '共有号码：0个（移动/广电：0，联通：0，电信：0）' // 去除物联网卡 add by zhy 20231109
      this.showModel.dateTime = new Date();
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
    /* 检测重复号码 */
    checkUniqueMobile (arr) {
      var result = [], hash = {};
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
    // 更新父组件的选中项
    updateSelectedItems (items) {
      this.formModel.orgNo = items;
    },
    // 单笔查询提交表单
    submitForm (formModel) {
      // 清空结果数据
      this.checkRetList = {
        rspCode: "",
        rspDesc: "",
        chkRetDesc: "",
        teleTpDesc: "",
        isTransDesc: "",
      };
      this.addSingleInfo(formModel);
    },
    addSingleInfo (formName) {
      let that = this
      that.$refs[formName].validate(function (valid) {
        if (valid) {
          const date = new Date();
          const year = date.getFullYear();
          const month = (date.getMonth() + 1).toString().padStart(2, '0');
          const day = date.getDate().toString().padStart(2, '0');
          const hours = date.getHours().toString().padStart(2, '0');
          const minutes = date.getMinutes().toString().padStart(2, '0');
          const seconds = date.getSeconds().toString().padStart(2, '0');
          const milliseconds = date.getMilliseconds().toString().padStart(3, '0');

          const formattedDate = `${year}${month}${day}${hours}${minutes}${seconds}${milliseconds}`;
          that.formModel.reqNo = formattedDate
          // that.formModel.reqNo = new Date().format("yyyyMMddhhmmss") + Math.round(Math.random() * (9999 + 1 - 1000) + 1000).toString();
          // this.formModel.orgNo = this.showModel.agentid;
          // 深拷贝 用于查询后页面机构栏继续显示 编号+名称 add by wcy 20230411
          var addSingleData = JSON.parse(JSON.stringify(that.formModel));
          if (that.formModel.orgNo) {
            var parts = that.formModel.orgNo.split("-");
            addSingleData.orgNo = parts[0]
          }
          if (that.formModel.fctgy == '1') {
            addinfo(addSingleData).then(res => {
              if (res.rspcode !== "00000") {
                // that.$message.error(res.rspmsg);
              } else {
                that.checkRetList.rspCode = res.RspCode;
                that.checkRetList.rspDesc = tevCode["triCode" + res.RspCode].errormsg;
                if (res.RspCode == "00") {
                  that.checkRetList.chkRetDesc =
                    tevCode["triResult" + res.ChkRet].errormsg;
                  that.checkRetList.teleTpDesc =
                    tevCode["triTeleTp" + res.TeleTp].errormsg;
                  if (res.ChkRet == '00') {
                    that.resultquery = '0'
                  } else {
                    that.resultquery = '1'
                  }
                } else {
                  that.resultquery = '2'
                }
                that.$message.success('查询成功');
                that.showCheckRet = "返回码：" + that.checkRetList.rspCode + "\n" + "返回码说明：" + that.checkRetList.rspDesc + "\n" + "结果：" + that.checkRetList.chkRetDesc + "\n" + "运营商标识：" + that.checkRetList.teleTpDesc;
              }
            })
          } else if (that.formModel.fctgy == '2') {
            // addSingleData.dateTime = that.showModel.dateTime.format("yyyyMMdd");
            const date = new Date();
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            const formattedDate = `${year}${month}${day}`;
            addSingleData.dateTime = formattedDate
            checkMobile2nd(addSingleData).then(res => {
              if (res.rspcode !== "00000") {
                // that.$message.error(res.rspmsg);
              } else {
                if (res.RspCode == "0") {
                  if (res.ChkRet == '00') {
                    that.resultquery = '0'
                  } else {
                    that.resultquery = '1'
                  }
                  that.checkRetList.rspCode = res.RspCode;
                  if (res.RspCode) {
                    that.checkRetList.rspDesc =
                      tevCode["mobile2ndCode" + res.RspCode].errormsg;
                  }
                  if (res.ChkRet) {
                    that.checkRetList.chkRetDesc =
                      tevCode["mobile2ndResult" + res.ChkRet].errormsg;
                  }
                  if (res.IsTrans) {
                    that.checkRetList.isTransDesc =
                      tevCode["mobile2ndIsTrans" + res.IsTrans].errormsg;
                    if (res.OTeleTp == '' || res.TeleTp == '') {
                      that.checkRetList.isTransDesc = '未知';
                    }
                  }
                  if (res.OTeleTp) {
                    that.checkRetList.oTeleTpDesc =
                      tevCode["mobile2ndOTeleTp" + res.OTeleTp].errormsg;
                  } else {
                    that.checkRetList.oTeleTpDesc = '未知';
                  }
                  if (res.TeleTp) {
                    that.checkRetList.teleTpDesc =
                      tevCode["mobile2ndTeleTp" + res.TeleTp].errormsg;
                  } else {
                    that.checkRetList.teleTpDesc = '未知';
                  }
                  that.$message.success('查询成功');
                  that.showCheckRet = "返回码：" + that.checkRetList.rspCode + "\n" + "返回码说明：" + that.checkRetList.rspDesc + "\n" + "结果：" + that.checkRetList.chkRetDesc + "\n" + "是否携号转网：" + that.checkRetList.isTransDesc + "\n" + "号段所属运营商：" + that.checkRetList.oTeleTpDesc + "\n" + "号段实际所属运营商：" + that.checkRetList.teleTpDesc;
                } else if (res.RspCode == "-1") {
                  if (res.RspMsg == "MOLBS001E：查无记录。") {
                    that.showCheckRet = "结果：" + res.RspMsg;
                  } else {
                    that.$message.error(res.RspMsg);
                  }
                  that.resultquery = '2'
                } else if (res.RspCode == "100") {
                  if (res.ChkRet == '00') {
                    that.resultquery = '0'
                  } else {
                    that.resultquery = '1'
                  }
                  that.checkRetList.rspCode = res.RspCode;
                  if (res.RspCode) {
                    that.checkRetList.rspDesc =
                      tevCode["mobile2ndCode" + res.RspCode].errormsg;
                  }
                  if (res.ChkRet) {
                    that.checkRetList.chkRetDesc =
                      tevCode["mobile2ndResult" + res.ChkRet].errormsg;
                  }
                  if (res.IsTrans) {

                    that.checkRetList.isTransDesc = tevCode["mobile2ndResult" + res.IsTrans].errormsg;
                    if (res.OTeleTp == '' || res.TeleTp == '') {
                      that.checkRetList.isTransDesc = '未知';
                    }
                  }
                  if (res.OTeleTp) {
                    that.checkRetList.oTeleTpDesc =
                      tevCode["mobile2ndOTeleTp" + res.OTeleTp].errormsg;
                  } else {
                    that.checkRetList.oTeleTpDesc = '未知';
                  }
                  if (res.TeleTp) {
                    that.checkRetList.teleTpDesc =
                      tevCode["mobile2ndTeleTp" + res.TeleTp].errormsg;
                  } else {
                    that.checkRetList.teleTpDesc = '未知';
                  }
                  that.$message.success('查询成功');
                  that.showCheckRet = "返回码：" + that.checkRetList.rspCode + "\n" + "返回码说明：" + that.checkRetList.rspDesc + "\n" + "结果：" + that.checkRetList.chkRetDesc + "\n" + "是否携号转网：" + that.checkRetList.isTransDesc + "\n" + "号段所属运营商：" + that.checkRetList.oTeleTpDesc + "\n" + "号段实际所属运营商：" + that.checkRetList.teleTpDesc;
                }
              }
            })
          } else if (that.formModel.fctgy == '3') {
            checkMobileStat(addSingleData).then(res => {
              if (res.rspcode !== "00000") {
                // that.$message.error(res.rspmsg);
              } else {
                if (res.RspCode == "0") {
                  if (res.ChkRet == '01') {
                    that.resultquery = '0'
                  } else {
                    that.resultquery = '1'
                  }
                  that.checkRetList.rspCode = res.RspCode;
                  that.checkRetList.rspDesc =
                    tevCode["statCode" + res.RspCode].errormsg;
                  if (res.ChkRet) {
                    that.checkRetList.chkRetDesc =
                      tevCode["statResult" + res.ChkRet].errormsg;
                  }
                  if (res.IsTrans) {
                    that.checkRetList.isTransDesc =
                      tevCode["statIsTrans" + res.IsTrans].errormsg;
                    if (res.OTeleTp == '' || res.TeleTp == '') {
                      that.checkRetList.isTransDesc = '未知';
                    }
                  }
                  if (res.OTeleTp) {
                    that.checkRetList.oTeleTpDesc =
                      tevCode["statOTeleTp" + res.OTeleTp].errormsg;
                  } else {
                    that.checkRetList.oTeleTpDesc = '未知';
                  }
                  if (res.TeleTp) {
                    that.checkRetList.teleTpDesc =
                      tevCode["statTeleTp" + res.TeleTp].errormsg;
                  } else {
                    that.checkRetList.teleTpDesc = '未知';
                  }
                  that.$message.success('查询成功');
                  that.showCheckRet = "返回码：" + that.checkRetList.rspCode + "\n" + "返回码说明：" + that.checkRetList.rspDesc + "\n" + "结果：" + that.checkRetList.chkRetDesc + "\n" + "是否携号转网：" + that.checkRetList.isTransDesc + "\n" + "号段所属运营商：" + that.checkRetList.teleTpDesc + "\n" + "号段实际所属运营商：" + that.checkRetList.oTeleTpDesc;
                } else if (res.RspCode == "-1") {
                  if (res.RspMsg == "MOLBS001E：查无记录。") {
                    that.showCheckRet = "结果：" + res.RspMsg;
                  } else {
                    that.$message.error(res.RspMsg);
                  }
                  that.resultquery = '2'
                } else if (res.RspCode == "100") {
                  if (res.ChkRet == '01') {
                    that.resultquery = '0'
                  } else {
                    that.resultquery = '1'
                  }
                  that.checkRetList.rspCode = res.RspCode;
                  if (res.RspCode) {
                    that.checkRetList.rspDesc =
                      tevCode["statCode" + res.RspCode].errormsg;
                  }
                  if (res.ChkRet) {
                    that.checkRetList.chkRetDesc =
                      tevCode["statResult" + res.ChkRet].errormsg;
                  }
                  if (res.IsTrans) {
                    if (res.IsTrans != 2) {
                      that.checkRetList.isTransDesc =
                        tevCode["statIsTrans" + res.IsTrans].errormsg;
                    } else {
                      that.checkRetList.isTransDesc = '未知';
                    }
                    if (res.OTeleTp == '' || res.TeleTp == '') {
                      that.checkRetList.isTransDesc = '未知';
                    }
                  }
                  if (res.OTeleTp) {
                    that.checkRetList.oTeleTpDesc =
                      tevCode["statOTeleTp" + res.OTeleTp].errormsg;
                  } else {
                    that.checkRetList.oTeleTpDesc = '未知';
                  }
                  if (res.TeleTp) {
                    that.checkRetList.teleTpDesc =
                      tevCode["statTeleTp" + res.TeleTp].errormsg;
                  } else {
                    that.checkRetList.teleTpDesc = '未知';
                  }
                  that.$message.success('查询成功');
                  that.showCheckRet = "返回码：" + that.checkRetList.rspCode + "\n" + "返回码说明：" + that.checkRetList.rspDesc + "\n" + "结果：" + that.checkRetList.chkRetDesc + "\n" + "是否携号转网：" + that.checkRetList.isTransDesc + "\n" + "号段所属运营商：" + that.checkRetList.teleTpDesc + "\n" + "号段实际所属运营商：" + that.checkRetList.oTeleTpDesc;
                }
              }
            })
          }
        } else {
          that.$message.error("验证错误");
          return false;
        }
      });
    },

    //获取渠道列表 add by zhy 20230718
    getinchList () {
      getinchList().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.inchnl
          item.label = item.inchnl + '-' + item.inchnlnm
        })
        this.showModel.ChanListOption = res.data
        return this.showModel.ChanListOption;
      })
    },
    // 重置表单
    resetForm (formModel) {
      this.$refs['formModel'].resetFields();
      this.spanShowCount = '共有号码：0个（移动/广电：0，联通：0，电信：0）'; // 去除物联网卡 add by zhy 20231109
      this.phoneListNum = { 'yd': "0", 'lt': "0", 'dx': "0", 'ioT': "0" };
      this.showModel.telNo = "";
      this.formModel.name = "";
      this.formModel.idNo = "";
      this.checkRetList = {
        rspCode: "",
        rspDesc: "",
        chkRetDesc: "",
        teleTpDesc: "",
      };
      this.showCheckRet = "";
      this.resultquery = 3
    },
    /*接收号码列表*/
    blurPhonestrlist () {
      this.phoneListModel = [];
      this.phoneListNum = { 'yd': "0", 'lt': "0", 'dx': "0", 'ioT': "0" };
      // 检测错误号码 mod by hbj 20201120
      var errorlst = this.formModel.telNo.split(/[,，\n]/); //2021.10.21修改增加\n
      var result = this.errorMobile(errorlst);
      if (result.error[0] != '' && result.error.length != 0) {
        errorlst = this.checkMobile(result.error);
        this.$message.error(errorlst.join(",") + "号码格式错误！");
      }

      var mobileList = result.right;
      var ydsum = 0, ltsum = 0, dxsum = 0, ioTsum = 0;
      if (mobileList) {
        /*检查是否有重复号码*/
        var repeatMobile = this.checkUniqueMobile(mobileList);
        /* 二批次-新增存放不重复的号码 add by czd 2020/4/10*/
        var uniquePhone = this.checkMobile(mobileList);
        var showMobiles = mobileList.join(",");
        this.formModel.telNo = showMobiles;
        if (repeatMobile.length > 0) {
          this.$message.error(repeatMobile.join(",") + "号码重复！");
          /* 二批次-新增号码去重 add by czd 2020/4/10 */
          this.formModel.telNo = uniquePhone.join(",");
          this.spanShowCount = '';
          this.see = '';
        } else {
          var ydMobileList = showMobiles.match(this.verify_MobileList.verify_Mobile_YD);
          if (ydMobileList) {
            ydsum = ydMobileList.length;
            // 移动运营商号码列表 add By dlw at 20181105
            this.phoneListModel.yd = [];
            this.phoneListNum.yd = ydsum;
            this.phoneListModel.yd = ydMobileList.join('\r\n');
          }
          var ltMobileList = showMobiles.match(this.verify_MobileList.verify_Mobile_LT);
          if (ltMobileList) {
            ltsum = ltMobileList.length;
            // 联通运营商号码列表 add By dlw at 20181105
            this.phoneListModel.lt = [];
            this.phoneListNum.lt = ltsum;
            this.phoneListModel.lt = ltMobileList.join('\r\n');
          }
          var dxMobileList = showMobiles.match(this.verify_MobileList.verify_Mobile_DX);
          if (dxMobileList) {
            dxsum = dxMobileList.length;
            // 电信运营商号码列表 add By dlw at 20181105
            this.phoneListModel.dx = [];
            this.phoneListNum.dx = dxsum;
            this.phoneListModel.dx = dxMobileList.join('\r\n');
          }
          //var ioTReg = /\+?106\d{10}/g;
          if (this.verify_MobileList.verify_Mobile_Iot != "") {
            var ioTMobileList = showMobiles.match(this.verify_MobileList.verify_Mobile_Iot);
            if (ioTMobileList) {
              ioTsum = ioTMobileList.length;
              // 物联网运营商号码列表 add By dlw at 20181105
              this.phoneListModel.ioT = [];
              this.phoneListNum.ioT = ioTsum;
              this.phoneListModel.ioT = ioTMobileList.join('\r\n');
            }
          }
          // this.spanShowCount = "共有号码：" + mobileList.length + "个（移动：" + ydsum + "，联通：" + ltsum + "，电信：" + dxsum + "，物联网卡：" + ioTsum + "）";
          this.spanShowCount = "共有号码：" + mobileList.length + "个（移动/广电：" + ydsum + "，联通：" + ltsum + "，电信：" + dxsum + "）";
          this.see = "查看";

          /*检查号码不允许超过1000  add by zhl 2018/7/17*/
          this.phoneNum = mobileList.length;
          if (this.phoneNum > 1000) {
            this.$message.error('号码数量不能超过1000');
            return;
          }
        }
      } else {
        this.formModel.telNo = '';
        this.spanShowCount = '';
        this.see = "";
      }
      if (ydsum != '') {
        this.formModel.OTeleTp = '00';
      }
      if (ltsum != '') {
        this.formModel.OTeleTp = '02';
      }
      if (dxsum != '') {
        this.formModel.OTeleTp = '01';
      }

    },
  }
}
</script>

<style scoped>
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
.el-form-item {
  margin-bottom: 2px;
}
</style>
<style>
.telno .el-form-item__error {
  margin-top: 20px !important;
}
.resuleone .el-textarea.is-disabled .el-textarea__inner {
  background-color: #e7faf0 !important;
  color: black !important;
}
.resuletwo .el-textarea.is-disabled .el-textarea__inner {
  background-color: rgb(244, 244, 175) !important;
  color: black !important;
}
.resulethree .el-textarea.is-disabled .el-textarea__inner {
  background-color: #ffeded !important;
  color: black !important;
}
</style>
