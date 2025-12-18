<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <!-- <el-col :span="6">
          <el-form-item label="短信账号：">
            <el-select v-model="formModel.CustNo"
                       filterable
                       clearable
                       size="mini"
                       style="width: 100%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="6">
          <el-form-item label="发送机构："
                        class="sendentpno">
            <!-- <el-select v-model="formModel.Branch"
                       filterable
                       clearable
                       size="mini"
                       style="width: 100%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select> -->

            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        style="font-size: 12px;"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.Branch" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="提交日期：">
            <el-date-picker v-model="daterange"
                            size="mini"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            style="width: 100%"
                            :picker-options="showModel.pickerOptions"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="状态：">
            <el-select v-model="formModel.ChkSts"
                       filterable
                       clearable
                       size="mini"
                       style="width: 100%">
              <el-option v-for="item in statusOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="短信标识：">
            <el-input v-model="formModel.MsgId"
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
      </el-row>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="短信内容："
                        v-if="showModel.advanceSearchFlag">
            <el-input v-model="formModel.Content"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="手机号码："
                        v-if="showModel.advanceSearchFlag">
            <el-input v-model="formModel.Phone"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="签名："
                        v-if="showModel.advanceSearchFlag">
            <el-input v-model="formModel.Sign"
                      size="mini"
                      placeholder="请输入完整的签名"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="等待类型："
                        v-if="showModel.advanceSearchFlag">
            <el-select v-model="formModel.WaitTp"
                       filterable
                       clearable
                       size="mini"
                       style="width: 100%">
              <el-option v-for="item in waittpOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="系统渠道："
                        v-if="showModel.advanceSearchFlag">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       style="width:100%;"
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
        <el-col :span="6">
          <el-form-item label="业务渠道："
                        v-if="showModel.advanceSearchFlag">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       style="width:100%;"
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
                     @click="getdetail">
            详情
          </el-button>
          <el-button style="display: inline-block"
                     type="warning"
                     size="mini"
                     @click="showChooseChannel">
            放行
          </el-button>
          <el-button style="display: inline-block"
                     type="warning"
                     size="mini"
                     @click="batrsend">
            条件放行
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
                     @click="batcncl">
            条件取消
          </el-button>
          <el-button size="mini"
                     :icon="toggleAdvanceIcon"
                     @click="toggleAdvanceSearch">
            展开
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="el-icon-printer"
                     @click="excelExport">
            Excel导出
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
        <vxe-table-column v-for="(column, index) in asmswLists"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'RcvTime'">
            <span>{{ formartDateTimeWithWidth(row.RcvTime) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'DealTime'">
            <span>{{ formartDateTimeWithWidth(row.DealTime) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'Branch'">
            <span style="color: #1c84c6; cursor: pointer; text-align: center"
                  :title="branchchange(row.Branch)">{{ row.Branch }}</span>
          </template>
          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'ChnlNo'">
            <span style="color:#337ab7;">{{ row.ChnlNo}}</span>
          </template> -->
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
                  :title="inchnlListmatter (row.InChnl)">{{ row.InChnl }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'BCode'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="BcodeListmatter (row.BCode)">{{ row.BCode }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'WaitTp'">
            <span style="color:#ed5666;"
                  v-if="row.WaitTp == 'DEFCHK'">默认审核</span>
            <span style="color:#ed5666;"
                  v-else-if="row.WaitTp == 'NOTPL'">未匹配短信模板</span>
            <span style="color:#ed5666;"
                  v-else-if="row.WaitTp == 'FPRDT'">产品属性</span>
            <span style="color:#ed5666;"
                  v-else-if="row.WaitTp == 'NoRoute'">无可用路由</span>
            <span style="color:#ed5666;"
                  v-else-if="row.WaitTp.substring(0, 1) == 'W'">
              {{'触发敏感词编码' + row.WaitTp.substring(1, row.WaitTp.length)}}
            </span>
            <span v-else>{{ row.WaitTp }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'Status'">
            <span v-if="row.Status == 0"
                  style="color:#ed5666;">待审核</span>
            <span v-else-if="row.Status == 1"
                  style="color:#1ab394;">审核通过</span>
            <span v-else-if="row.Status == 2"
                  style="color:#1ab394;">审核拒绝</span>
            <span v-else-if="row.Status == 91"
                  style="color:#676a6c;">审核通过，待处理</span>
            <span v-else-if="row.Status == 92"
                  style="color:#676a6c;">审核拒绝，待处理</span>
            <span v-else-if="row.Status == 72"
                  style="color:#676a6c;">拒绝处理失败</span>
            <span v-else>{{row.Status}}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager v-show="tablePage.totalResult>0"
                 align="left"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager v-show="tablePage.totalResult>0"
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
                              :CustNo="chooseChannelResendModel.CustNo"
                              :MsgId="chooseChannelResendModel.MsgId"
                              :type="chooseChannelResendModel.type"
                              :Branch="chooseChannelResendModel.Branch"
                              @get-data="GetASmsWaitList" />
    <conditionasms-dialog ref="conditionasmsDialog"
                          :visible.sync="cditasms.dialogFormVisible"
                          :type="cditasms.type"
                          @get-data="GetASmsWaitList" />
    <asmswaitquerydetail-dialog ref="asmswaitquerydetailDialog"
                                :visible.sync="asmswaitdtl.dialogFormVisible"
                                :newWaitTp="newWaitTp"
                                :channelListOptions="channelListOptions"
                                :MsgId="asmswaitdtl.MsgId" />
  </div>
</template>

<script>
import store from "@/store";
import { callFunc, callFuncPost, getChnlNoLst, getinchList } from "@/api/commonApi";
import { getEntpNoLst } from "@/utils/commonRequests";
import { paramsToFormData } from "@/utils/tools";
import { getuserinfo, batresend, SetUndelivSms } from "@/api/SMSquery";
import { asmswaitquery_excel } from "@/utils/url";
import ChoschnlrsndmodelDialog from "./components/choschnlrsndmodelDialog.vue";
import ConditionasmsDialog from "./components/conditionasmsDialog.vue";
import AsmswaitquerydetailDialog from "./components/asmswaitquerydetailDialog.vue";
import { getlst } from "@/api/Busscode"
import { deepClone, paging } from "@/utils";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"
import { getEntpList } from "@/api/account";

export default {
  name: "asmswaitquery",
  components: {
    ChoschnlrsndmodelDialog,
    ConditionasmsDialog,
    AsmswaitquerydetailDialog,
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
    },
    serverchange (data) {
      const map = new Map();
      this.channelListOptions.forEach(item => {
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
  },
  data () {
    return {
      formModel: {
        CustNo: "",
        ChkSts: "",
        WaitTp: "",
        MsgId: "",
        Content: "",
        Phone: "",
        Sign: "",
        Branch: null, // 发送机构 add by zhy 20230714
        InChnl: "",
        BCode: "",
      },
      customerListOptions: [],
      daterange: [new Date(), new Date()],
      statusOptions: [
        { value: "0", label: "待审核" },
        { value: "1", label: "审核通过" },
        { value: "2", label: "审核拒绝" },
        { value: "91", label: "审核通过，待处理" },
        { value: "92", label: "审核拒绝，待处理" },
      ],
      waittpOptions: [
        { value: "DEFCHK", label: "默认审核" },
        { value: "NOTPL", label: "未匹配短信模板" },
        { value: "FPRDT", label: "产品属性" },
        { value: "KEYWORD", label: "命中敏感词" },
        { value: "DAYLMT", label: "超日限额" },
        { value: "NoRoute", label: "无可用路由" },
        { value: "INVLDTM", label: "不在发送时间段" },
      ],
      tableData: [],
      loading: false,
      asmswLists: [
        { type: "checkbox", visible: true, width: 40 },
        { field: "InsDate", title: "日期", 'min-width': 100, visible: false },
        { field: "MsgId", title: "短信标识", visible: true, 'min-width': 160 },
        { field: "Branch", title: "发送机构", visible: true, 'min-width': 80 },
        { field: "ChnlNo", title: "发送通道", visible: true, 'min-width': 100 },
        { field: "InChnl", title: "系统渠道", visible: true, 'min-width': 70 },
        { field: "BCode", title: "业务渠道", visible: true, 'min-width': 70 },
        { field: "Phone", title: "目的号码", visible: true, 'min-width': 100 },
        { field: "RcvTime", title: "提交时间", visible: true, 'min-width': 160 },
        {
          field: "WaitTp",
          title: "等待类型",
          visible: true,
          'min-width': 150,
        },
        {
          field: "Status",
          title: "状态",
          visible: true,
          'min-width': 130,
        },
        {
          field: "Content",
          title: "提交的短信内容",
          visible: true,
          'min-width': 250,
        },
        {
          field: "DealTime",
          title: "处理时间",
          visible: true,
          'min-width': 140,
        },
        { field: "DealUser", title: "处理人", visible: true, 'min-width': 110 },
        { field: "Remark", title: "备注", visible: true, 'min-width': 60 },
      ],
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      selectTableData: [],
      channelListOptions: [],
      //选中放行弹窗信息
      chooseChannelResendModel: {
        validChannelList: [],
        channel: [],
        CustNo: "",
        MsgId: "",
        type: "asmswait",
        dialogFormVisible: false,
        Branch: "",
      },
      showModel: {
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now()
            // return time.getTime() > Date.now() || time.getTime() < new Date().setDate(new Date().getDate() - 7)
          },
        },
        advanceSearchFlag: false,
      },
      //条件放行/取消弹窗信息
      cditasms: {
        dialogFormVisible: false,
        type: "",
      },
      //详情弹窗
      asmswaitdtl: {
        dialogFormVisible: false,
        MsgId: "",
      },
      minChnlListOptions: [],
      inchnlLists: [],
      newWaitTp: '',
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
    };
  },
  async mounted () {
    // await this.GetCustNoList();
    await this.getEntpNo();
    await this.getOrgList();
    await this.GetASmsWaitList();
    await this.GetChnlNoLst();
    await this.Getmyusername(); //获取操作用户
    await this.getinchList();
    await this.inchnlList();
  },
  methods: {
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.GetASmsWaitList();
    },
    //获取机构列表
    // async GetCustNoList () {
    //   const list = await getCustNoList();
    //   this.customerListOptions = list;
    // },
    // 获取机构列表
    async getOrgList () {
      // await getEntpNoLst().then(res => {
      //   this.customerListOptions = res
      // })
      await getEntpList().then(res => {
        this.customerListOptions = res.data;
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
    //获取人工审核短信列表
    async GetASmsWaitList () {
      if ((new Date(this.daterange[1]).getTime() - new Date(this.daterange[0]).getTime()) > 2505600000) {
        this.$message.error('查询时间不能超过限度')
        return
      }
      this.loading = true;
      let params = {};
      for (let p in this.formModel) {
        if (this.formModel[p]) {
          params[p] = this.formModel[p];
        }
      }
      if (this.formModel.Phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.Phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.Phone = this.formModel.Phone;
        } else {
          this.$message.error('请输入正确的手机号！')
          this.loading = false;
          return false;
        }
      }
      params.TrxCode = "qryWaitJnl";
      params.BgDate = this.daterange[0].format("Ymd");
      params.EdDate = this.daterange[1].format("Ymd");
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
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
    //获取操作用户
    async Getmyusername () {
      const res = await getuserinfo();
      this.DealUser = res.uname;
    },
    //放行(可多选)
    async showChooseChannel () {
      if (this.selectTableData.length == 0) {
        this.$message.error("请至少选中一项表格内容");
        return;
      }
      if (this.selectTableData.length == 1) {
        if (this.selectTableData[0].Status != "0") {
          this.$message.error("只能对待审核的记录进行操作！");
          return;
        }
        let params = {};
        params.TrxCode = "getSValidChnl";
        params.CustNo = this.selectTableData[0].CustNo;
        params.Branch = this.selectTableData[0].Branch;
        params.MsgId = this.selectTableData[0].MsgId;
        params.Phone = this.selectTableData[0].Phone;
        params.MsgCont = this.selectTableData[0].Content;
        params.Sign = this.selectTableData[0].Sign;
        params.InChnl = this.selectTableData[0].InChnl;
        params.ExtraNo = this.selectTableData[0].ExtraNo;
        params.MsgCnt = this.selectTableData[0].Cnt;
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
            //2.传入CustNo,MsgId,type
            this.chooseChannelResendModel.CustNo = params.CustNo;
            this.chooseChannelResendModel.Branch = params.Branch;
            this.chooseChannelResendModel.MsgId = params.MsgId;
            this.chooseChannelResendModel.type = "asmswait"
            this.chooseChannelResendModel.dialogFormVisible = true;
          } else {
            this.$message.error(res.HostCode + "-" + res.HostMsg);
          }
        } else {
          this.$message.error(res.rspcode + "-" + res.rspmsg);
        }
      } else if (this.selectTableData.length > 1) {
        // 超过1条选中
        let shfStr = "";
        for (let key in this.selectTableData) {
          if (key != 0) {
            shfStr += ",";
          }
          // shfStr +=
          //   '{"CustNo":"' +
          //   this.selectTableData[key]["CustNo"] +
          //   '","MsgId":"' +
          //   this.selectTableData[key]["MsgId"] +
          //   '","Status":"' +
          //   this.selectTableData[key]["Status"] +
          //   '"}';
          shfStr +=
            '{"CustNo":"' +
            this.selectTableData[key]["CustNo"] +
            '","Branch":"' +
            this.selectTableData[key]["Branch"] +
            '","MsgId":"' +
            this.selectTableData[key]["MsgId"] +
            '","Status":"' +
            this.selectTableData[key]["Status"] +
            '"}';
        }
        let params = {};
        params.TrxCode = "chkWaitSms";
        params.DealUser = this.DealUser;
        params.shfJson = "[" + shfStr + "]";
        this.$confirm(
          "确定放行选中的" + this.selectTableData.length + "条短信吗?",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        )
          .then(async () => {
            const res = await batresend(paramsToFormData(params));
            if (res.rspcode == "00000") {
              this.$message.success(
                "操作成功！放行成功条数[ " +
                res.sucCnt +
                " ]" +
                "无效条数[ " +
                res.passCnt +
                " ]"
              );
            } else {
              this.$message.error(
                "放行失败条数[ " +
                res.failCnt +
                " ]成功条数[ " +
                res.sucCnt +
                " ]无效条数[ " +
                res.passCnt +
                " ]"
              );
            }
            this.GetASmsWaitList();
          })
          .catch(() => {
            this.$message.info("已取消放行");
          });
      }
    },
    //取消(可多选)
    async setUndelivSms () {
      if (this.selectTableData.length == 0) {
        this.$message.error("请至少选择一行记录");
        return;
      }
      if (this.selectTableData.length == 1) {
        if (this.selectTableData[0].Status != "0") {
          this.$message.error("只能对待审核的记录进行操作");
          return;
        }
        let params = {};
        params.TrxCode = "chkWaitSms";
        params.ChkResult = "92";
        params.DealUser = this.DealUser;
        params.CustNo = this.selectTableData[0].CustNo;
        params.Branch = this.selectTableData[0].Branch;
        params.MsgId = this.selectTableData[0].MsgId;
        params.ChnlNo = this.selectTableData[0].ChnlNo;
        this.$confirm(
          "确定终止该信息发送并向机构推送“不能送达”的状态报告吗?",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        )
          .then(async () => {
            const res = await callFuncPost(paramsToFormData(params));
            if (res.rspcode === "00000") {
              if (res.HostCode === "000000") {
                this.$message.success("操作成功");
                this.GetASmsWaitList();
              } else {
                this.$message.error(res.HostCode + "-" + res.HostMsg);
              }
            }
            // else {
            //   /* 弹出框提示错误 */
            //   this.$message.error(res.rspcode + "-" + res.rspmsg);
            // }
            this.GetASmsWaitList();
          })
          .catch(() => {
            this.$message.info("已取消");
          });
      } else if (this.selectTableData.length > 1) {
        // 超过1条选中
        let shfStr = "";
        for (let key in this.selectTableData) {
          if (key != 0) {
            shfStr += ",";
          }
          // shfStr +=
          //   '{"CustNo":"' +
          //   this.selectTableData[key]["CustNo"] +
          //   '","MsgId":"' +
          //   this.selectTableData[key]["MsgId"] +
          //   '","Status":"' +
          //   this.selectTableData[key]["Status"] +
          //   '"}';
          shfStr +=
            '{"Branch":"' +
            this.selectTableData[key]["Branch"] +
            '","MsgId":"' +
            this.selectTableData[key]["MsgId"] +
            '","CustNo":"' +
            this.selectTableData[key]["CustNo"] +
            '","Status":"' +
            this.selectTableData[key]["Status"] +
            '"}';
        }
        let params = {};
        params.TrxCode = "chkWaitSms";
        params.DealUser = this.DealUser;
        params.shfJson = "[" + shfStr + "]";
        this.$confirm(
          "确定终止所选信息发送并向机构推送“不能送达”的状态报告吗?",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        )
          .then(async () => {
            const res = await SetUndelivSms(paramsToFormData(params));
            if (res.rspcode == "00000") {
              this.$message.success(
                "操作成功！取消成功条数[ " +
                res.sucCnt +
                " ]" +
                "无效条数[ " +
                res.passCnt +
                " ]"
              );
            } else {
              this.$message.error(
                "取消失败条数[ " +
                res.failCnt +
                " ]成功条数[ " +
                res.sucCnt +
                " ]无效条数[ " +
                res.passCnt +
                " ]"
              );
            }
            this.GetASmsWaitList();
          })
          .catch(() => {
            this.$message.info("已取消");
          });
      }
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
      var data = this.channelListOptions;
      for (var i = 0; i < data.length; i++) {
        if (data[i].value === channelNo) {
          return data[i].label;
        }
      }
      return "";
    },

    // 更多条件操作
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.GetASmsWaitList();
    },
    //导出
    async excelExport () {
      let BgDate = this.daterange[0].format("Ymd");
      let EdDate = this.daterange[1].format("Ymd");
      var exportUrl =
        asmswaitquery_excel + "?BgDate=" + BgDate + "&EdDate=" + EdDate;
      // if (this.formModel.CustNo) {
      //   exportUrl = exportUrl + "&CustNo=" + this.formModel.CustNo;
      // }
      if (this.formModel.Branch) {
        exportUrl = exportUrl + "&Branch=" + this.formModel.Branch;
      }
      if (this.formModel.ChkSts) {
        exportUrl = exportUrl + "&ChkSts=" + this.formModel.ChkSts;
      }
      if (this.formModel.Phone) {
        exportUrl = exportUrl + "&Phone=" + this.formModel.Phone;
      }
      if (this.formModel.Content) {
        exportUrl = exportUrl + "&MsgCont=" + this.formModel.Content;
      }
      if (this.formModel.MsgId) {
        exportUrl = exportUrl + "&MsgId=" + this.formModel.MsgId;
      }
      if (this.formModel.Sign) {
        exportUrl = exportUrl + "&Sign=" + this.formModel.Sign;
      }
      if (this.formModel.InChnl) {
        exportUrl = exportUrl + "&InChnl=" + this.formModel.InChnl;
      }
      if (this.formModel.WaitTp) {
        exportUrl = exportUrl + "&WaitTp=" + this.formModel.WaitTp;
      }
      if (this.formModel.BCode) {
        exportUrl = exportUrl + "&BCode=" + this.formModel.BCode;
      }
      window.location.href =
        exportUrl + "&token=" + encodeURIComponent(store.getters.token);
    },
    // 格式化时间add by zhy 20230706
    formartDateTimeWithWidth (data) {
      if (data) {
        data = data.replace(
          /^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/,
          "$1-$2-$3 $4:$5:$6"
        );
        return data;
      }
      return data;
    },
    //条件放行
    batrsend () {
      this.cditasms.type = "resend";
      this.cditasms.dialogFormVisible = true;
    },
    //条件取消
    batcncl () {
      this.cditasms.type = "cncl";
      this.cditasms.dialogFormVisible = true;
    },
    //点击短信标识 add by csm 20240103
    handleIconClick () {
      var id = this.formModel.MsgId.replace(/(^\s*)|(\s*$)/g, ""); //去掉首尾的空格 add by wcy 20210706
      if (!id) {
        this.$message({
          showClose: true,
          message: "请输入短信标识",
          type: "error",
        });
      } else {
        this.asmswaitdtl.dialogFormVisible = true;
        this.asmswaitdtl.MsgId = this.formModel.MsgId;
      }
    },
    //双击事件
    cellDBLClickEvent ({ row }) {
      this.asmswaitdtl.dialogFormVisible = true;
      if (row.WaitTp == 'DEFCHK') {
        this.newWaitTp = '默认审核'
      } else if (row.WaitTp == 'NOTPL') {
        this.newWaitTp = '未匹配短信模板'
      }
      else if (row.WaitTp == 'FPRDT') {
        this.newWaitTp = '产品属性'
      } else if (row.WaitTp == 'NoRoute') {
        this.newWaitTp = '无可用路由'
      } else if (row.WaitTp == 'W') {
        this.newWaitTp = '触发敏感词编码' + row.WaitTp.substring(1, row.WaitTp.length)
      } else {
        this.newWaitTp = row.WaitTp
      }
      this.asmswaitdtl.MsgId = row.MsgId;
    },
    //表格选单事件
    selectChangeEvent () {
      this.selectTableData = this.$refs.XTable.getCheckboxRecords();
    },
    //获取系统渠道 add by zhy 20230707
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

    // 前往通道
    toChnl (item) {
      this.$router.push({ name: "通道管理", params: { chnlno: item } })
    },
    //详情弹窗
    getdetail () {
      if (this.selectTableData.length !== 1) {
        this.$message.error('请选择一行')
      } else {
        this.asmswaitdtl.dialogFormVisible = true;
        if (this.selectTableData[0].WaitTp == 'DEFCHK') {
          this.newWaitTp = '默认审核'
        } else if (this.selectTableData[0].WaitTp == 'NOTPL') {
          this.newWaitTp = '未匹配短信模板'
        }
        else if (this.selectTableData[0].WaitTp == 'FPRDT') {
          this.newWaitTp = '产品属性'
        } else if (this.selectTableData[0].WaitTp == 'NoRoute') {
          this.newWaitTp = '无可用路由'
        } else if (this.selectTableData[0].WaitTp == 'W') {
          this.newWaitTp = '触发敏感词编码' + this.selectTableData[0].WaitTp.substring(1, this.selectTableData[0].WaitTp.length)
        } else {
          this.newWaitTp = this.selectTableData[0].WaitTp
        }
        this.asmswaitdtl.MsgId = this.selectTableData[0].MsgId;
      }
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
