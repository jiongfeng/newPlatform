<template>
  <div class="app-container">
    <el-dialog :title="ruleForm.type == 'add' ? '新增通道路由' : ruleForm.type == 'update' ? '编辑通道路由': '浏览通道路由'"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
               custom-class="rchnlroute-dialog">
      <el-form :model="ruleForm"
               :rules="rules"
               ref="ruleForm"
               label-width="120px"
               v-loading="showModel.loading"
               class="rchnlroute-ruleForm">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="优先序号"
                          prop="preferno"
                          style="position: relative">
              <el-input-number v-model="ruleForm.preferno"
                               controls-position="right"
                               :disabled="ruleForm.type!='add'"
                               :min="1"
                               :max="999999"
                               style="width: 50%"></el-input-number>

              <span style="color: #1ab394;margin-left: 5px;font-size: 12px">大于100000为优先路由</span>
            </el-form-item>

          </el-col>
          <el-col :span="12">
            <el-form-item label="最终规则"
                          prop="fend">
              <el-radio-group v-model="ruleForm.fend"
                              :disabled="ruleForm.type == 'readOnly'">
                <el-radio label="0">否</el-radio>
                <el-radio label="1">是</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="名称"
                          prop="routename">
              <el-input v-model="ruleForm.routename"
                        placeholder="请输入通道路由名称"
                        :disabled="ruleForm.type == 'readOnly'"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="接入IP"
                          prop="iplist">
              <el-input placeholder="多个IP用“,”隔开,“*”为所有"
                        :disabled="ruleForm.type == 'readOnly'"
                        v-model="ruleForm.iplist"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-col :span="12">
            <el-form-item label="短信账号"
                          prop="custlsts">
              <el-select v-model="ruleForm.custno"
                         collapse-tags
                         @change="changeSelect(ruleForm.custno,'custno')"
                         :disabled="ruleForm.type == 'readOnly'"
                         style="width: 100%">
                <el-option v-for="(item,index) in showModel.customerOptions"
                           :key="index"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发送机构"
                          class="branch"
                          prop="branch">
              <!-- <el-select v-model="ruleForm.branch"
                         collapse-tags
                         @change="changeSelect(ruleForm.branch,'branch')"
                         :disabled="ruleForm.type == 'readOnly'"
                         size="small"
                         style="width: 100%">
                <el-option v-for="(item,index) in showModel.customerOptions"
                           :key="index"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select> -->
              <treeselect :options="datalist"
                          :normalizer="normalizer"
                          style="font-size: 12px;"
                          placeholder="请选择发送机构"
                          noChildrenText="没有数据了"
                          :disabled="ruleForm.type == 'readOnly'"
                          noOptionsText="没有数据"
                          noResultsText="没有搜索结果"
                          v-model="ruleForm.branch" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="系统渠道"
                          prop="inchnllist">
              <el-select clearable
                         filterable
                         multiple
                         style="width: 100%"
                         @change="inchlchange(ruleForm.inchnllist)"
                         :disabled="ruleForm.type == 'readOnly'"
                         placeholder="请选择"
                         v-model="ruleForm.inchnllist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in showModel.inChnlListOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="业务渠道"
                          prop="bcodelist">
              <el-select clearable
                         filterable
                         multiple
                         @change="bcodechange(ruleForm.bcodelist)"
                         :disabled="ruleForm.type == 'readOnly'"
                         placeholder="请选择"
                         style="width: 100%"
                         v-model="ruleForm.bcodelist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in showModel.bcodelistOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="短信产品"
                          prop="prdtlist">
              <el-select v-model="ruleForm.prdtlist"
                         multiple
                         @change="changeprdt(ruleForm.prdtlist)"
                         :disabled="(ruleForm.custlst.length > 1) || ruleForm.type == 'readOnly'"
                         style="width: 100%">
                <el-option v-for="(item,index) in showModel.prdtTypeOptions"
                           :key="index"
                           :label="item.label"
                           :value="item.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="号码省份"
                          prop="phprovlist">
              <el-select v-model="ruleForm.phprovlist"
                         multiple
                         @change="changephprovlist(ruleForm.phprovlist)"
                         :disabled="ruleForm.type == 'readOnly'"
                         style="width: 100%">
                <el-option v-for="(item,index) in showModel.provinceOptions"
                           :key="index"
                           :label="item.name"
                           :value="item.code">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="模板编号列表"
                          prop="tplnolist">
              <el-select @change="tplnoChange"
                         filterable
                         multiple
                         placeholder="请选择"
                         :disabled="ruleForm.type == 'readOnly'"
                         style="width:100%"
                         v-model="ruleForm.tplnolist">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in showModel.tplnoOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="签名"
                          prop="signlist">
              <el-input type="textarea"
                        :rows="5"
                        v-model="ruleForm.signlist"
                        placeholder="多个签名用“,”隔开,“*”为不限制 最多支持1000个字符"
                        :disabled="ruleForm.type == 'readOnly'"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号段"
                          prop="phonelist">
              <el-input type="textarea"
                        :rows="5"
                        v-model="ruleForm.phonelist"
                        placeholder="多个号段用“,”隔开,“*”为不限制"
                        :disabled="ruleForm.type == 'readOnly'"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运营商"
                          prop="teletplist">
              <el-select v-model="ruleForm.teletplist"
                         multiple
                         style="width: 100%"
                         @change="changeSelect(ruleForm.teletplist,'teletplist')"
                         :disabled="ruleForm.type == 'readOnly'">
                <el-option v-for="(item,index) in showModel.teletpOptions"
                           :key="index"
                           :label=item.label
                           :value="item.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机名单"
                          prop="phlstlist">
              <el-select v-model="ruleForm.phlstlist"
                         multiple
                         @change="changePhone(ruleForm.phlstlist)"
                         :disabled="(ruleForm.custlst.length > 1) || ruleForm.type == 'readOnly'"
                         style="width: 100%">
                <el-option v-for="(item,index) in showModel.phlstlistOptions"
                           :key="index"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="内容正则"
                          prop="contexpr">
              <el-input type="input"
                        v-model="ruleForm.contexpr"
                        :disabled="ruleForm.type == 'readOnly'"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="自定义条件"
                          prop="othcond">
              <el-input type="input"
                        v-model="ruleForm.othcond"
                        :disabled="ruleForm.type == 'readOnly'"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="有效日期">
              <el-date-picker :disabled="ruleForm.type == 'readOnly'"
                              v-model="showModel.effectiveDate"
                              type="daterange"
                              :clearable="false"
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              style="width: 100%">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="生效时段"
                          prop="vldbgtime">
              <el-input placeholder="格式: HH:MM"
                        style="width: 150px;"
                        @blur="bgtimeblur"
                        :disabled="ruleForm.type == 'readOnly'"
                        v-model="ruleForm.vldbgtime"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label=""
                          prop="vldedtime"
                          class="new">
              <el-input placeholder="格式: HH:MM"
                        :disabled="ruleForm.type == 'readOnly'"
                        style="width: 150px;"
                        @blur="bgtimeblur"
                        v-model="ruleForm.vldedtime"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="路由方式"
                          prop="routetp">
              <el-radio-group v-model="ruleForm.routetp"
                              :disabled="ruleForm.type == 'readOnly'"
                              @change="routetpModeChange">
                <el-radio label="0">通道组</el-radio>
                <el-radio label="1">通道</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发送优先级"
                          prop="sndpri"
                          style="position: relative">
              <el-input-number style="width:  40%"
                               :min="1"
                               :max="8"
                               v-model="ruleForm.sndpri"
                               controls-position="right"
                               :disabled="ruleForm.type == 'readOnly'"></el-input-number>
              <span style="color: #E6A23C;font-size: 12px;margin-left: 5px">1-8，数字越大优先级越高</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="通道组"
                          prop="chnlgrp"
                          ref="chnlgrp"
                          v-if="ruleForm.routetp=='0'">
              <el-select v-model="ruleForm.chnlgrp"
                         :disabled="ruleForm.type == 'readOnly'"
                         clearable
                         filterable
                         placeholder="请选择"
                         style="width:100%">
                <el-option v-for="item in showModel.chnlGroupOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="通道"
                          prop="chnlgrp"
                          ref="chnlgrp"
                          v-else>
              <el-select v-model="ruleForm.chnlgrp"
                         :disabled="ruleForm.type == 'readOnly'"
                         clearable
                         filterable
                         placeholder="请选择"
                         style="width:100%">
                <el-option v-for="item in showModel.chnlOptions"
                           :key="item.value"
                           :label="item.value +'-'+ item.servno"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态"
                          prop="state">
              <el-radio-group v-model="ruleForm.state"
                              :disabled="ruleForm.type == 'readOnly'">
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
                        autosize
                        v-model="ruleForm.remark"
                        :disabled="ruleForm.type == 'readOnly'">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button v-if="ruleForm.type == 'add'"
                   @click="resetForm('ruleForm')">
          重置
        </el-button>
        <el-button type="primary"
                   @click="submitForm('ruleForm')"
                   v-if="ruleForm.type != 'readOnly'">
          保存
        </el-button>
        <el-button type="primary"
                   @click="ruleForm.type = 'update'"
                   v-if="ruleForm.type == 'readOnly'">
          编辑
        </el-button>
        <el-button @click="close">
          关闭
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import {
  busertplgetList, chnlRouteAddinfo,
  chnlRouteUpdateinfo,
  getAreaLst,
  getDetail,
  getLstcodeLst,
  prodGetList
} from "@/api/SMSchannel/rchnlRoute";
import { getChnlGrpNoLst, getChnlNoLst, getProvinceLst, getRUserPrdtLst, getinchList, getPrdtIdLst } from "@/api/commonApi";

