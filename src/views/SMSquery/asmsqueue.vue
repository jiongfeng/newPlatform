<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <!-- <el-col :span="8">
          <el-form-item label="短信账号：">
            <el-select v-model="formModel.custno"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 60%">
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
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        size="mini"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        style="font-size: 12px;width: 80%"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.Branch" />
            <!-- <el-select v-model="formModel.Branch"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 80%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select> -->
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="提交时间：">
            <el-date-picker v-model="daterange"
                            size="mini"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            style="width: 80%"
                            @change="datechange"
                            placeholder="选择日期范围"
                            :picker-options="showModel.pickerOptions"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="状态：">
            <el-select v-model="formModel.ChkSts"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 80%">
              <el-option v-for="item in statusLstOption"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="短信标识：">
            <el-input size="mini"
                      placeholder="请输入短信标识"
                      style="width:80%"
                      v-model="formModel.MsgId">
              <i style="cursor: pointer"
                 @click="handleIconClick"
                 slot="suffix"
                 class="el-input__icon el-icon-search"></i>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="短信内容：">
            <el-input style="width:80%"
                      size="mini"
                      v-model="formModel.Content"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="手机号码：">
            <el-input style="width:80%"
                      size="mini"
                      v-model="formModel.Phone"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="签名：">
            <el-input placeholder="请输入完整的签名"
                      style="width:80%"
                      size="mini"
                      v-model="formModel.Sign"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="系统渠道：">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       size="mini"
                       style="width:80%;"
                       v-model="formModel.InChnl">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.inChnlListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="业务渠道：">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       size="mini"
                       style="width:80%;"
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
          <el-button size="mini"
                     :icon="toggleAdvanceIcon"
                     @click="toggleAdvanceSearch">
            展开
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
                 @cell-dblclick="cellDBLClickEvent"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent"
                 empty-text="暂无数据"
                 :data="tableData"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in asmsqueueLists"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'DealTime'">
            <span>{{ formartDateTimeWithWidth(row.DealTime) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'RcvTime'">
            <span>{{ formartDateTimeWithWidth(row.RcvTime) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'InChnl'">
            <span style="color:rgb(51, 122, 183);cursor: pointer;"
                  :title="inchnlListmatter(row.InChnl)">{{ row.InChnl }}</span>
          </template>
          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'CustNo'">
            <span v-for="(item,index) in customerListOptions"
                  :key="index">
              <span v-if="item.value == row.CustNo">{{ item.label }}</span>
            </span>
          </template> -->

          <template v-slot="{ row }"
                    v-else-if="column.field == 'ttlcnt'">
            <span>{{ formartDateTimeWithWidth(row.ttlcnt, row.ilgcnt) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'lasttime'">
            <span>{{ formatDateTimebat(row.lasttime) }}</span>
          </template>
          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'ChnlNo'">
            <span style="color:#337ab7">{{ row.ChnlNo }}</span>
          </template> -->
          <template v-slot="{row}"
                    v-else-if="column.field == 'ChnlNo'">
            <span v-if="row.ChnlNo == '*'">
              <span title="*-所有通道"
                    style="color:#1c84c6;cursor: pointer;">{{row.ChnlNo}}</span>
            </span>
            <span v-else>

              <span v-for="(item, index) in chnlOptions"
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
                    v-else-if="column.field == 'BCode'">
            <span style="color:#1c84c6;cursor: pointer;"
                  :title="BcodeListmatter(row.BCode)">{{row.BCode}}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'PrdtId'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="prdtListmatter(row.PrdtId)">{{ row.PrdtId }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'Status'">
            <span v-if="row.Status == '0'"
                  style="color:#DEA726;">待发送</span>
            <span v-else-if="row.Status == '1'"
                  style="color:#1ab394;">已发送</span>
            <span v-else-if="row.Status == '2'"
                  style="color:#ed5666;">发送失败</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'DealUser'">
            <span v-if="row.DealUser">{{ row }}</span>
            <span v-else>-</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'Remark'">
            <span v-if="row.Remark">{{ row }}</span>
            <span v-else>-</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'NextTime'">
            <span>{{ timestampToTime(row.NextTime) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'Branch'">
            <span style="color: #1c84c6; cursor: pointer; text-align: center"
                  :title="branchchange(row.Branch)">{{ row.Branch }}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <!-- 表格分页器 -->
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
    <asms-dialog ref="asmsDialog"
                 :visible.sync="asmswaitdtl.dialogFormVisible"
                 :chnlOptions="chnlOptions"
                 :MsgId="asmswaitdtl.MsgId" />
  </div>
</template>

<script>
import { tobesentgetlst } from "@/api/SMSquery";
import { paramsToFormData } from "@/utils/tools";
import asmsDialog from "./components/asmsDialog.vue";
// import { getEntpNoLst } from "@/utils/commonRequests";
import { getinchList, getChnlNoLst, getPrdtIdLst } from "@/api/commonApi";
import { getlst } from "@/api/Busscode"
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpList } from "@/api/account";
import { getEntpNo } from "@/api/commonApi";

export default {
  name: "asmsqueue",
  components: { asmsDialog, Treeselect },
  computed: {
    formatDateTimebat () {
      return (data) => {
        if (data) {
          return data.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6");
        }
      }
    },
    // 更多条件的图标
    toggleAdvanceIcon () {
      if (this.advanceSearchFlag) {
        return "fa fa-chevron-circle-up";
      } else {
        return "fa fa-chevron-circle-down";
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
    serverchange (data) {
      const map = new Map();
      this.chnlOptions.forEach(item => {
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
    //转换产品格式 add by zhy 20230802
    prdtListmatter () {
      const map = new Map();
      this.prdtListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //转换系统渠道格式 add by zhy 20230731
    inchnlListmatter () {
      const map = new Map();
      this.showModel.inChnlListOptions.forEach(item => {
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
    return {
      formModel: {
        custno: "",
        Status: "",
        reqno: "",
        bgtime: "",
        edtime: "",
        DealUser: '',
        MsgId: '',
        ChkSts: '',
        Content: '',
        Phone: '',
        Sign: '',
        InChnl: '',
        Branch: null, //发送机构 add by zhy 20230714
      },
      asmswaitdtl: {
        dialogFormVisible: false,
        MsgId: ''
      },
      advanceSearchFlag: false,
      statusLstOption: [
        { label: "待发送", value: "0" },
        { label: "已发送", value: "1" },
        { label: "发送失败", value: "2" },
      ],
      daterange: [],
      customerListOptions: [],
      selectData: [],
      tableData: [],
      loading: false,
      asmsqueueLists: [
        { type: "checkbox", width: 35 }, {
          field: 'InsDate',
          visible: false,
          title: '日期',
          'min-width': 80
        }, {
          field: 'MsgId',
          title: '短信标识',
          'min-width': 160
        },
        // {
        //   field: 'CustNo',
        //   title: '短信账号',
        // },
        {
          field: 'Branch',
          title: '发送机构',
          'min-width': 80
        },
        {
          field: 'ChnlNo',
          title: '发送通道',
          'min-width': 110
        }, {
          field: 'InChnl',
          title: '系统渠道',
          'min-width': 70
        }, {
          field: 'BCode',
          title: '业务渠道',
          'min-width': 70
        }, {// 添加产品编号 add by gdc 20190801
          field: 'PrdtId',
          title: '产品编号',
          'min-width': 70
        }, {
          field: 'Phone',
          title: '目的号码',
          'min-width': 120
        }, {// 添加模板编号 add by hxl 20191012
          field: 'TplNo',
          title: '模板编号',
          visible: false,
          'min-width': 90
        }, {
          field: 'RcvTime',
          title: '提交时间',
          'min-width': 150
          // formatter: formatDateTime
        }, {
          field: 'Status',
          title: '状态',
          'min-width': 80
        }, {
          field: 'Content',
          title: '提交的短信内容',
          'min-width': 150
        }, {
          field: 'DealTime',
          title: '处理时间',
          'min-width': 140,
        }, {
          field: 'DealUser',
          title: '处理人',
          'min-width': 70,
          visible: false,
        }, { // add by hxl 20190730
          field: 'NextTime',
          title: '下次发送时间',
          'min-width': 135
        }, {
          field: 'Remark',
          title: '备注',
          'min-width': 50
        }],
      chnlOptions: [],
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      showModel: {
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now()
          },
        },
        inChnlListOptions: []
      },
      inchnlLists: [],
      prdtListOptions: [],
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
    };
  },
  async mounted () {
    // await this.GetCustNoList();
    await this.getEntpNo()
    await this.getOrgList()
    await this.inchnlList()
    await this.getChnlNoLst()
    await this.getPrdtIdLst()
    /* 初始化时间 */
    var dateNow = new Date();
    var date = {
      year: dateNow.getFullYear(),
      month: dateNow.getMonth() + 1,
      day: dateNow.getDate(),
    };
    this.formModel.edtime = date.year + "-" + (date.month >= 10 ? date.month : "0" + date.month) + "-" + (date.day >= 10 ? date.day : "0" + date.day); // 结束时间
    dateNow.setDate(dateNow.getDate());
    date = {
      year: dateNow.getFullYear(),
      month: dateNow.getMonth() + 1,
      day: dateNow.getDate(),
    };
    this.formModel.bgtime =
      date.year +
      "-" +
      (date.month >= 10 ? date.month : "0" + date.month) +
      "-" +
      (date.day >= 10 ? date.day : "0" + date.day); // 开始时间
    this.daterange.push(this.formModel.bgtime);
    this.daterange.push(this.formModel.edtime);
    await this.GetAsmsQueueList();
    await this.getinchList();
  },
  methods: {
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.GetAsmsQueueList();
    },
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.GetAsmsQueueList();
    },
    //获取短信账号列表
    // async GetCustNoList () {
    //   const list = await getCustNoList();
    //   this.customerListOptions = list;
    // },
    //获取待发送列表
    async GetAsmsQueueList () {
      const startDate = new Date(this.daterange[0]);
      const endDate = new Date(this.daterange[1]);
      // 获取起始日期所在的年份和月份
      const startYear = startDate.getFullYear();
      const startMonth = startDate.getMonth();
      // 获取结束日期所在的年份和月份
      const endYear = endDate.getFullYear();
      const endMonth = endDate.getMonth();
      // 计算起始日期所在月份的天数
      const daysInStartMonth = new Date(startYear, startMonth + 1, 0).getDate();
      // 计算结束日期所在月份的天数
      const daysInEndMonth = new Date(endYear, endMonth + 1, 0).getDate();
      // 计算起始日期的时间戳
      const startTime = startDate.getTime();
      // 计算结束日期的时间戳
      const endTime = endDate.getTime();
      // 计算时间差（单位：毫秒）
      const timeDifference = endTime - startTime;
      // 计算一个月的毫秒数
      const oneMonthInMillis = daysInStartMonth * 24 * 60 * 60 * 1000;
      if (timeDifference > oneMonthInMillis) {
        this.$message.error('查询时间不能超过一个月！');
        return;
      }
      this.loading = true;
      let params = {};
      params.BgDate = this.formModel.bgtime.replace(/-/g, '');
      params.EdDate = this.formModel.edtime.replace(/-/g, '');
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
      if (this.formModel.ChkSts) params.ChkSts = this.formModel.ChkSts;
      if (this.formModel.MsgId) params.MsgId = this.formModel.MsgId;
      if (this.formModel.Content) params.Content = this.formModel.Content;
      // if (this.formModel.Phone) params.Phone = this.formModel.Phone;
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
      if (this.formModel.Sign) params.Sign = this.formModel.Sign;
      if (this.formModel.InChnl) params.InChnl = this.formModel.InChnl;
      if (this.formModel.Branch) params.Branch = this.formModel.Branch;
      if (this.formModel.BCode) params.BCode = this.formModel.BCode;
      params.TrxCode = "qryQueJnl";
      await tobesentgetlst(paramsToFormData(params)).then(res => {
        if (res.rspcode !== "00000") {
          // this.$message.error(res.rspcode + "-" + res.rspmsg);
          this.tableData = [];
          this.tablePage.totalResult = 0;
        } else {
          var newRows = [];
          if (this.formModel.ChkSts == "2") {
            newRows = res.Ds1;
          } else {
            for (var i = 0; i < res.Ds1.length; i++) {
              if (res.Ds1[i].ChkSts != "2") {
                newRows.push(res.Ds1[i]);
              }
            }
          }
          this.tableData = newRows;
          this.tablePage.totalResult = Number(res.TtlCnt);
        }
      });

      this.loading = false;
    },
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
    //日期变更事件
    datechange () {
      this.formModel.bgtime = "20" + this.daterange[0].format("ymd");
      this.formModel.edtime = "20" + this.daterange[1].format("ymd");
    },
    // 短信标识搜索按钮 add by csm 20240103
    handleIconClick () {
      var id = this.formModel.MsgId.replace(/(^\s*)|(\s*$)/g, ""); //去掉首尾的空格 add by wcy 20210706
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
    // 更多条件操作
    toggleAdvanceSearch () {
      this.advanceSearchFlag = !this.advanceSearchFlag;
    },
    // 获取通道列表
    async getChnlNoLst () {
      let that = this
      this.chnlOptions = []
      const res = await getChnlNoLst()
      if (res.rspcode === "00000") {
        let data = res.data;
        for (let i = 0; i < data.length; i++) {
          that.chnlOptions.push({
            value: data[i].chnlno,
            label: data[i].chnlno + "-" + data[i].chnlname,
            servno: res.data[i].servno
          })
        }
      }
    },
    // 时间戳转换成时间 add by zhy 20230706
    timestampToTime (timestamp) {
      var date = new Date(timestamp * 1000);//时间戳为10位需*1000，时间戳为13位的话不需乘1000
      var Y = date.getFullYear() + '-';
      var M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-';
      var D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ' ';
      var h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':';
      var m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':';
      var s = (date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds());
      return Y + M + D + h + m + s;
    },
    //点击详情 add by zhy 20230707
    getdetail () {
      if (this.selectData.length !== 1) {
        this.$message.error('请选择一行')
      } else {
        this.asmswaitdtl.MsgId = this.selectData[0].MsgId
        this.asmswaitdtl.dialogFormVisible = true
      }
    },
    //双击
    cellDBLClickEvent ({ row }) {
      this.asmswaitdtl.MsgId = row.MsgId
      this.asmswaitdtl.dialogFormVisible = true
    },
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = this.$refs.XTable.getCheckboxRecords();
    },
    //获取机构列表 add by zhy 20230718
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
    //获取系统渠道 add by zhy 20230707
    getinchList () {
      getinchList().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.inchnl
          item.label = `${item.inchnl} - ${item.inchnlnm}`
          this.showModel.inChnlListOptions.push(item)
        })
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
    //获取产品列表 add by zhy 20230705
    getPrdtIdLst () {
      getPrdtIdLst().then(res => {
        let status = ''
        res.data.forEach((item, index) => {
          if (item.state == 1) {
            status = '(已停用)'
          } else {
            status = ''
          }
          item.value = item.prdtid
          item.label = `${item.prdtid}${status} - ${item.prdtname}`
        })
        this.prdtListOptions = res.data
      })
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
