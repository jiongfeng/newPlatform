<!-- 下行短信查询 -->
<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <!-- 发送机构 add by zhy 20230703 -->
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="发送机构："
                        class="sendentpno">
            <!-- <el-select v-model="entpModel.Branch"
                       multiple
                       style="width: 100%"
                       class="custom-select"
                       disabled
                       size="mini"
                       placeholder="">
              <template #prefix>
                <i class="el-input__icon el-icon-search"
                   style="cursor: pointer; float: right"
                   @click="handleinstitutionClick"></i>
              </template>
            </el-select> -->
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        style="font-size: 12px;"
                        :multiple="true"
                        ref="treeselect"
                        :flat="true"
                        :sort-value-by="sortValueBy"
                        :default-expand-level="1"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="entpModel.Branch" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="发送账号：">
            <el-select v-model="listQuery.CustNo"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in selectOption.customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="开始时间：">
            <el-date-picker style="width: 100%"
                            size="mini"
                            v-model="listQuery.BgDate"
                            type="datetime"
                            :clearable="false"
                            placeholder="选择日期时间"
                            :picker-options="showModel.pickerOptions">
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="截止时间：">
            <el-date-picker style="width: 100%"
                            size="mini"
                            v-model="listQuery.EdDate"
                            type="datetime"
                            :clearable="true"
                            placeholder="选择日期时间"
                            :picker-options="showModel.pickerOptions">
            </el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="showModel.advanceSearchFlag">
        <el-col :span="6">
          <el-form-item label="手机号码：">
            <el-input v-model="listQuery.Phone"
                      placeholder="请输入手机号"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="发送通道：">
            <el-select v-model="listQuery.ChnlNo"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in selectOption.channelListOptions"
                         :key="item.value"
                         :label="item.value +'-'+ item.servno"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="发送状态：">
            <el-select v-model="listQuery.Status"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in selectOption.statusOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="送达状态：">
            <el-select clearable
                       placeholder="请选择"
                       style="width: 100%"
                       size="mini"
                       v-model="listQuery.SndSts">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in rptstatOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="showModel.advanceSearchFlag">
        <el-col :span="6">
          <el-form-item label="短信标识：">
            <el-input v-model="listQuery.MsgId"
                      placeholder="请输入短信标识"
                      size="mini"
                      style="width: 100%">
              <i style="cursor: pointer"
                 @click="handleIconClick"
                 slot="suffix"
                 class="el-input__icon el-icon-search"></i>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="状态报告：">
            <el-input v-model="listQuery.Stat"
                      placeholder="请输入状态报告"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="签名：">
            <el-input v-model="listQuery.Sign"
                      placeholder="请输入签名"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="运营商：">
            <el-select v-model="listQuery.TeleTp"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in selectOption.operatortypeOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="批次号：">
            <el-input v-model="listQuery.BatNo"
                      placeholder="请输入完整的批次号"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="短信内容：">
            <el-input v-model="listQuery.MsgCont"
                      placeholder="请输入短信内容"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="省份列表：">
            <el-select v-model="listQuery.Province"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in selectOption.provinceOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="系统渠道：">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       style="width: 100%"
                       size="mini"
                       v-model="listQuery.InChnl">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.minChnlListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="产品代码：">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       style="width: 100%"
                       size="mini"
                       v-model="listQuery.PrdtId">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in prdtListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="请求标识：">
            <el-input v-model="listQuery.ReqNo"
                      placeholder=""
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="业务渠道："
                        prop="BCode">
            <el-select v-model="listQuery.BCode"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in inchnlLists"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="6">
          <el-form-item label="网点机构：">
            <el-input v-model="listQuery.Branch"
                      placeholder=""
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col> -->
      </el-row>
    </el-form>
    <!--操作按钮-->
    <vxe-toolbar :custom="{ immediate: true }"
                 ref="xToolbar"
                 :refresh="{ query: getDataFirstPage }">
      <template v-slot:buttons>
        <el-button style="display: inline-block"
                   size="mini"
                   type="primary"
                   icon="el-icon-search"
                   @click="getDataFirstPage">搜索
        </el-button>
        <el-button style="display: inline-block"
                   size="mini"
                   type="primary"
                   icon="el-icon-edit"
                   @click="getDataDetail">详情
        </el-button>
        <el-button size="mini"
                   :icon="toggleAdvanceIcon"
                   @click="toggleAdvanceSearch">
          展开
        </el-button>
        <el-button style="display: inline-block"
                   size="mini"
                   type="primary"
                   @click="excelExport"
                   icon="el-icon-printer">Excel导出
        </el-button>
        <!-- <span v-show="feenum != '0'"
              style="margin-left: 13px">
          计费次：<span style="color: #409eff">{{ feenum }}</span>
        </span> -->
      </template>
    </vxe-toolbar>
    <!-- 表格本体 -->
    <vxe-table highlight-hover-row
               size="mini"
               border
               row-key
               row-id="id"
               show-overflow
               stripe
               round
               auto-resize
               ref="mtqueryTable"
               :export-config="{}"
               :column-config="{ resizable: true }"
               :tooltip-config="{ theme: 'light' }"
               empty-text="暂无数据"
               :data="tableData"
               v-loading="loading"
               @cell-dblclick="cellDBLClickEvent"
               @checkbox-change="selectChangeEvent"
               @checkbox-all="selectChangeEvent">
      <vxe-table-column v-for="(column, index) in mtLists"
                        :key="index"
                        v-bind="column">
        <template v-slot="{ row }"
                  v-if="column.field == 'hidePhone'">
          <span>{{ hidePhoneFormatter(row) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'RcvTime'">
          <span>{{ formartDateTimeWithWidth(row.RcvTime) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'sndTime'">
          <span>{{ formartDateTimeWithWidth(row.sndTime) }}</span>
        </template>
        <!-- <template v-slot="{ row }"
                  v-else-if="column.field == 'aa'">
          {{ row }}
          <span>{{ formartDateTimeWithWidth(row.sndTime) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'bb'">
          <span>{{ formartDateTimeWithWidth(row.sndTime) }}</span>
        </template> -->
        <template v-slot="{ row }"
                  v-else-if="column.field == 'TConsume'">
          <span>{{ tConsumeFormatter(row) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'Branch'">
          <span style="color: #1c84c6; cursor: pointer; text-align: center"
                :title="branchchange(row.Branch)">{{ row.Branch }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'ChnlNo'">
          <span style="color: #1c84c6;cursor: pointer;"
                :title="chnlnochanfe(row.ChnlNo)">{{serverchange(row.ChnlNo)}}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'InChnl'">
          <span style="color: #1c84c6; cursor: pointer"
                :title="inchnlListmatter(row.InChnl)">{{ row.InChnl }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'BCode'">
          <span style="color: #1c84c6; cursor: pointer"
                :title="BcodeListmatter(row.BCode)">{{ row.BCode }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'PrdtId'">
          <span style="color: #1c84c6; cursor: pointer"
                :title="prdtListmatter(row.PrdtId)">{{ row.PrdtId }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'Status'">
          <span v-if="row.Status === '0'"
                style="color: #1c84c6">已发送</span>
          <span v-else-if="row.Status === '1'"
                style="color: #1ab394">已完成</span>
          <span v-else-if="row.Status === '2'"
                style="color: #ed5666">发送失败</span>
          <span v-else-if="row.Status === '3'"
                style="color: #ed5666">路由失败</span>
          <span v-else></span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'CallbackTime'">
          <span>{{ formartDateTimeWithWidth(row.CallbackTime) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'DsptchTime'">
          <span>{{ formartDateTimeWithWidth(row.DsptchTime) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'hideMsgCont'">
          <span v-if="row.fSnd == '1'"
                style="color: orange">{{
            hideMsgCont(row.MsgCont)
          }}</span>
          <span v-if="row.fSnd == '3'"
                style="color: orchid">{{
            hideMsgCont(row.MsgCont)
          }}</span>
          <span v-else-if="row.Stat != '' && row.Stat != 'DELIVRD'"
                style="color: red">{{ hideMsgCont(row.MsgCont) }}</span>
          <span v-else>{{ hideMsgCont(row.MsgCont) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'sndpri'">
          <span>{{ sndpriFormatter(row) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'nxtflw'">
          <span>{{ nxtflwFormatter(row) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'SndSts'">
          <span class="green"
                v-if="row.SndSts === '1'"
                style="color: green">成功</span>
          <span class="green"
                v-else-if="row.SndSts === '2'"
                style="color: red">失败</span>
          <span class="green"
                v-else-if="row.SndSts === '3'">其他</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'RptTimeConsume'">
          <span>{{ RptTimeConsumeFormatter(row) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'RptTime'">
          <span>{{ RptTimeFormatter(row) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'DspTime'">
          <span>{{ formartDateTimeWithWidth(row.DspTime) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'DStat'">
          <span>{{ DStatFormatter(row) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'SeqNo'">
          <span>{{ SeqNoFormatter(row) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'Consume'">
          <span>{{ ConsumeFormatter(row) }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'DspTimeConsume'">
          <span>{{ DspTimeConsumeFormatter(row) }}</span>
        </template>
      </vxe-table-column>
    </vxe-table>
    <!-- 表格分页器 -->
    <vxe-pager v-show="tablePage.totalResult > 0"
               size="mini"
               :current-page="tablePage.currentPage"
               :page-size="tablePage.pageSize"
               :total="tablePage.totalResult"
               :layouts="['Sizes', 'Total']"
               @page-change="handlePageChange"
               style="float: left">
    </vxe-pager>
    <vxe-pager v-show="tablePage.totalResult > 0"
               size="mini"
               :current-page="tablePage.currentPage"
               :page-size="tablePage.pageSize"
               :total="tablePage.totalResult"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
               @page-change="handlePageChange">
    </vxe-pager>
    <mtquerydetaildia ref="mtquerydetaildia"
                      :visible.sync="detailObj.dialogFormVisible"
                      :selectOption="selectOption"
                      :channelListOptions="selectOption.channelListOptions"
                      :statOptions="statOptions"
                      :acctno="detailObj.dialogId" />
    <resendDialog ref="resendDialog"
                  :visible.sync="resend.dialogFormVisible"
                  :selectOption="selectOption" />
    <statchange-dialog ref="statchangeDialog"
                       :visible.sync="statchang.dialogFormVisible"
                       :selectOption="selectOption" />
    <!-- <institution-dialog ref="institutionDialog"
                        :visible.sync="entpModel.entpFormVisible"
                        @selected-items="updateSelectedItems" /> -->
  </div>
</template>

<script>
import store from "@/store";
import tableQuery from "@/views/account/components/tableQuery";
import {
  callFunc,
  getChnlNoLst,
  getProvinceLst,
  getinchList,
  getPrdtIdLst,
} from "@/api/commonApi";
import { mtquery_excel } from "@/utils/url";
import { stateGtLst, getCustlist } from "@/api/SMSquery";
import { getCustNoList } from "@/utils/commonRequests";
import StatchangeDialog from "./components/statchangeDialog.vue";
import institutionDialog from "./components/institutionDialog.vue";
import mtquerydetaildia from "@/views/SMSquery/components/mtquerydetaildia.vue";
import resendDialog from "@/views/SMSquery/components/resendDialog.vue";
import { getchnlinfo } from "@/api/stschnldailyquery";
import { paramsToFormData } from "@/utils/tools";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getlst } from "@/api/Busscode";
import { mapGetters } from "vuex";
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "mtquery",
  components: {
    tableQuery, // 冗余代码
    mtquerydetaildia,
    resendDialog,
    StatchangeDialog,
    institutionDialog,
    Treeselect
  },
  computed: {
    // 更多条件的图标
    toggleAdvanceIcon () {
      if (this.showModel.advanceSearchFlag) {
        return "fa fa-chevron-circle-up";
      } else {
        return "fa fa-chevron-circle-down";
      }
    },
    ...mapGetters([
      'agentid'
    ]),
    branchchange () {
      const map = new Map();
      this.branchList.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        return `${data}-${entpno}`;
      }
    },
    //转换系统渠道格式 add by zhy 20230731
    inchnlListmatter () {
      const map = new Map();
      this.showModel.minChnlListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //转换业务渠道格式 add by zhy 20230731
    BcodeListmatter () {
      const map = new Map();
      this.inchnlLists.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    prdtListmatter () {
      const map = new Map();
      this.prdtListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    chnlnochanfe () {
      const map = new Map();
      this.selectOption.channelListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    serverchange () {
      const map = new Map();
      this.selectOption.channelListOptions.forEach(item => {
        map.set(item.value, item.servno);
      });
      return (data) => {
        const servno = map.get(data);
        if (servno) {
          return `${data}-${servno}`;
        } else {
          return data;
        }
      }
    },
  },
  data () {
    var that = this;
    return {
      //双击修改dia参数
      detailObj: {
        dialogFormVisible: false,
        dialogId: "",
      },
      //失败重发btn内dia参数
      resend: {
        dialogFormVisible: false,
      },
      //状态转换btn内dia参数
      statchang: {
        dialogFormVisible: false,
      },
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 20, // 一页显示几条
        totalResult: 0,
      },
      tableData: [],
      mtLists: [
        { type: "checkbox", width: "35px" },
        {
          field: "Branch",
          title: "发送机构",
          "min-width": 70,
        },
        { field: "Phone", title: "手机号码", "min-width": 95 },
        // { field: "hidePhone", title: "手机号码", "min-width": 90 },
        { field: "RcvTime", title: "提交时间", "min-width": 100 },
        {
          field: "Status",
          title: "发送状态",
          width: 70,
        },
        {
          field: "Stat",
          title: "状态报告",
          width: 70,
        },
        {
          field: "SbmtTime",
          title: "通道耗时(s)",
          align: "center",
          width: 100,
          visible: false,
          formatter: function (data, row, index) {
            return that.SendTaking(data.row.SbmtTime, data.row.sndTime);
          },
        },
        {
          field: "SbmtTimeConsume",
          title: "调度耗时(s)",
          align: "center",
          width: 90,
          formatter: function (data, row, index) {
            return that.SendTaking(data.row.RcvTime, data.row.SbmtTime);
          },
        },
        {
          field: "Consume",
          align: "center",
          title: "回执间隔(s)",
          width: 85,
        },
        {
          field: "MsgCont",
          title: "短信内容",
          "min-width": 300,
        },
        { field: "ChnlNo", title: "发送通道", "min-width": 140 },
        // { field: "Branch", title: "网点机构", "min-width": 70 },
        {
          field: "InChnl",
          title: "系统渠道",
          "min-width": 100,
        },
        {
          field: "BCode",
          title: "业务渠道",
          "min-width": 140,
        },
        {
          field: "SndSts",
          title: "送达状态",
          align: "center",
          "min-width": 70,
        },
        { field: "MsgId", title: "短信标识", "min-width": 160 },
        { field: "PrdtId", title: "产品编号", "min-width": 70 },
        {
          field: "IntfIn",
          title: "接入方式",
          "min-width": 70,
        },
        {
          field: "sndTime",
          title: "发送完成时间",
          "min-width": 100,
        },
        {
          field: "CallbackTime",
          title: "回执收取时间",
          "min-width": 100,
        },
        {
          field: "DsptchTime",
          title: "回执分发时间",
          "min-width": 100,
        },
        {
          field: "SeqNo",
          title: "通道流水号",
          width: 170,
        },
      ],

      showModel: {
        isForbidSearch: false, // 是否禁止搜索 add by sys 20210421
        chnlInfo: {}, // 显示通道信息
        chnlInfoIsShow: false,
        advanceSearchFlag: false,
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
            // return time.getTime() > Date.now() || time.getTime() < new Date().setDate(new Date().getDate() - 7)
          },
        },
        minChnlListOptions: [],
      },

      total: 0, //原分页 但其实没用 edit by wcy 20221123
      listQuery: {
        PageNo: 1,
        PageSize: 10,
        BgDate: new Date(new Date().toLocaleDateString()).getTime(),
        EdDate: "",
        CustNo: "",
        ChnlNo: "",
        BgRcvTime: "",
        EdRcvTime: "",
        Phone: "",
        fSnd: "",
        Stat: "",
        MsgCont: "",
        Sign: "",
        MsgId: "",
        Province: "",
        TeleTp: "",
        SndSts: "",
        InChnl: "",
        PrdtId: "",
        ReqNo: "",
        Status: "",
        BatNo: "",
        Branch: "",
        BCode: "", //新增业务渠道参数 add by zhy 20230731
      },
      selectOption: {
        customerListOptions: [],
        channelListOptions: [],
        /* 发送状态 */
        statusOptions: [
          { value: "0", label: "已发送" },
          { value: "1", label: "已完成" },
          { value: "2", label: "发送失败" },
          { value: "3", label: "路由失败" },
        ],
        provinceOptions: [],
        operatortypeOptions: [
          { value: "0", label: "未知" },
          { value: "1", label: "移动" },
          { value: "2", label: "联通" },
          { value: "3", label: "电信" },
          //{value:'4',label:'虚拟运营商'},
          { value: "5", label: "物联网" },
        ],
        statusOptions: [
          { value: "0", label: "已发送" },
          { value: "1", label: "已完成" },
          { value: "2", label: "发送失败" },
          { value: "3", label: "路由失败" },
          // 增加待审核状态 add by czd 2020/5/12
          { value: "W", label: "待审核" },
        ],

        dsptchstateOptions: [
          { value: "0", label: "未分发" },
          { value: "1", label: "已分发" },
          { value: "2", label: "分发失败" },
          { value: "3", label: "自行获取" },
        ],
      },
      statOptions: [], //状态报告选项
      istime: "",
      loading: false,
      feenum: 0,
      entpModel: {
        defaultProps: {
          children: "children",
          label: "label",
        },
        treeData: [],
        curNode: "",
        pentpid: "",
        entpFormVisible: false,
        Branchlist: "",
      }, // add by zhy 20230703
      selectData: [],
      /* 送达状态*/
      rptstatOptions: [
        { value: "1", label: "成功" },
        { value: "2", label: "失败" },
        { value: "3", label: "其他" },
      ],
      prdtListOptions: [],
      branchList: [],
      inchnlLists: [], //新增业务渠道 add by zhy 20230731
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
      falseShow: false,
      sortValueBy: 'ORDER_SELECTED'
    };
  },
  async mounted () {
    // /* 初始化时间 */
    const currentDate = new Date();
    currentDate.setMonth(currentDate.getMonth() - 6);
    currentDate.setHours(0, 0, 0, 0);
    this.listQuery.BgDate = currentDate.getTime();
    await this.getEntpNo();
    await this.getTable();
    await this.getLabel();
    await this.GetCustNoList();
    await this.GetChnlNoLst();
    await this.GetProvinceLst();
    await this.StateGtLst();
    await this.getinchList();
    await this.getPrdtIdLst();
    await this.inchnlList();
  },
  methods: {
    // 前往通道
    toChnl (item) {
      this.$router.push({ name: "通道管理", params: { chnlno: item } });
    },
    // 显示通道信息 add by zzw 20190126
    async showChnlInfo (data) {
      this.showModel.chnlInfoIsShow = false;
      const res = await getchnlinfo(paramsToFormData({ chnlno: data }));
      if (res.rspcode == "00000") {
        let logconf = JSON.parse(res.logconf);
        this.showModel.chnlInfo = {};
        this.showModel.chnlInfo.chnlname = res.chnlname;
        this.showModel.chnlInfo.iserviceno = res.iserviceno;
        this.showModel.chnlInfo.lnknum = res.lnknum;
        this.showModel.chnlInfo.IUrl = logconf.IUrl;
        this.showModel.chnlInfo.inttp = res.inttp;
        this.showModel.chnlInfo.speed = res.speed;
      }
      this.showModel.chnlInfoIsShow = true;
    },
    // 更多条件操作
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getTable();
    },
    //获取计费次
    async getTimeCustomerList () {
      const formData = new FormData();
      formData.append("CustNo", "*");
      formData.append("timestamp", new Date().getTime());
      const res = await getCustlist(formData);
      if (res.rspcode === "00000") {
        var data = res.data;
        // 防止data[0]报错 add by sys 20200426
        if (data.length != 0) {
          this.feenum = data[0].feecnt;
        }
      }
    },
    async getTable () {
      this.loading = true;
      if ((new Date(this.listQuery.EdDate).getTime() - new Date(this.listQuery.BgDate).getTime()) > 2505600000) {
        this.$message.error('查询时间不能超过限度')
        return
      }
      // if (
      //   new Date(this.listQuery.EdDate).getTime() -
      //   new Date(this.listQuery.BgDate) >
      //   1123200000
      // ) {
      //   this.$message.error("查询时间不能超过限度");
      //   this.loading = false;
      //   return;
      // }

      if (this.showModel.isForbidSearch) return false; // 禁止请求时返回false add by sys 20210421
      var isQuickSearch = true; // 是否为手机快查
      /* 拼查询条件 */
      var cond = new Object();
      cond.TrxCode = "qryHisMtJnl";
      cond.PageNo = this.tablePage.currentPage;
      cond.PageSize = this.tablePage.pageSize;
      cond.BgDate = new Date(this.listQuery.BgDate).format("Ymd");
      var bgtimes = new Date(this.listQuery.BgDate).format("His");

      var nowdate = new Date().format("Ymd");
      if (this.listQuery.EdDate != "" && this.listQuery.EdDate !== null) {
        cond.EdDate = new Date(this.listQuery.EdDate).format("Ymd");
        // 时分秒查询判断
        var edtimes = new Date(this.listQuery.EdDate).format("His");
        var nowtimes = new Date().format("His");
        if (
          (edtimes == "000000" || edtimes == "235959" || edtimes == nowtimes) &&
          bgtimes == "000000"
        ) {
          // 不进行时间精确查询
          this.istime = "";
        } else {
          cond.BgRcvTime = new Date(this.listQuery.BgDate).format("Ymd:His");
          cond.EdRcvTime = new Date(this.listQuery.EdDate).format("Ymd:His");
          this.istime = "1";
        }
      } else {
        // cond.EdDate = nowdate;
        cond.EdDate = cond.BgDate;
        // 时分秒查询判断
        if (bgtimes != "000000") {
          cond.BgRcvTime = new Date(this.listQuery.BgDate).format("Ymd:His");
          cond.EdRcvTime = new Date().format("Ymd:His");
          this.istime = "1";
        } else {
          this.istime = "";
        }
      }
      if (cond.BgRcvTime != "" && cond.BgRcvTime > cond.EdRcvTime) {
        this.$message({
          showClose: true,
          message: "起始时间不能大于截止时间！",
          type: "error",
        });
        this.loading = false;
        return false;
      }
      if (
        cond.BgRcvTime != "" &&
        (cond.BgRcvTime > new Date().format("Ymd:His") ||
          cond.EdRcvTime > new Date().format("Ymd:His"))
      ) {
        this.$message({
          showClose: true,
          message: "起始时间和截止时间不能大于今天！",
          type: "error",
        });
        this.loading = false;
        return false;
      }
      if (cond.BgDate > nowdate || cond.EdDate > nowdate) {
        this.$message({
          showClose: true,
          message: "日期和截止日期不能大于今天！",
          type: "error",
        });
        this.loading = false;
        return false;
      }
      if (cond.BgDate > cond.EdDate) {
        this.$message({
          showClose: true,
          message: "起始日期不能大于截止日期！",
          type: "error",
        });
        this.loading = false;
        return false;
      }
      // 起止时间限制 add by zzw 20210427
      if (cond.BgDate < "20210101") {
        cond.BgDate = "20210101";
      }
      if (cond.EdDate < "20210101") {
        cond.EdDate = "20210101";
      }
      if (cond.BgRcvTime < "20210101:000000") {
        cond.BgRcvTime = "20210101:000000";
      }
      if (cond.EdRcvTime < "20210101:000000") {
        cond.EdRcvTime = "20210101:000000";
      }
      if (this.listQuery.CustNo) {
        cond.CustNo = this.listQuery.CustNo;
        isQuickSearch = false;
      }
      //去掉首尾的空格 edit by wcy 20210706
      // if (
      //   this.listQuery.Phone &&
      //   this.listQuery.Phone.replace(/(^\s*)|(\s*$)/g, "") !== ""
      // ) {
      //   cond.Phone = this.listQuery.Phone.replace(/(^\s*)|(\s*$)/g, "");
      // } else {
      //   isQuickSearch = false;
      // }
      if (this.listQuery.Phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.listQuery.Phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
          cond.Phone = this.listQuery.Phone;
        } else {
          this.$message.error('请输入正确的手机号！')
          isQuickSearch = false;
          this.loading = false;
          return false;
        }
      }
      if (this.listQuery.MsgId) {
        cond.MsgId = this.listQuery.MsgId.replace(/(^\s*)|(\s*$)/g, ""); //去掉首尾的空格 add by wcy 20210706
        isQuickSearch = false;
      }
      isQuickSearch = false;
      //发送状态
      if (this.listQuery.Status) {
        cond.Status = this.listQuery.Status;
        isQuickSearch = false;
      }
      if (this.listQuery.BCode) {
        cond.BCode = this.listQuery.BCode;
        isQuickSearch = false;
      }
      //送达状态
      if (this.listQuery.SndSts) {
        cond.SndSts = this.listQuery.SndSts;
        isQuickSearch = false;
      }
      if (this.listQuery.BatNo) {
        cond.BatNo = this.listQuery.BatNo;
        isQuickSearch = false;
      }
      if (this.listQuery.InChnl) {
        cond.InChnl = this.listQuery.InChnl;
        isQuickSearch = false;
      }
      if (this.listQuery.PrdtId) {
        cond.PrdtId = this.listQuery.PrdtId;
        isQuickSearch = false;
      }
      if (this.listQuery.ReqNo) {
        cond.ReqNo = this.listQuery.ReqNo;
        isQuickSearch = false;
      }
      if (this.listQuery.ChnlNo) {
        cond.ChnlNo = this.listQuery.ChnlNo;
        isQuickSearch = false;
      }
      if (this.listQuery.MsgCont) {
        cond.MsgCont = this.listQuery.MsgCont.replace(/(^\s*)|(\s*$)/g, ""); //去掉首尾的空格 add by wcy 20210706
        isQuickSearch = false;
      }
      if (this.listQuery.Stat) {
        cond.Stat = this.listQuery.Stat.replace(/(^\s*)|(\s*$)/g, ""); //去掉首尾的空格 add by wcy 20210706
        isQuickSearch = false;
      }
      if (this.listQuery.TeleTp) {
        cond.TeleTp = this.listQuery.TeleTp;
        isQuickSearch = false;
      }
      if (this.listQuery.Sign) {
        if (
          this.listQuery.Sign.substr(0, 1) == "【" &&
          this.listQuery.Sign.substr(-1) == "】"
        ) {
          cond.Sign = this.listQuery.Sign.substring(
            1,
            this.listQuery.Sign.length - 1
          );
        } else {
          cond.Sign = this.listQuery.Sign.replace(/(^\s*)|(\s*$)/g, ""); //去掉首尾的空格 add by wcy 20210706
        }
        isQuickSearch = false;
      }
      if (this.listQuery.Province) {
        cond.Province = this.listQuery.Province;
        isQuickSearch = false;
      }
      if (this.listQuery.fSnd) {
        cond.fSnd = this.listQuery.fSnd;
        isQuickSearch = false;
      }
      // 只有手机号与时间时，进行手机快查 add by sys 20210426
      if (isQuickSearch) {
        cond.fQPhone = "1";
      }
      // let result = [];
      // this.entpModel.Branch.forEach((item, index) => {
      //   let splitResult = item.split("-")[0];
      //   result.push(splitResult);
      // });

      // let formattedResult = result.join(",");
      // if (formattedResult) {
      //   cond.Branch = formattedResult;
      // }
      if (this.entpModel.Branch) cond.Branch = this.entpModel.Branch
      const res = await callFunc(cond);
      setTimeout(() => {
        if (res.rspcode === "00000") {
          if (res.HostCode !== "000000") {
            this.$message({
              showClose: true,
              message: res.HostCode + "-" + res.HostMsg,
              type: "error",
            });
            this.tableData = [];
            this.selectData = [];
            this.tablePage.totalResult = 0;
            return;
          }
          var BgDate = new Date(this.listQuery.BgDate).format("Ymd");
          var EdDate = new Date(this.listQuery.BgDate).format("Ymd");
          var nowdate = new Date().format("Ymd");
          if (
            this.istime == "" &&
            BgDate == nowdate &&
            EdDate == nowdate &&
            this.listQuery.CustNo == "" &&
            this.listQuery.Phone == "" &&
            this.listQuery.MsgId == "" &&
            this.listQuery.ChnlNo == "" &&
            this.listQuery.MsgCont == "" &&
            this.listQuery.Stat == "" &&
            this.listQuery.TeleTp == "" &&
            this.listQuery.Sign == "" &&
            this.listQuery.Province == "" &&
            this.listQuery.fSnd == ""
          ) {
            this.getTimeCustomerList();
          } else {
            this.feenum = res.FeeCnt;
          }
          (this.tableData = res.Ds1),
            (this.tablePage.totalResult = Number(res.TtlCnt));
        } else if (res.rspcode === "010001") {
          this.tableData = [];
          this.tablePage.totalResult = 0;
        } else if (JSON.stringify(res) === "[]") {
          // 请求超时时结果显示为空 add by wcy 20210705
          this.$message({
            showClose: true,
            message: "请求超时，请重新搜索！",
            type: "error",
          });
          this.feenum = "0";
          this.tableData = [];
          this.tablePage.totalResult = 0;
        } else {
          this.$message({
            showClose: true,
            message: res.rspcode + "-" + res.rspmsg,
            type: "error",
          });
          (this.tableData = res.Ds1),
            (this.tablePage.totalResult = Number(res.TtlCnt));
        }
        this.loading = false;
      }, 500);
      this.loading = false;
    },
    //获取客户列表
    async GetCustNoList () {
      this.selectOption.customerListOptions = await getCustNoList();
    },
    //获取通道列表
    async GetChnlNoLst () {
      const res = await getChnlNoLst();
      for (let i = 0; i < res.data.length; i++) {
        this.selectOption.channelListOptions.push({
          value: res.data[i].chnlno,
          label: res.data[i].chnlno + "-" + res.data[i].chnlname,
          servno: res.data[i].servno
        });
      }
    },
    //获取省份列表
    async GetProvinceLst () {
      const res = await getProvinceLst();
      for (let i = 0; i < res.data.length; i++) {
        this.selectOption.provinceOptions.push({
          value: res.data[i].code,
          label: res.data[i].name,
        });
      }
    },

    //获取状态报告列表
    async StateGtLst () {
      const res = await stateGtLst();
      this.statOptions = res.data;
    },
    // 字符串转成日期
    string2date (str) {
      let regx = /^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/;
      let date = str.replace(regx, "$1:$2:$3:$4:$5:$6:$7");
      let dateArr = date.split(":");
      return new Date(
        dateArr[0],
        parseInt(dateArr[1]) - 1,
        dateArr[2],
        dateArr[3],
        dateArr[4],
        dateArr[5],
        dateArr[6]
      ).getTime(); // 月份中 0为1月；1为2月 edit by sys 20210601
    },
    // 脱敏手机号码
    hidePhoneFormatter (data) {
      return data.Phone.substr(0, 1) + "*********" + data.Phone.substr(-1, 1);
    },
    // 格式化时间
    formartDateTimeWithWidth (data) {
      if (data) {
        data = data.replace(
          /^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/,
          "$2-$3 $4:$5:$6"
        );
        return data;
      }
      return data;
    },
    // 计算发送耗时
    SendTaking (time01, time02) {
      let dtime01 = this.string2date(time01);
      let dtime02 = this.string2date(time02);

      let d1 = ((dtime02 - dtime01) / 1000).toFixed(3);
      let unknown = "-";
      return isNaN(d1) ? unknown : d1;
    },
    // 平台耗时
    tConsumeFormatter (data) {
      let time = this.SendTaking(data.RcvTime, data.SndTime);
      if (data.OSndTime) {
        time =
          this.SendTaking(data.RcvTime, data.OSndTime) +
          this.SendTaking(data.RetryTime, data.SndTime);
      }
      return time;
    },
    // 增加后置签名显示情况
    hideMsgCont (MsgCont) {
      if (MsgCont.length < 0 || MsgCont == null || MsgCont === undefined) {
        return "";
      } else if (MsgCont[0] === "【" && MsgCont.indexOf("】") !== -1) {
        let secondplace = MsgCont.indexOf("】") + 4;
        let content = MsgCont.substr(0, secondplace);
        return content + "******";
      } else if (MsgCont[MsgCont.length - 1] === "】" && MsgCont[0] !== "【") {
        let thirdplace = MsgCont.lastIndexOf("【");
        let contentautograph = MsgCont.substr(thirdplace, secondplace);
        let content = MsgCont.substr(0, 3);
        return content + "******" + contentautograph;
      }
      return "";
    },
    // 发送优先级
    sndpriFormatter (data) {
      //如果返回的时间，则显示空字符串避免误导
      if (data.fJnl.indexOf(":") !== -1) {
        return "";
      }
      let tmpFJnl = data.fJnl.substr(2, 1);
      return tmpFJnl;
    },
    // 建议处理方式
    nxtflwFormatter (data) {
      let that = this;
      if (!data.Stat && !data.StatLst) return "";
      // 1、有状态报告列表的情况
      if (data.StatLst) {
        let nxtflwlst = [];
        data.StatLst.split(";").map(function (value) {
          let tmpNxtflw = "";
          // 先按照运营商匹配
          for (let i = 0; i < that.statOptions.length; i++) {
            let v = that.statOptions[i];
            if (value == v.stat && data.TeleTp == v.teletp) {
              tmpNxtflw = v.nxtflw;
            }
          }
          // 再直接匹配运营商未分类的
          if (!tmpNxtflw) {
            for (let i = 0; i < that.statOptions.length; i++) {
              let v = that.statOptions[i];
              if (value == v.stat && v.teletp == "0") {
                tmpNxtflw = v.nxtflw;
              }
            }
          }
          nxtflwlst.push(tmpNxtflw);
          return value;
        });
        return nxtflwlst.join("<br />");
        // 2、只有单个状态的情况
      } else if (data.Stat) {
        let showData = "";
        // 先按照运营商匹配
        for (let i = 0; i < that.statOptions.length; i++) {
          let v = that.statOptions[i];
          if (data.Stat == v.stat && data.TeleTp == v.teletp) {
            showData = v.nxtflw;
          }
        }
        // 再直接匹配运营商未分类的
        if (!showData) {
          for (let i = 0; i < that.statOptions.length; i++) {
            let v = that.statOptions[i];
            if (data.Stat == v.stat && v.teletp == "0") {
              showData = v.nxtflw;
            }
          }
        }
        return showData;
        // return showData;
      } else {
        return "";
      }
    },
    // 总耗时
    RptTimeConsumeFormatter (data) {
      let time = this.SendTaking(data.RcvTime, data.RptTime);
      if (data.RetryTime && data.RptTime) {
        time =
          this.SendTaking(data.RetryTime, data.RptTime) +
          this.SendTaking(data.RcvTime, data.RetryTime);
      }
      return time;
    },
    // 收到状态时间
    RptTimeFormatter (row) {
      let tmpRptTime = row.RptTime;
      if (row.TmLst) {
        let lst = row.TmLst.split(";");
        let timeLst = [];
        let time,
          date = "";
        lst.forEach(function (element, index) {
          date = new Date(element * 1000);
          // m-d h:i:s 如 03-04 10:01:04
          time =
            (date.getMonth() + 1 < 10
              ? "0" + (date.getMonth() + 1)
              : date.getMonth() + 1) +
            "-" +
            (date.getDate() < 10 ? "0" + date.getDate() : date.getDate()) +
            " " +
            (date.getHours() < 10 ? "0" + date.getHours() : date.getHours()) +
            ":" +
            (date.getMinutes() < 10
              ? "0" + date.getMinutes()
              : date.getMinutes()) +
            ":" +
            (date.getSeconds() < 10
              ? "0" + date.getSeconds()
              : date.getSeconds());
          timeLst.push(time);
        });
        lst = timeLst;
        if (row.FCnt > 10) {
          // 超过10行时后面的不显示
          timeLst = timeLst.slice(0, 10);
          timeLst[timeLst.length - 1] =
            timeLst[timeLst.length - 1].substr(0, 10) + "...";
        }
        tmpRptTime = timeLst.join("<br>");
      }
      if (row.OriTm) {
        // 原状态时间
        let lst = row.OriTm.split(";");
        let timeLst = [];
        let time,
          date = "";
        lst.forEach(function (element, index) {
          date = new Date(element * 1000);
          // m-d h:i:s 如 03-04 10:01:04
          time =
            (date.getMonth() + 1 < 10
              ? "0" + (date.getMonth() + 1)
              : date.getMonth() + 1) +
            "-" +
            (date.getDate() < 10 ? "0" + date.getDate() : date.getDate()) +
            " " +
            (date.getHours() < 10 ? "0" + date.getHours() : date.getHours()) +
            ":" +
            (date.getMinutes() < 10
              ? "0" + date.getMinutes()
              : date.getMinutes()) +
            ":" +
            (date.getSeconds() < 10
              ? "0" + date.getSeconds()
              : date.getSeconds());
          timeLst.push(time);
        });
        lst = timeLst;
        if (row.FCnt > 10) {
          // 超过10行时后面的不显示
          timeLst = timeLst.slice(0, 10);
          timeLst[timeLst.length - 1] =
            timeLst[timeLst.length - 1].substr(0, 10) + "...";
        }
        tmpRptTime = tmpRptTime + timeLst.join("<br>");
      }
      return tmpRptTime;
    },
    // 处理状态报告字符串
    showStat (str) {
      let arr = str.split(";");
      let cnt = arr.length;
      if (cnt > 10) {
        let tempArr = arr.slice(0, 10); //显示10行
        tempArr[tempArr.length - 1] =
          tempArr[tempArr.length - 1].substr(0, 3) + "..."; //最后一行加...
        return tempArr.join("<br>");
      } else {
        return arr.join("<br>");
      }
    },
    // 分发状态
    DStatFormatter (row) {
      if (row.DspTime) {
        if (row.DStat) {
          let showData = row.DStat;
          for (let i = 1; i < row.FCnt; i++) {
            showData = showData + ";" + row.DStat;
          }
          let tmpShowStat = this.showStat(showData);
          return tmpShowStat;
        } else {
          if (row.StatLst) {
            let tmpShowStat = this.showStat(row.StatLst);
            return tmpShowStat;
          } else {
            let tmpShowStat = this.showStat(row.Stat);
            return tmpShowStat;
          }
        }
      } else {
        return "";
      }
    },
    // 通道序号
    SeqNoFormatter (row) {
      let seqData = row.SeqNo;
      if (row.SeqLst) {
        let len = Math.round(row.SeqLst.length / row.FCnt);
        let lst = [];
        for (let i = 0; i < row.FCnt; i++) {
          lst[i] = row.SeqLst.substr(i * len, len);
        }
        let str = "";
        if (row.FCnt > 10) {
          let tempArr = lst.slice(0, 10); //显示10行
          tempArr[tempArr.length - 1] =
            tempArr[tempArr.length - 1].substr(0, len - 3) + "..."; //最后一行加...
          str = tempArr.join("<br>");
        } else {
          str = lst.join("<br>");
        }
        seqData = str;
      }
      if (row.OriSeq) {
        let len = Math.round(row.OriSeq.length / row.FCnt);
        let lst = [];
        for (let i = 0; i < row.FCnt; i++) {
          lst[i] = row.OriSeq.substr(i * len, len);
        }
        let str = "";
        if (row.FCnt > 10) {
          let tempArr = lst.slice(0, 10); //显示10行
          tempArr[tempArr.length - 1] =
            tempArr[tempArr.length - 1].substr(0, len - 3) + "..."; //最后一行加...
          str = tempArr.join("<br>");
        } else {
          str = lst.join("<br>");
        }
        seqData = seqData + str;
      }
      return seqData;
    },
    // 分发耗时
    DspTimeConsumeFormatter (data) {
      let time = this.SendTaking(data.RptTime, data.DspTime);
      return time;
    },
    // 回执间隔
    ConsumeFormatter (data) {
      let time = this.SendTaking(data.sndTime, data.CallbackTime);
      return time;
    },
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getTable();
    },
    //导出
    excelExport () {
      var BgDate = new Date(this.listQuery.BgDate).format("Ymd");
      var EdDate = "";
      if (this.listQuery.EdDate == "" || this.listQuery.EdDate == null) {
        EdDate = BgDate;
      } else {
        EdDate = new Date(this.listQuery.EdDate).format("Ymd");
      }
      if (BgDate !== EdDate) {
        this.$message({
          showClose: true,
          message: "只能导出一天的数据",
          type: "error",
        });
        return;
      }
      var exportUrl = mtquery_excel + "?BgDate=" + BgDate + "&EdDate=" + EdDate;
      // let result = [];
      // this.entpModel.Branch.forEach((item, index) => {
      //   let splitResult = item.split("-")[0];
      //   result.push(splitResult);
      // });
      // let formattedResult = result.join(",");
      // if (formattedResult) {
      //   exportUrl = exportUrl + "&Branch=" + formattedResult;
      // }
      if (this.entpModel.Branch) {
        exportUrl = exportUrl + "&Branch=" + this.entpModel.Branch;
      }
      if (this.listQuery.CustNo) {
        exportUrl = exportUrl + "&CustNo=" + this.listQuery.CustNo;
      }
      if (this.listQuery.Phone) {
        exportUrl = exportUrl + "&Phone=" + this.listQuery.Phone;
      }
      if (this.listQuery.ChnlNo) {
        exportUrl = exportUrl + "&ChnlNo=" + this.listQuery.ChnlNo;
      }
      if (this.listQuery.MsgId) {
        exportUrl = exportUrl + "&MsgId=" + this.listQuery.MsgId;
      }
      if (this.listQuery.Stat) {
        exportUrl = exportUrl + "&Stat=" + this.listQuery.Stat;
      }
      if (this.listQuery.MsgCont) {
        exportUrl = exportUrl + "&MsgCont=" + this.listQuery.MsgCont;
      }
      if (this.listQuery.Sign) {
        exportUrl = exportUrl + "&Sign=" + this.listQuery.Sign;
      }
      if (this.listQuery.TeleTp) {
        exportUrl = exportUrl + "&TeleTp=" + this.listQuery.TeleTp;
      }
      if (this.listQuery.Province) {
        exportUrl = exportUrl + "&Province=" + this.listQuery.Province;
      }

      window.location.href =
        exportUrl + "&token=" + encodeURIComponent(store.getters.token);
    },
    //点击短信标识 add by zhy 20230707
    handleIconClick () {
      var id = this.listQuery.MsgId.replace(/(^\s*)|(\s*$)/g, ""); //去掉首尾的空格 add by wcy 20210706
      if (!id) {
        this.$message({
          showClose: true,
          message: "请输入短信标识",
          type: "error",
        });
      } else {
        this.detailObj.dialogFormVisible = true;
        this.detailObj.dialogId = id;
      }
    },
    //双击弹窗事件
    cellDBLClickEvent ({ row }) {
      this.detailObj.dialogId = row.MsgId;
      this.detailObj.dialogFormVisible = true;
    },

    //选中一行
    selectChangeEvent () {
      this.selectData = this.$refs.mtqueryTable.getCheckboxRecords();
    },

    // 点击发送机构 add by zhy 20230703
    handleinstitutionClick () {
      if (this.entpModel.treeData.length === 0) {
        // 避免每次点开都重置选择 add by zzw 20190809
        // this.getCurEntp();
      }
      this.entpModel.entpFormVisible = true;
    },

    //详情 add by zhy 20230703
    getDataDetail () {
      if (this.selectData.length !== 1) {
        this.$message.error("请选择一行！");
        return;
      } else {
        this.detailObj.dialogId = this.selectData[0].MsgId;
        this.detailObj.dialogFormVisible = true;
      }
    },

    // 更新父组件的选中项
    // updateSelectedItems (items) {
    //   this.entpModel.Branch = items;
    // },
    //获取系统渠道 add by zhy 20230707
    getinchList () {
      getinchList().then((res) => {
        let status = "";
        res.data.forEach((item, index) => {
          if (item.state == 1) {
            status = "(已停用)";
          } else {
            status = "";
          }
          item.value = item.inchnl;
          item.label = `${item.inchnl}${status} - ${item.inchnlnm}`;
        });
        this.showModel.minChnlListOptions = res.data;
      });
    },

    //获取产品列表 add by zhy 20230705
    getPrdtIdLst () {
      getPrdtIdLst().then((res) => {
        let status = "";
        res.data.forEach((item, index) => {
          if (item.state == 1) {
            status = "(已停用)";
          } else {
            status = "";
          }
          item.value = item.prdtid;
          item.label = `${item.prdtid}${status} - ${item.prdtname}`;
        });
        this.prdtListOptions = res.data;
      });
    },
    //获取机构列表
    async getLabel (row) {
      // const res = await getEntpNoLst();
      // this.branchList = res;
      await getEntpList().then(res => {
        this.branchList = res.data;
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
    //新增业务渠道 add by zhy 20230731
    inchnlList () {
      getlst().then((res) => {
        res.data.forEach((item, index) => {
          item.value = item.bcode;
          item.label = `${item.bcode} - ${item.bcodenm}`;
        });
        this.inchnlLists = res.data;
      });
    },
    //转换系统渠道格式 add by zhy 20230731
    // inchnlListmatter (data) {
    //   for (var i = 0; i < this.showModel.minChnlListOptions.length; i++) {
    //     if (data == this.showModel.minChnlListOptions[i].value) {
    //       return this.showModel.minChnlListOptions[i].label;
    //     }
    //   }
    // },
    // //转换业务渠道格式 add by zhy 20230731
    // BcodeListmatter (data) {
    //   for (var i = 0; i < this.inchnlLists.length; i++) {
    //     if (data == this.inchnlLists[i].value) {
    //       return this.inchnlLists[i].label;
    //     }
    //   }
    // },
    // prdtListmatter (data) {
    //   for (var i = 0; i < this.prdtListOptions.length; i++) {
    //     if (data == this.prdtListOptions[i].value) {
    //       return this.prdtListOptions[i].label;
    //     }
    //   }
    // },
    // chnlnochanfe (data) {
    //   for (var i = 0; i < this.selectOption.channelListOptions.length; i++) {
    //     if (data == this.selectOption.channelListOptions[i].value) {
    //       return this.selectOption.channelListOptions[i].label;
    //     }
    //   }
    // },
    // serverchange (data) {
    //   for (var i = 0; i < this.selectOption.channelListOptions.length; i++) {
    //     if (data == this.selectOption.channelListOptions[i].value) {
    //       return this.selectOption.channelListOptions[i].value + '-' + this.selectOption.channelListOptions[i].servno;
    //     }
    //   }
    //   return data
    // },
    // // 发送机构格式转换 add by zhy 20230829
    // branchchange (data) {
    //   for (var i = 0; i < this.branchList.length; i++) {
    //     if (data == this.branchList[i].value) {
    //       return this.branchList[i].label;
    //     }
    //   }
    // }
  },
};
</script>

<style scoped>
/deep/ .el-input.is-disabled .el-input__inner {
  color: #000000;
}

/deep/ .el-textarea.is-disabled .el-textarea__inner {
  background-color: #f5f7fa;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

/* 控制搜索条件选框 */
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
.stschnl-popover {
  background-color: white;
  color: #333333;
  font-size: 12px;
}
.popover-label {
  color: gray;
}
.custom-select .el-select__caret {
  display: none;
}
.custom-select .el-input__prefix {
  right: 5%;
}
.sendentpno .vue-treeselect__control {
  height: 26px;
  line-height: 26px;
  margin-top: 4px;
}
.sendentpno .vue-treeselect__placeholder,
.vue-treeselect__single-value {
  line-height: 28px;
}
</style>