import { paramsToFormData } from "@/utils/tools";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getlst } from "@/api/Busscode"
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"
import { getEntpList } from "@/api/account";

export default {
  name: "rchnl-route-add-or-update-dialog",
  components: { Treeselect },
  props: ['visible', 'id'],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.$nextTick(() => {
          this.resetForm('ruleForm');
        });
        this.datalist = [
          {
            id: '0',
            label: '所有机构',
            children: []
          }
        ]
        this.showModel.loading = true
        this.getEntpNo()
        this.GetProvinceLst()
        this.GetChnlGrpNoLst()
        this.GetChnlNoLst()
        this.getinchList()
        this.getEntpList()
        this.inchnlList()
        this.GetRUserPrdtLst()
        this.GetLstcodeLst()
        this.GetList()
        if (this.id != '0') {
          this.ruleForm.type = 'readOnly'
          await this.getInfo(this.id)
        } else {
          this.ruleForm.type = 'add'
        }
        this.showModel.loading = false
      }
    }
  },
  data () {
    var that = this
    return {
      ruleForm: {
        preferno: '100000', // 默认1000 -> 100000 edit by czd 2020/5/14
        fend: '0',
        routename: '',
        iplist: '*',
        inttplist: '*',
        custlvllist: '*',
        custindylist: '*',
        custtplist: '*',
        custno: '*',
        custlst: [],
        phprovlist: ['*'],
        pharealist: ['*'],
        tplnolist: ['*'],
        teletplist: ['*'],
        phlstlist: ['*'],
        prdtlist: ['*'],
        signlist: '*',
        routetp: '0',
        chnlgrp: '',
        froute: '',
        selectdchnl: '',
        termlist: '*',
        phonelist: '*',
        contexpr: '',
        othcond: '',
        enabledate: '',
        disabledate: '',
        state: '0',
        sndpri: '6',  // 默认6 edit by czd 2020/5/14
        remark: '',
        type: '',
        inchnllist: ['*'],
        bcodelist: ['*'],
        branch: null,
        vldbgtime: '00:00',
        vldedtime: '23:59',
      },
      showModel: {
        loading: false,
        customerOptions: [],
        provinceOptions: [],
        phareaOptions: [
          // { 'code': '*', 'name': '*', 'area': '不限制' }
        ],
        tplnoOptions: [
          { value: "*", label: "不限制" }
        ],
        teletpOptions: [
          { value: '*', label: '全网' },
          { value: '1', label: '移动' },
          { value: '2', label: '联通' },
          { value: '3', label: '电信' },
          { value: '4', label: '虚拟运营商' },
          { value: '5', label: '物联网' }
        ],
        phlstlistOptions: [
          { value: "*", label: "不限制" }
        ],
        prdtTypeOptions: [
          { value: "*", label: "不限制" }
        ],
        chnlGroupOptions: [],
        chnlOptions: [],

        effectiveDate: [new Date(), new Date().setFullYear(new Date().getFullYear() + 30)],      //有效日期
        // effectivePeriod: [new Date().setHours(0, 0), new Date().setHours(23, 59)],      //生效时段
        effectivePeriod: ['00:00', '23:59'],      //生效时段
        inChnlListOptions: [{ label: '不限制', value: '*' }], //系统渠道列表 add by zhy 20230710
        bcodelistOptions: [] //系统渠道列表 add by zhy 20230710
      },
      rules: {
        preferno: [
          { required: true, message: '请输入优先序号', trigger: 'blur' },
          {
            validator: function (rule, value, callback) {
              if (value == 100000) {
                callback(new Error('优先序号|100000|为默认路由，请选择其他序号!!！'));
              } else {
                callback()
              }
            }
          }
        ],
        vldbgtime: [
          { required: true, message: '请输入开始时间', trigger: 'blur' },
          { min: 5, max: 5, message: '开始时间格式错误', trigger: 'blur' },
          { pattern: /^((1|0?)[0-9]|2[0-3]):([0-5][0-9])$/, message: '开始时间格式错误', trigger: 'blur' },
          // 判断结束时间是否小于开始时间 node by zhouhl on 2018/11/23
          {
            // validator: that.validateBgTime,
            trigger: 'blur'
          }
        ],
        vldedtime: [
          { required: true, message: '请输入结束时间', trigger: 'blur' },
          { min: 5, max: 5, message: '结束时间格式错误', trigger: 'blur' },
          { pattern: /^((1|0?)[0-9]|2[0-3]):([0-5][0-9])$/, message: '结束时间格式错误', trigger: 'blur' },
          // 判断结束时间是否小于开始时间 node by zhouhl on 2018/11/23
          {
            // validator: this.validateEndTime,
            trigger: 'blur'
          }
        ],
        inchnllist: [
          { required: true, message: '请选择系统渠道', trigger: 'change' },
        ],
        bcodelist: [
          { required: true, message: '请选择业务渠道', trigger: 'change' },
        ],
        iplist: [
          { required: true, message: '请输入接入IP', trigger: 'blur' },
          { min: 0, max: 255, message: '请输入1~255个字符', trigger: 'blur' },
        ],
        contexpr: [
          { min: 0, max: 60, message: '请输入1~60个字符', trigger: 'blur' },
        ],
        othcond: [
          { min: 0, max: 100, message: '请输入1~100个字符', trigger: 'blur' },
        ],
        remark: [
          { min: 0, max: 60, message: '请输入1~60个字符', trigger: 'blur' },
        ],
        //1
        routename: [
          { required: true, message: '请输入名称', trigger: 'blur' },
          { min: 0, max: 127, message: '请输入1~127个字符' }
        ],
        teletplist: [
          {
            required: true, message: '请选择运营商', trigger: 'change',
            validator: function (rule, value, callback) {
              if (value.length === 0) {
                callback(new Error(rule.message));
              }
              callback();
            }
          }
        ],
        phprovlist: [
          {
            required: true, message: '请选择号码省份', trigger: 'change',
            validator: function (rule, value, callback) {
              if (value.length === 0) {
                callback(new Error(rule.message));
              }
              callback();
            }
          }
        ],
        branch: [
          {
            required: true, message: '请选择发送机构', trigger: 'change',
          }
        ],
        prdtlist: [
          {
            required: true, message: '请选择短信产品', trigger: 'change',
            validator: function (rule, value, callback) {
              if (value.length === 0) {
                callback(new Error(rule.message));
              }
              callback();
            }
          }
        ],
        phlstlist: [
          {
            required: true, message: '请选择手机名单', trigger: 'change',
            validator: function (rule, value, callback) {
              if (value.length === 0) {
                callback(new Error(rule.message));
              }
              callback();
            }
          }
        ],
        tplnolist: [
          {
            required: true, message: '请选择模板编号列表', trigger: 'change',
            validator: function (rule, value, callback) {
              if (value.length === 0) {
                callback(new Error(rule.message));
              }
              callback();
            }
          }
        ],
        phonelist: [
          { required: true, message: '请输入手机号码列表', trigger: 'blur' },
          { min: 0, max: 511, message: '请输入1~511个字符', trigger: 'blur' },
        ],
        signlist: [
          { required: true, message: '请输入签名', trigger: 'blur' },
          { min: 0, max: 255, message: '请输入1~255个字符', trigger: 'blur', },
          {
            validator: function (rule, value, callback) {
              // emoji表情不可使用、中文中括号不可使用 add by sys 20210507
              var regex = new RegExp('[\u2600-\u2B55]|(\ud83c[\udc00-\udfff])|(\ud83d[\udc00-\ude4f])|(\ud83d[\ude80-\udef8])|(\ud83e[\udd10-\udde6])', 'g');// 判断是否存在emoji表情
              if (regex.test(value) === true) {
                callback(new Error('签名列表存在非法字符：emoji表情'));
                return;
              }
              regex = new RegExp('【|】', 'g');
              if (regex.test(value) === true) {
                callback(new Error('签名列表存在非法字符：中文中括号'));
                return;
              }
              callback();
            }, trigger: 'blur'
          }
        ],
        chnlgrp: [
          { required: true, message: '请选择通道组', trigger: 'change' },
        ],
        sndpri: [
          { required: true, message: '请输入发送优先级', trigger: 'blur' },
        ]
      },
      datalist: [{
        id: '0',
        label: '所有机构',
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
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    changeSelect (item, flag) {
      let index = item.indexOf('*')
      if (index == (item.length - 1) && item.length > 1) {
        item = ["*"];
      } else if (index == 0 && item.length > 1) {
        item = item.slice(1);
      }
      switch (flag) {
        case 'teletplist':
          this.ruleForm.teletplist = item
          break;
        case 'branch':
          this.ruleForm.branch = item
        case 'pharealist':
          this.ruleForm.pharealist = [item]
          break
        case 'custlst':
          this.ruleForm.custlst = item
          this.showModel.tplnoOptions = [{ 'value': '*', 'label': '不限制' }]
          this.ruleForm.tplnolist = ['*']
          this.showModel.prdtTypeOptions = [{ 'value': '*', 'label': '不限制' }]
          this.ruleForm.prdtlist = ['*']
          this.showModel.phlstlistOptions = [{ 'value': '*', 'label': '不限制' }]
          this.ruleForm.phlstlist = ['*']
          if (this.ruleForm.custlst.length === 1) {
            this.GetRUserPrdtLst()
            this.GetLstcodeLst()
          }
          break
        case 'prdtlist':
          this.ruleForm.prdtlist = item
          break
        case 'phlstlist':
          this.ruleForm.phlstlist = item
        default:
          break
      }
    },
    // 路由方式改变事件
    routetpModeChange () {
      this.ruleForm.chnlgrp = ''
      this.$nextTick(function () {
        this.$refs['chnlgrp'].resetField();
      });
    },
    // 提交表单
    async submitForm (formName) {
      // this.ruleForm.vldbgtime = new Date(this.showModel.effectivePeriod[0]).format('H:i')
      // this.ruleForm.vldedtime = new Date(this.showModel.effectivePeriod[1]).format('H:i')
      const splitIndex = this.ruleForm.vldbgtime.indexOf(':');
      const splitIndex2 = this.ruleForm.vldedtime.indexOf(':');
      if (splitIndex !== -1) {
        var hour1 = this.ruleForm.vldbgtime.slice(0, 2);
        var minute1 = this.ruleForm.vldbgtime.slice(3);
      }
      if (splitIndex2 !== -1) {
        var hour2 = this.ruleForm.vldedtime.slice(0, 2);
        var minute2 = this.ruleForm.vldedtime.slice(3);
      }
      if (hour1 > hour2) {
        this.$message.error('开始时间不能大于结束时间')
        return false;
      } else if (hour1 == hour2 && minute1 > minute2) {
        this.$message.error('开始时间不能大于结束时间')
        return false;
      } else {
        this.ruleForm.enabledate = new Date(this.showModel.effectiveDate[0]).format('Y-m-d')
        this.ruleForm.disabledate = new Date(this.showModel.effectiveDate[1]).format('Y-m-d')
        await this.$refs[formName].validate((valid) => {
          if (valid) {
            const obj = { ...this.ruleForm }
            obj.phprovlist = this.ruleForm.phprovlist.join(',')
            obj.pharealist = this.ruleForm.pharealist.join(',')
            obj.teletplist = this.ruleForm.teletplist.join(',')
            obj.tplnolist = this.ruleForm.tplnolist.join(',')
            obj.phlstlist = this.ruleForm.phlstlist.join(',')
            obj.prdtlist = this.ruleForm.prdtlist.join(',')
            obj.inchnllist = this.ruleForm.inchnllist.join(',')
            obj.bcodelist = this.ruleForm.bcodelist.join(',')
            obj.vldbgtime = this.ruleForm.vldbgtime
            obj.vldedtime = this.ruleForm.vldedtime
            // obj.custlst = this.ruleForm.custlst.join(',')
            //判断优先路由是否为100000 20190517
            if (obj.preferno === 100000) {
              this.$message.error("优先序号|100000|为默认路由，请选择其他序号!!！");
              return;
            }
            if (obj.routetp === "0" && !this.ruleForm.chnlgrp) {
              this.$message.error("请选择通道组！");
              return;
            }
            if (obj.routetp === "1" && !this.ruleForm.chnlgrp) {
              this.$message.error("请选择通道！");
              return;
            }
            if (obj.tplnolist.length > 239) {
              this.$message.error("请检查模板编号列表数量，最多可为30个！");
              return;
            }
            if (obj.signlist.length > 1000) {
              this.$message.error("签名列表长度超限！");
              return;
            }
            if (!obj.phprovlist) {
              this.$message.error("请选择号码省份列表！");
              return;
            }
            // 号码地市必填验证 add by sys 20210514
            if (!obj.pharealist) {
              this.$message.error("请选择号码地市列表！");
              return;
            }
            if (!obj.teletplist) {
              this.$message.error("请选择运营商！");
              return;
            }
            if (!obj.tplnolist) {
              this.$message.error("请选择模板编号列表！");
              return;
            }
            if (!obj.phlstlist) {
              this.$message.error("请选择手机名单列表！");
              return;
            }
            if (obj.signlist.indexOf("，") !== -1) {
              this.$message.error("签名列表格式有误，请检查是否存在全角逗号！");
              return;
            }
            if (obj.phonelist.indexOf("，") !== -1) {
              this.$message.error("手机号码列表格式有误，请检查是否存在全角逗号！");
              return;
            }
            if (obj.type == 'add') {
              this.addInfo(obj)
            } else {
              this.updateInfo(obj)
            }
          } else {
            this.$message.error('验证错误')
            return false;
          }
        });
      }
    },
    // 重置表单
    resetForm (formName) {
      this.$refs[formName].resetFields();
      this.showModel.tplnoOptions = [{ 'value': '*', 'label': '不限制' }]
      this.showModel.prdtTypeOptions = [{ 'value': '*', 'label': '不限制' }]
      this.showModel.phlstlistOptions = [{ 'value': '*', 'label': '不限制' }]
      this.showModel.phareaOptions = [{ 'code': '*', 'name': '*', 'area': '不限制' }]
      this.showModel.effectiveDate = [new Date(), new Date().setFullYear(new Date().getFullYear() + 30)]
      // this.showModel.effectivePeriod = [new Date().setHours(0, 0), new Date().setHours(23, 59)]
    },
    async addInfo (obj) {
      const res = await chnlRouteAddinfo(paramsToFormData(obj))
      if (res.rspcode === '00000') {
        this.$message({
          message: '保存成功',
          type: 'success'
        });
        this.$emit('update:visible', false)
        this.$emit('get-data')
      }
    },
    async updateInfo (obj) {
      const res = await chnlRouteUpdateinfo(paramsToFormData(obj))
      if (res.rspcode === '00000') {
        this.$message({
          message: '保存成功',
          type: 'success'
        });
        this.$emit('update:visible', false)
        this.$emit('get-data')
      }
    },
    // 获取单条信息
    async getInfo (id) {
      this.showModel.loading = true
      const formData = new FormData()
      formData.append('preferno', id)
      const res = await getDetail(formData)
      if (res.rspcode == '00000') {
        this.ruleForm.preferno = res.preferno
        this.ruleForm.fend = res.fend
        this.ruleForm.routename = res.routename
        this.ruleForm.teletplist = res.teletplist.replace(/,/g, " ").split(" ")
        this.ruleForm.phprovlist = res.phprovlist.replace(/,/g, " ").split(" ")
        this.ruleForm.pharealist = res.pharealist.replace(/,/g, " ").split(" ")
        // this.ruleForm.custlst = res.custlst.replace(/,/g, " ").split(" ")
        this.ruleForm.prdtlist = res.prdtlist.replace(/,/g, " ").split(" ")
        this.ruleForm.tplnolist = res.tplnolist.replace(/,/g, " ").split(" ")
        this.ruleForm.phlstlist = res.phlstlist.replace(/,/g, " ").split(" ")
        this.ruleForm.inchnllist = res.inchnllist.replace(/,/g, " ").split(" ")
        this.ruleForm.inchnllist.forEach((item, index) => {
          if (item == '') {
            this.ruleForm.inchnllist.splice(index, 1);
          }
        })
        this.ruleForm.bcodelist = res.bcodelist.replace(/,/g, " ").split(" ")
        this.ruleForm.bcodelist.forEach((item, index) => {
          if (item == '') {
            this.ruleForm.bcodelist.splice(index, 1);
          }
        })
        this.ruleForm.phonelist = res.phonelist
        this.ruleForm.signlist = res.signlist
        this.ruleForm.contexpr = res.contexpr
        this.ruleForm.othcond = res.othcond
        this.ruleForm.routetp = res.routetp
        this.ruleForm.sndpri = res.sndpri
        this.ruleForm.chnlgrp = res.chnlgrp
        this.ruleForm.state = res.state
        this.ruleForm.remark = res.remark
        this.ruleForm.branch = res.branch
        this.ruleForm.iplist = res.iplist
        this.ruleForm.vldbgtime = res.vldbgtime
        this.ruleForm.vldedtime = res.vldedtime
        this.showModel.effectiveDate = [new Date(res.enabledate.replace(/-/g, "/")), new Date(res.disabledate.replace(/-/g, "/"))]
        // this.GetProvinceLst()
        // this.GetAreaLst()
        // if (this.ruleForm.custlst.length === 1) {
        //   this.GetRUserPrdtLst()
        //   this.GetLstcodeLst()
        // }
        // if (res.routetp === '0') {
        //   this.GetChnlGrpNoLst()
        // } else {
        //   this.GetChnlNoLst()
        // }
      }
      this.showModel.loading = false
    },

    //获取号码省份
    async GetProvinceLst () {
      const res = await getProvinceLst()
      if (res.rspcode == '00000') {
        this.showModel.provinceOptions = res.data
        this.showModel.provinceOptions.unshift({ 'code': '*', 'name': '不限制' })
      }
    },
    // 获取通道组列表
    async GetChnlGrpNoLst () {
      this.showModel.chnlGroupOptions = []
      const res = await getChnlGrpNoLst()
      if (res.rspcode == '00000') {
        for (let i = 0; i < res.data.length; i++) {
          if (res.data[i].state == '1') {
            this.showModel.chnlGroupOptions.push(
              { 'value': res.data[i].chnlgrpno, 'label': res.data[i].chnlgrpno + '-' + res.data[i].chnlgrpname + '(已停用)' }
            )
          } else {
            this.showModel.chnlGroupOptions.push(
              { 'value': res.data[i].chnlgrpno, 'label': res.data[i].chnlgrpno + '-' + res.data[i].chnlgrpname }
            )
          }
        }
      }
    },
    //获取号码地市
    async GetAreaLst () {
      this.showModel.phareaOptions = [{ 'code': '*', 'name': '*', 'area': '不限制' }]
      const res = await getAreaLst({ province: this.ruleForm.phprovlist.toString() })
      if (res.rspcode == '00000') {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.phareaOptions.push(res.data[i])
        }
      }
    },
    //获取模板编号列表
    async GetList () {
      this.showModel.tplnoOptions = [{ 'value': '*', 'label': '不限制' }]
      const res = await busertplgetList(paramsToFormData({ custno: this.ruleForm.custlst.toString() }))
      if (res.rspcode == '00000') {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.tplnoOptions.push({ 'value': res.data[i].tpno, 'label': res.data[i].tpno + '-' + res.data[i].tplnm })
        }
      }
    },
    //获取短信产品列表
    async GetRUserPrdtLst () {
      this.showModel.prdtTypeOptions = [{ 'value': '*', 'label': '不限制' }]
      let that = this;
      const rsp = await getPrdtIdLst();
      let data = rsp.data;
      for (let i = 0; i < data.length; i++) {
        that.showModel.prdtTypeOptions.push({
          value: data[i].prdtid,
          label: data[i].prdtid + "-" + data[i].prdtname,
        });
      }
    },
    //获取手机名单列表
    async GetLstcodeLst () {
      this.showModel.phlstlistOptions = [{ 'value': '*', 'label': '不限制' }]
      const res = await getLstcodeLst(paramsToFormData({ Branch: '*' }))
      if (res.rspcode == '00000') {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.phlstlistOptions.push({
            'value': res.data[i].lstcode,
            'label': res.data[i].lstcode + '-' + res.data[i].lstname
          })
        }
      }
    },
    // 获取通道列表
    async GetChnlNoLst () {
      this.showModel.chnlOptions = []
      const res = await getChnlNoLst()
      if (res.rspcode == '00000') {
        for (let i = 0; i < res.data.length; i++) {
          if (res.data[i].state == '1') {
            this.showModel.chnlOptions.push(
              { 'value': res.data[i].chnlno, 'label': res.data[i].chnlno + '-' + res.data[i].chnlname + '(已停用)', servno: res.data[i].servno }
            )
          } else {
            this.showModel.chnlOptions.push(
              { 'value': res.data[i].chnlno, 'label': res.data[i].chnlno + '-' + res.data[i].chnlname, servno: res.data[i].servno }
            )
          }
        }
      }
    },
    /* 获取发送机构 add by zhy 20230718 */
    async getEntpList () {
      // this.showModel.customerOptions = await getEntpNoLst();
      // this.showModel.customerOptions.unshift({ label: '不限制', value: '*' })
      await getEntpList().then(res => {
        const matchingItems = []
        if (this.type == 'add') {
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index]
            if (item.status == '0') {
              if (this.datalist[1].entpid == item.pentpno || !item.pentpno && this.datalist[1].entpid !== item.entpid) {
                item.children = []
                item.id = item.entpid
                item.label = item.entpid + '-' + item.entpname
                this.datalist[1].children.push(item)
              } else {
                matchingItems.push(item)
              }
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index]
            for (let ex = 0; ex < this.datalist[1].children.length; ex++) {
              const el = this.datalist[1].children[ex]
              if (el.entpid == item.pentpno && el.status == '0') {
                item.children = []
                item.id = item.entpid
                item.label = item.entpid + '-' + item.entpname
                el.children.push(item)
              }
            }
          }
        } else {
          const matchingItems = []
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index]
            let status = ''
            if (item.status == '0') {
              status = ''
            } else {
              status = '(已停用)'
            }
            if (this.datalist[1].entpid == item.pentpno || !item.pentpno && this.datalist[1].entpid !== item.entpid) {
              item.children = []
              item.id = item.entpid
              item.label = status + item.entpid + '-' + item.entpname
              this.datalist[1].children.push(item)
            } else {
              matchingItems.push(item)
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index]
            let status = ''
            if (item.status == '0') {
              status = ''
            } else {
              status = '(已停用)'
            }
            for (let ex = 0; ex < this.datalist[1].children.length; ex++) {
              const el = this.datalist[1].children[ex]
              if (el.entpid == item.pentpno) {
                item.children = []
                item.id = item.entpid
                item.label = status + item.entpid + '-' + item.entpname
                el.children.push(item)
              }
            }
          }
        }
      })
    },
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        let data = res.data
        let list = []
        data.unshift({ entpid: '*', entpname: '所有机构', entptype: '0', pentpid: '' })

        for (var i = 0; i < data.length; i++) {
          list.push(
            {
              label: data[i].entpid + '-' + data[i].entpname,
              children: [],
              entpid: data[i].entpid,
            }
          )
        }
        this.datalist = list
      })
    },
    //获取系统渠道 add by zhy 20230707
    getinchList () {
      this.showModel.inChnlListOptions = [{ label: '不限制', value: '*' }]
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
        res.data.forEach((item, index) => {
          this.showModel.inChnlListOptions.push(item)
        })
      })
    },

    //新增业务渠道 add by zhy 
    inchnlList () {
      getlst().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.bcode
          item.label = `${item.bcode} - ${item.bcodenm}`
        })
        this.showModel.bcodelistOptions = res.data
        this.showModel.bcodelistOptions.unshift({ label: '不限制', value: '*' })
      })
    },

    /* 短信模板变化 */
    tplnoChange (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.ruleForm.tplnolist = ["*"];
      }
      /* 模板列表数量不能超过 30个 node by zhl on 2018.8.21 */
      var list = data.join(',');//定义一个变量，存放data数据，用逗号分隔 note by zhl
      //如果模板编号长度大于239 就报错 note by zhl
      if (list.length > 239) {
        this.showModel.tplnolist = this.showModel.tplnolist.slice(0, 30); //选取30个模板编号
        this.$message.error("模板编号列表数量，最多可为30个！");
      }
    },

    //渠道改变 add by zhy 20230713
    inchlchange (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.ruleForm.inchnllist = ["*"];
      }
    },

    //业务渠道改变
    bcodechange (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.ruleForm.bcodelist = ["*"];
      }
    },
    //省份改变 add by zhy 20230713
    changephprovlist (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.ruleForm.phprovlist = ["*"];
      }
    },
    // 短信产品改变
    changeprdt (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.ruleForm.prdtlist = ["*"];
      }
    },
    //手机名单改变事件
    changePhone (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.ruleForm.phlstlist = ["*"];
      }
    },
    bgtimeblur () {
      const splitIndex = this.ruleForm.vldbgtime.indexOf(':');
      const splitIndex2 = this.ruleForm.vldedtime.indexOf(':');
      if (splitIndex !== -1) {
        var hour1 = this.ruleForm.vldbgtime.slice(0, 2);
        var minute1 = this.ruleForm.vldbgtime.slice(3);
      }
      if (splitIndex2 !== -1) {
        var hour2 = this.ruleForm.vldedtime.slice(0, 2);
        var minute2 = this.ruleForm.vldedtime.slice(3);
      }
      if (hour1 > hour2) {
        this.$message.error('开始时间不能大于结束时间')
        return false;
      } else if (hour1 == hour2 && minute1 > minute2) {
        this.$message.error('开始时间不能大于结束时间')
        return false;
      }
    },
  }
}
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
</style>
<style>
@media screen and (min-width: 1201px) {
  .rchnlroute-dialog {
    top: -10%;
    width: 55%;
  }
  .rchnlroute-ruleForm {
    height: 75vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}
@media screen and (max-width: 1600px) {
  .rchnlroute-dialog {
    top: -10%;
    width: 65%;
  }
  .rchnlroute-ruleForm {
    height: 70vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}
@media screen and (max-width: 1200px) {
  .rchnlroute-dialog {
    top: -10%;
    width: 80%;
  }
  .rchnlroute-ruleForm {
    height: 65vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}
</style>
<style>
.new .el-form-item__content {
  margin-left: unset !important;
}
.branch .vue-treeselect--disabled .vue-treeselect__control {
  background-color: #f5f7fa;
  cursor: not-allowed;
}
.branch .vue-treeselect--disabled .vue-treeselect__single-value {
  color: #c0c4cc;
}
</style>