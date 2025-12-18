<!-- 通道发送失败查询 add by zhy 20230706 -->
<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="90px">
      <el-row :gutter="20">
        <!-- <el-col :span="8">
          <el-form-item label="短信账号：">
            <el-select v-model="formModel.custno"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 70%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="8">
          <el-form-item label="发送机构："
                        class="sendentpno">
            <!-- <el-select v-model="formModel.Branch"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 70%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select> -->
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        size="mini"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        style="font-size: 12px;width: 80%"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.Branch" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="日期：">
            <el-date-picker v-model="daterange"
                            size="mini"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            style="width: 70%"
                            placeholder="选择日期范围"
                            :picker-options="showModel.pickerOptions"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="手机号码：">
            <el-input v-model="formModel.phone"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8"
                v-if="showModel.advanceSearchFlag">
          <el-form-item label="发送通道：">
            <el-select v-model="formModel.channel"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 70%">
              <el-option v-for="item in channelListOptions"
                         :key="item.value"
                         :label="item.value +'-'+ item.servno"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="处理状态："
                        v-if="showModel.advanceSearchFlag">
            <el-select v-model="formModel.status"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 70%">
              <el-option v-for="item in statusOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="8">
          <el-form-item label="下行服务号："
                        v-if="showModel.advanceSearchFlag">
            <el-input v-model="formModel.serviceno"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col> -->
        <el-col :span="8">
          <el-form-item label="短信标识："
                        v-if="showModel.advanceSearchFlag">
            <el-input v-model="formModel.msgid"
                      size="mini"
                      placeholder="请输入短信标识"
                      style="width: 70%">
              <i style="cursor: pointer"
                 @click="handleIconClick"
                 slot="suffix"
                 class="el-input__icon el-icon-search"></i>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="短信内容："
                        v-if="showModel.advanceSearchFlag">
            <el-input v-model="formModel.content"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="失败码："
                        v-if="showModel.advanceSearchFlag">
            <el-input v-model="formModel.rspcode"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="签名："
                        v-if="showModel.advanceSearchFlag">
            <el-input v-model="formModel.sign"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="系统渠道："
                        v-if="showModel.advanceSearchFlag">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       style="width:70%;"
                       size="mini"
                       v-model="formModel.InChnl">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in minChnlListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="业务渠道："
                        v-if="showModel.advanceSearchFlag">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       style="width:70%;"
                       size="mini"
                       v-model="formModel.BCode">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in inchnlLists">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <vxe-toolbar :custom="{ immediate: true }"
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="getDataFirstPage">
            搜索
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-edit"
                     @click="getdeatil">
            详情
          </el-button>
          <el-button style="display: inline-block"
                     type="warning"
                     size="mini"
                     @click="showChooseChannel">
            重发
          </el-button>
          <el-button style="display: inline-block"
                     type="warning"
                     size="mini"
                     @click="batReqResend">
            条件重发
          </el-button>
          <el-button style="display: inline-block"
                     type="warning"
                     size="mini"
                     @click="setUndelivSms">
            取消
          </el-button>
          <el-button style="display: inline-block"
                     type="warning"
                     size="mini"
                     @click="batReqCncl">
            条件取消
          </el-button>
          <el-button style="display: inline-block"
                     type="warning"
                     size="mini"
                     @click="synchro">
            立即同步
          </el-button>
          <el-button size="mini"
                     :icon="toggleAdvanceIcon"
                     @click="toggleAdvanceSearch">
            展开
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-tasks"
                     @click="gotoStsFail">
            统计
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="el-icon-printer"
                     @click="excelExport">
            条件导出
          </el-button>
        </template>
      </vxe-toolbar>
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 row-id="id"
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="XTable"
                 :export-config="{}"
                 :column-config="{ resizable: true }"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 :data="tableData"
                 v-loading="loading"
                 @cell-dblclick="cellDBLClickEvent"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent">
        <vxe-table-column v-for="(column, index) in sndfailLists"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'RcvTime'">
            <span>{{ formartDateTimeWithWidth(row.RcvTime) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'SndTime'">
            <span>{{ formartDateTimeWithWidth(row.SndTime) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'FailReason'">
            <span style="color: red">{{ row.FailReason }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'DealTime'">
            <span>{{ formartDateTimeWithWidth(row.DealTime) }}</span>
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field == 'ChnlNo'">
            <span v-if="row.ChnlNo == '*'">
              <span title="*-所有通道"
                    style="color:#1c84c6;">{{row.ChnlNo}}</span>
            </span>
            <span v-else>
              <span v-for="(item, index) in channelListOptions"
                    :key="index">
                <span v-if="item.value == row.ChnlNo">
                  <el-popover placement="right"
                              min-width="320"
                              trigger="click"
                              popper-class="stschnl-popover">
                    <div class="popover-content"
                         v-if="showModel.chnlInfoIsShow">
                      <table>
                        <tr>
                          <td><span class="popover-label">通道名称：</span>{{showModel.chnlInfo.chnlname}}</td>
                        </tr>
                        <tr>
                          <td><span class="popover-label">接口类型：</span>{{showModel.chnlInfo.inttp}}</td>
                          <td><span class="popover-label">链路数：</span>{{showModel.chnlInfo.lnknum}}</td>
                        </tr>
                        <tr>
                          <td><span class="popover-label">接入码：</span>{{showModel.chnlInfo.iserviceno}}</td>
                          <td><span class="popover-label">流速：</span>{{showModel.chnlInfo.speed}}</td>
                        </tr>
                        <tr>
                          <td colspan="2"><span class="popover-label">URL地址：</span>{{showModel.chnlInfo.IUrl}}</td>
                        </tr>
                        <tr>
                          <td colspan="2"
                              style="text-align: right">
                            <span @click="toChnl(row.ChnlNo)"
                                  style="cursor: pointer;color:#409EFF;">查看详情</span>
                          </td>
                        </tr>
                      </table>
                    </div>
                    <span slot="reference"
                          :title="item.label"
                          style="color:#1c84c6;cursor: pointer">{{serverchange(row.ChnlNo)}}</span>
                  </el-popover>
                </span>
              </span>
            </span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'InChnl'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="inchnlListmatter(row.InChnl)">{{ row.InChnl }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'BCode'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="BcodeListmatter(row.BCode)">{{ row.BCode }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'Status'">
            <span style="color:#DEA726;"
                  v-if="row.Status == '0'">未同步</span>
            <span style="color:#1ab394;"
                  v-else-if="row.Status == '1'">已重发</span>
            <span style="color:#676a6c;"
                  v-else-if="row.Status == '2'">已取消</span>
            <span style="color:#ed5666;"
                  v-else-if="row.Status == '7'">同步失败</span>
            <span style="color:#ed5666;"
                  v-else-if="row.Status == '8'">未处理</span>
            <span style="color:#ed5666;"
                  v-else-if="row.Status == '71'">重发失败</span>
            <span style="color:#ed5666;"
                  v-else-if="row.Status == '72'">取消失败</span>
            <span style="color:##1ab394;"
                  v-else-if="row.Status == '91'">待重发</span>
            <span style="color:##676a6c;"
                  v-else-if="row.Status == '92'">待取消</span>
            <span v-else>{{row.Status}}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'Branch'">
            <span style="color: #1c84c6; cursor: pointer; text-align: center"
                  :title="branchchange(row.Branch)">{{ row.Branch }}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager v-if="tablePage.totalResult>0"
                 align="left"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager v-if="tablePage.totalResult>0"
                 align="right"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </el-form>
    <choschnlrsndmodel-dialog ref="choschnlrsndmodelDialog"
                              :visible.sync="chooseChannelResendModel.dialogFormVisible"
                              :validChannelList="chooseChannelResendModel.validChannelList"
                              :channel="chooseChannelResendModel.channel"
                              :Branch="chooseChannelResendModel.Branch"
                              :CustNo="chooseChannelResendModel.CustNo"
                              :MsgId="chooseChannelResendModel.MsgId"
                              :FailId="chooseChannelResendModel.FailId"
                              :RspCode="chooseChannelResendModel.RspCode"
                              :type="chooseChannelResendModel.type"
                              @get-data="GetSndFailList" />
    <Conditionsndfail-dialog ref="conditionsndfailDialog"
                             :visible.sync="cditsndfail.dialogFormVisible"
                             :type="cditsndfail.type"
                             :SendDateRange="daterange"
                             @get-data="GetSndFailList" />
    <Stsfail-dialog ref="stsfailDialog"
                    :visible.sync="stsfail.dialogFormVisible" />
    <sendfailquerydetail-dialog ref="sendfailquerydetailDialog"
                                :visible.sync="sndfaildtl.dialogFormVisible"
                                :MsgId="sndfaildtl.MsgId"
                                :channelListOptions="channelListOptions"
                                :FailId="sndfaildtl.FailId" />
  </div>
</template>

<script>
import store from "@/store";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getChnlNoLst, callFunc, callFuncPost, getinchList } from "@/api/commonApi";
import { paramsToFormData } from "@/utils/tools";
import { sndfailbatresnd, syncfailnow, sndfailRefuse } from "@/api/SMSquery";            // update by csm 20240123
import { sendfailquery_excel } from "@/utils/url";
import ChoschnlrsndmodelDialog from "./components/choschnlrsndmodelDialog.vue";
import ConditionsndfailDialog from "./components/conditionsndfailDialog.vue";
import StsfailDialog from "./components/stsfailDialog.vue";
import sendfailquerydetailDialog from "./components/sendfailquerydetailDialog.vue";
import { getlst } from "@/api/Busscode"
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpList } from "@/api/account";
import { getEntpNo } from "@/api/commonApi";
import { getuserinfo } from "@/api/SMSquery";                   // add by csm 20240123

export default {
  name: "sendfailquery",
  components: {
    ChoschnlrsndmodelDialog,
    ConditionsndfailDialog,
    StsfailDialog,
    sendfailquerydetailDialog,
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
    serverchange (data) {
      const map = new Map();
      this.channelListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //转换系统渠道格式 add by zhy 20230731
    inchnlListmatter (data) {
      const map = new Map();
      this.minChnlListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //转换业务渠道格式 add by zhy 20230731
    BcodeListmatter (data) {
      const map = new Map();
      this.inchnlLists.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    // 发送机构格式转换 add by zhy 20230829
    branchchange (data) {
      const map = new Map();
      this.customerListOptions.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        return `${data}-${entpno}`;
      }
    }
  },
  data () {
    var that = this;
    return {
      formModel: {
        custno: "",
        phone: "",
        channel: "",
        status: "",
        serviceno: "",
        msgid: "",
        content: "",
        sign: "",
        rspcode: "",
        InChnl: "",
        Branch: null, // 发送机构 add by zhy 20230714
        BCode: ""
      },
      customerListOptions: [],
      daterange: [new Date(), new Date()],
      channelListOptions: [],
      statusOptions: [
        { value: "0", label: "未同步" },
        { value: "1", label: "已重发" },
        { value: "2", label: "已取消" },
        { value: "7", label: "同步失败" },
        { value: "8", label: "未处理" },
        { value: "71", label: "重发失败" },
        { value: "72", label: "取消失败" },
        { value: "91", label: "待重发" },
        { value: "92", label: "待取消" },
      ],
      tableData: [],
      loading: false,
      selectData: [],
      sndfailLists: [
        { type: "checkbox", width: 40 },
        {
          field: "Branch",
          title: "发送机构",
          'min-width': 100
        },
        { field: "InsDate", title: "日期", 'min-width': 100 },
        { field: "MsgId", title: "短信标识", 'min-width': '180px' },
        {
          field: "Phone",
          title: "号码",
          'min-width': 120,
          formatter: function (value, row, index) {
            if (value.cellValue.length > 35) {
              return value.cellValue.substring(0, 35) + "...";
            } else {
              return value.cellValue;
            }
          },
        },
        { field: "RcvTime", title: "提交时间", 'min-width': 100 },
        { field: "SndTime", title: "发送时间", 'min-width': 100 },
        { field: "ChnlNo", title: "发送通道", 'min-width': 110 },
        {
          field: 'InChnl',
          title: '系统渠道',
          'min-width': 70
        },
        {
          field: 'BCode',
          title: '业务渠道',
          'min-width': 70
        },
        { field: "SeqNo", title: "返回序号", 'min-width': 70 },
        {
          field: "Status",
          title: "处理状态",
          'min-width': 70
        },
        { field: "RspCode", title: "失败码", 'min-width': 70 },
        { field: "FailReason", title: "失败信息", 'min-width': 120 },
        { field: "DealTime", title: "处理时间", 'min-width': 120 },
        { field: "DealUser", title: "处理人", 'min-width': 70 },
        { field: "Remark", title: "备注", 'min-width': 50 },
      ],
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      //选中放行弹窗信息
      chooseChannelResendModel: {
        validChannelList: [],
        channel: [],
        CustNo: "",
        Branch: null,
        MsgId: "",
        FailId: "",
        RspCode: "",
        type: "sendfail",
        dialogFormVisible: false,
      },
      showModel: {
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now()
          },
        },
        advanceSearchFlag: false,
      },
      //条件重发/取消
      cditsndfail: {
        type: "",
        dialogFormVisible: false,
      },
      //统计
      stsfail: {
        dialogFormVisible: false,
      },
      //详细
      sndfaildtl: {
        MsgId: "",
        FailId: "",
        dialogFormVisible: false,
      },
      minChnlListOptions: [],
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
      DealUser: ""                              // add by csm 20240119   处理人
    };
  },
  async mounted () {
    await this.getEntpNo();
    // await this.GetCustNoList();
    await this.getOrgList();
    await this.GetChnlNoLst();
    await this.GetSndFailList();
    await this.getinchList();
    await this.inchnlList();
    await this.Getmyusername(); //获取操作用户  add by csm 20240123
  },
  methods: {
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.GetSndFailList();
      this.selectData = []              // add by csm 20240119     清空选中的数据
    },
    //获取操作用户                    // add by csm 20240123
    async Getmyusername () {
      const res = await getuserinfo();
      this.DealUser = res.uname;
      console.log('csm-dealuser', this.DealUser);
    },
    //获取短信账号列表
    // async GetCustNoList () {
    //   const list = await getCustNoList();
    //   this.customerListOptions = list;
    // },
    // 获取机构列表
    async getOrgList () {
      await getEntpList().then(res => {
        this.customerListOptions = res.data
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
    //获取通道列表
    async GetChnlNoLst () {
      const res = await getChnlNoLst();
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        this.channelListOptions.push({
          value: data[i].chnlno,
          label: data[i].chnlno + "-" + data[i].chnlname,
          servno: res.data[i].servno
        });
      }
    },
    //获取通道名称
    getChannelName (channelNo) {
      let data = this.channelListOptions;
      for (let i = 0; i < data.length; i++) {
        if (data[i].value === channelNo) {
          return data[i].label;
        }
      }
      return "";
    },
    // 前往通道
    toChnl (item) {
      this.$router.push({ name: "通道管理", params: { chnlno: item } })
    },
    //获取通道发送失败列表(Get请求)
    async GetSndFailList () {
      if ((new Date(this.daterange[1]).getTime() - new Date(this.daterange[0]).getTime()) > 2705600000) {
        this.$message.error('查询时间不能超过限度')
        return
      }

      this.loading = true;
      let params = {};
      params.TrxCode = "qryFailJnl";
      params.BgDate = this.daterange[0].format("Ymd");
      params.EdDate = this.daterange[1].format("Ymd");
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
      if (this.formModel.status) params.DealSts = this.formModel.status;
      // if (this.formModel.phone) params.Phone = this.formModel.phone;
      if (this.formModel.phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.Phone = this.formModel.phone;
        } else {
          this.$message.error('请输入正确的手机号！')
          this.loading = false;
          return false;
        }
      }
      if (this.formModel.channel) params.ChnlNo = this.formModel.channel
      if (this.formModel.msgid) params.MsgId = this.formModel.msgid
      if (this.formModel.content) params.Content = this.formModel.content
      if (this.formModel.rspcode) params.RspCode = this.formModel.rspcode
      if (this.formModel.sign) params.Sign = this.formModel.sign
      if (this.formModel.InChnl) params.InChnl = this.formModel.InChnl
      if (this.formModel.Branch) params.Branch = this.formModel.Branch
      if (this.formModel.BCode) params.BCode = this.formModel.BCode
      const res = await callFunc(params);
      if (res.rspcode == "00000") {
        if (res.HostCode != "000000") {
          this.$message.error(res.HostCode + "-" + res.HostMsg);
          (this.tableData = []), (this.tablePage.totalResult = 0);
        }
        //请求成功，传入上行短信内容
        this.tableData = res.Ds1;
        this.tablePage.totalResult = Number(res.TtlCnt);
      } else if (res.rspcode == "010001") {
        this.tableData = [];
        this.tablePage.totalResult = 0;
      } else if (JSON.stringify(res) === "[]") {
        this.tableData = [];
        this.tablePage.totalResult = 0;
        this.$message.error("请求超时，请重新搜索！");
      } else {
        this.$message.error(res.rspcode + "-" + res.rspmsg);
      }
      this.loading = false;
    },
    //重发(可多选)
    async showChooseChannel () {
      if (this.selectData.length == 0) {
        this.$message.error("请至少选中一项表格内容");
        return;
      }
      if (this.selectData.length == 1) {
        if (this.selectData[0].Status != "8") {
          this.$message.error("只能对未处理的记录进行操作！");
          return;
        }
        let params = {};
        params.TrxCode = "getSValidChnl";
        params.CustNo = this.selectData[0].CustNo;     // update by csm 20240119
        params.MsgId = this.selectData[0].MsgId;
        params.Phone = this.selectData[0].Phone;
        params.MsgCont = this.selectData[0].Content;
        params.Sign = this.selectData[0].Sign;
        params.MsgCnt = this.selectData[0].Cnt;
        params.DealUser = this.DealUser                             // add by csm 20240119
        const res = await callFuncPost(paramsToFormData(params));
        if (res.rspcode == "00000") {
          if (res.HostCode == "000000") {
            //打开弹窗，选择发送通道
            //1.传入请求获取到的通道列表
            let data = res.Ds1;
            this.chooseChannelResendModel.validChannelList = [];
            for (let i = 0; i < data.length; i++) {
              this.chooseChannelResendModel.validChannelList.push({
                value: data[i].ChnlNo,
                label: this.getChannelName(data[i].ChnlNo),
              });
            }
            if (data.length == 1) {
              this.chooseChannelResendModel.channel = data[0].ChnlNo;
            }
            //2.传入CustNo,MsgId,FailId,RspCode
            this.chooseChannelResendModel.CustNo = params.CustNo;                             // update by csm 20240119
            this.chooseChannelResendModel.MsgId = params.MsgId;
            this.chooseChannelResendModel.FailId = this.selectData[0].Id;
            this.chooseChannelResendModel.RspCode = this.selectData[0].RspCode;
            this.chooseChannelResendModel.Branch = this.selectData[0].Branch;                  // add by csm 20240119
            this.chooseChannelResendModel.DealUser = this.DealUser;                // add by csm 20240119
            this.chooseChannelResendModel.type = "sendfail";
            this.chooseChannelResendModel.dialogFormVisible = true;
          } else {
            this.$message.error(res.HostCode + "-" + res.HostMsg);
          }
        } else {
          this.$message.error(res.rspcode + "-" + res.rspmsg);
        }
        // 点击重发按钮后页面刷新  add by csm 20240119
        this.getDataFirstPage()
      } else if (this.selectData.length > 1) {
        let shfStr = "";
        for (let key in this.selectData) {
          if (key != 0) {
            shfStr = shfStr + ",";
          }
          shfStr =
            shfStr +
            '{"CustNo":"' +
            this.selectData[key]["CustNo"] +
            '","Branch":"' +
            this.selectData[key]["Branch"] +                       // update by csm 20240119
            '","DealUser":"' +
            this.DealUser +                       // update by csm 20240122
            '","ChnlNo":"' +
            this.selectData[key]["ChnlNo"] +
            '","MsgId":"' +
            this.selectData[key]["MsgId"] +
            '","FailId":"' +
            this.selectData[key]["Id"] +
            '","RspCode":"' +
            this.selectData[key]["RspCode"] +
            '","Status":"' +
            this.selectData[key]["Status"] +
            '"}';
        }
        this.$confirm(
          "确定将所选的信息重发吗？多条信息重发将按原通道进行发送",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        )
          .then(async () => {
            let params = {};
            params.TrxCode = "chkSmsResnd";
            params.DealUser = this.DealUser;                                        // update by csm 20240123
            params.shfJson = "[" + shfStr + "]";
            const res = await sndfailbatresnd(paramsToFormData(params));
            console.log('csm-sndfilbatresnd', res);
            if (res.rspcode == "00000") {
              if (res.HostCode == "000000") {
                this.$message.success("操作成功");
              } else {
                this.$message.error(
                  // "重发成功条数[ " +
                  // res.sucCnt +
                  // " ]" +
                  // "无效条数[ " +
                  // res.passCnt +
                  // " ]"
                  "重发失败条数[ " +
                  res.failCnt +
                  " ]" +
                  "成功条数[ " +
                  res.sucCnt +
                  " ]" +
                  "无效条数[ " +
                  res.passCnt +
                  " ]"                                      // update by csm 20240123
                );
              }
            } else {
              this.$message.error(
                "重发失败条数[ " +
                res.failCnt +
                " ]" +
                "成功条数[ " +
                res.sucCnt +
                " ]" +
                "无效条数[ " +
                res.passCnt +
                " ]"
              );
            }
            this.GetSndFailList();
            // 点击重发按钮后页面刷新  add by csm 20240119
            this.getDataFirstPage()
          })
          .catch((e) => {
            this.$message.info("已取消");
            // 点击重发按钮后页面刷新  add by csm 20240119
            this.getDataFirstPage()
          });
      }
    },
    //取消(可多选)
    async setUndelivSms () {
      if (this.selectData.length == 0) {
        this.$message.error("请至少选中一项表格内容");
        return;
      }
      if (this.selectData.length == 1) {
        if (this.selectData[0].Status != "8") {
          this.$message.error("只能对未处理的记录进行操作！");
          return;
        }
        this.$confirm(
          "确定终止该信息发送并向机构推送“不能送达”的状态报告吗?取消成功后当前状态为空，待状态分发后自动更新？",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        ).then(async () => {
          let params = {};
          params.TrxCode = "chkSmsUndeliv";
          params.CustNo = this.selectData[0].CustNo;                                  // update by csm 20240119
          params.MsgId = this.selectData[0].MsgId;
          params.FailId = this.selectData[0].Id;
          params.RspCode = this.selectData[0].RspCode;
          params.DealUser = this.DealUser                             // add by csm 20240119
          params.Branch = this.selectData[0].Branch                                 // add by csm 20240119
          const res = await callFuncPost(paramsToFormData(params));
          if (res.rspcode == "00000") {
            if (res.HostCode == "000000") {
              this.$message.success("操作成功");
            } else {
              this.$message.error(res.HostCode + "-" + res.HostMsg);
            }
          } else {
            this.$message.error(res.rspcode + "-" + res.rspmsg);
          }
          // 点击取消按钮后页面刷新  add by csm 20240119
          this.getDataFirstPage()
        });
      } else if (this.selectData.length > 1) {
        let shfStr = "";
        for (let key in this.selectData) {
          if (key != 0) {
            shfStr = shfStr + ",";
          }
          shfStr =
            shfStr +
            '{"CustNo":"' +
            this.selectData[key]["CustNo"] +
            '","Branch":"' +
            this.selectData[key]["Branch"] +                       // update by csm 20240119
            '","DealUser":"' +
            this.DealUser +                       // update by csm 20240122
            '","ChnlNo":"' +
            this.selectData[key]["ChnlNo"] +
            '","MsgId":"' +
            this.selectData[key]["MsgId"] +
            '","FailId":"' +
            this.selectData[key]["Id"] +
            '","RspCode":"' +
            this.selectData[key]["RspCode"] +
            '","Status":"' +
            this.selectData[key]["Status"] +
            '"}';
          this.$confirm(
            "确定终止所选信息发送并向机构推送“不能送达”的状态报告吗？",
            "提示",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            }
          )
            .then(async () => {
              let params = {};
              params.TrxCode = "chkSmsUndeliv";
              params.DealUser = this.DealUser;                           // update by csm 20240123
              params.shfJson = "[" + shfStr + "]";
              const res = await sndfailRefuse(paramsToFormData(params));
              if (res.rspcode == "00000") {
                if (res.HostCode == "000000") {
                  this.$message.success("操作成功");
                } else {
                  this.$message.error(
                    // "取消成功条数[ " +
                    // res.sucCnt +
                    // " ]" +
                    // "无效条数[ " +
                    // res.passCnt +
                    // " ]"
                    "取消失败条数[ " +
                    res.failCnt +
                    " ]" +
                    "成功条数[ " +
                    res.sucCnt +
                    " ]" +
                    "无效条数[ " +
                    res.passCnt +
                    " ]"                                        // update by csm 20240123
                  );
                }
              } else {
                this.$message.error(
                  "取消失败条数[ " +
                  res.failCnt +
                  " ]" +
                  "成功条数[ " +
                  res.sucCnt +
                  " ]" +
                  "无效条数[ " +
                  res.passCnt +
                  " ]"
                );
              }
              this.GetSndFailList();
            })
            .catch((e) => {
              this.$message.info("已取消");
            });
        }
      }
    },
    //统计
    async gotoStsFail () {
      // this.stsfail.dialogFormVisible = true;
      // this.$router.push({ name: "通道发送失败统计" })
      this.$router.push({ name: "stsfailquery" })
    },
    //导出
    async excelExport () {
      let BgDate = this.daterange[0].format("Ymd");
      let EdDate = this.daterange[1].format("Ymd");
      var exportUrl =
        sendfailquery_excel + "?BgDate=" + BgDate + "&EdDate=" + EdDate;
      if (this.formModel.custno) {
        exportUrl = exportUrl + "&CustNo=" + this.formModel.custno;
      }
      if (this.formModel.Branch) {
        exportUrl = exportUrl + "&Branch=" + this.formModel.Branch;
      }
      if (this.formModel.msgid) {
        exportUrl = exportUrl + "&MsgId=" + this.formModel.msgid;
      }
      if (this.formModel.status) {
        exportUrl = exportUrl + "&DealSts=" + this.formModel.status;
      }
      if (this.formModel.phone) {
        exportUrl = exportUrl + "&Phone=" + this.formModel.phone;
      }
      if (this.formModel.channel) {
        exportUrl = exportUrl + "&ChnlNo=" + this.formModel.channel;
      }
      if (this.formModel.content) {
        exportUrl = exportUrl + "&MsgCont=" + this.formModel.content;
      }
      if (this.formModel.serviceno) {
        exportUrl = exportUrl + "&ServiceNo=" + this.formModel.serviceno;
      }
      if (this.formModel.rspcode) {
        exportUrl = exportUrl + "&RspCode=" + this.formModel.rspcode;
      }
      if (this.formModel.sign) {
        exportUrl = exportUrl + "&Sign=" + this.formModel.sign;
      }
      if (this.formModel.InChnl) {
        exportUrl = exportUrl + "&InChnl=" + this.formModel.InChnl;
      }
      if (this.formModel.BCode) {
        exportUrl = exportUrl + "&BCode=" + this.formModel.BCode;
      }
      window.location.href =
        exportUrl + "&token=" + encodeURIComponent(store.getters.token);
    },
    // 更多条件操作
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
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
    //双击事件弹窗
    cellDBLClickEvent ({ row }) {
      this.sndfaildtl.dialogFormVisible = true;
      this.sndfaildtl.MsgId = row.MsgId;
      this.sndfaildtl.FailId = row.Id;
    },
    getdeatil () {
      if (this.selectData.length !== 1) {
        this.$message.error('请选择表格中的一行数据')
      } else {
        this.sndfaildtl.dialogFormVisible = true;
        this.sndfaildtl.MsgId = this.selectData[0].MsgId;
        this.sndfaildtl.FailId = this.selectData[0].Id;
      }
    },
    //条件重发
    batReqResend () {
      this.cditsndfail.type = "resend";
      this.cditsndfail.dialogFormVisible = true;
    },
    //条件取消
    batReqCncl () {
      this.cditsndfail.type = "cncl";
      this.cditsndfail.dialogFormVisible = true;
    },
    //checkbox 选单事件
    selectChangeEvent () {
      this.selectData = this.$refs.XTable.getCheckboxRecords()
      this.UserName = this.selectData[0].DealUser                               // update by csm 20240123
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      // await this.getData();
      await this.GetSndFailList();
    },
    handleIconClick () {
      var id = this.formModel.msgid.replace(/(^\s*)|(\s*$)/g, ""); //去掉首尾的空格 add by wcy 20210706
      if (!id) {
        this.$message({
          showClose: true,
          message: "请输入短信标识",
          type: "error",
        });
      } else {
        this.sndfaildtl.dialogFormVisible = true;
        this.sndfaildtl.MsgId = this.formModel.msgid
        // this.sndfaildtl.MsgId = row.MsgId;
        this.sndfaildtl.FailId = id;
      }
    },
    //获取渠道列表 add by zhy 20230718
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
        this.minChnlListOptions = res.data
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
      })
    },
    /* 批量同步按钮 add by wcy 20221208 */
    synchro () {
      let that = this
      var bgdate = this.timeformatter(this.daterange[0]);
      var eddate = this.timeformatter(this.daterange[1]);
      this.$confirm('是否立即同步' + bgdate + '至' + eddate + '日的未同步短信', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(
          async function () {
            var bgday = that.daterange[0];
            var edday = that.daterange[1];
            var list = [that.timeformatter(bgday)];
            var date = bgday;
            while (date.getTime() < edday.getTime()) {
              date = new Date(date.getTime() + 1000 * 60 * 60 * 24); // 加一天
              list.push(that.timeformatter(date))
            }
            that.datelist = list;
            let scrSucCnt = 0;
            let scrFailCnt = 0;
            for (var key in that.datelist) {
              var cond = {};
              cond.TrxCode = "syncFailNow";
              cond.TrxDate = that.datelist[key];
              await syncfailnow(paramsToFormData(cond)).then(res => {
                if (res.rspcode === '00000') {
                  if (res._hostcode === "000000") {
                    scrSucCnt = scrSucCnt + 1;
                  } else {
                    scrFailCnt = scrFailCnt + 1;
                  }
                } else {
                  scrFailCnt = scrFailCnt + 1;
                }
              })
            }
            that.$message.success('同步成功天数：' + scrSucCnt + '; 同步失败天数：' + scrFailCnt);
          }
        )
    },
    timeformatter (dateStr) {
      const date = new Date(dateStr);
      const year = date.getFullYear(); // 获取年份，结果为 2023
      const month = (date.getMonth() + 1).toString().padStart(2, '0'); // 获取月份，结果为 08，需要进行补齐操作
      const day = date.getDate().toString().padStart(2, '0'); // 获取日期，结果为 04，需要进行补齐操作
      const formattedDate = `${year}${month}${day}`;
      return formattedDate
    },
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
