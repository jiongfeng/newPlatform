<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <!-- <el-col :span="8">
          <el-form-item label="短信账号：">
            <el-select v-model="formModel.CustNo"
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
                        style="font-size: 12px;width: 70%"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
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
            <el-input v-model="formModel.Phone"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="showModel.advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="错误码：">
            <el-input v-model="formModel.ErrCode"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="接入方式：">
            <el-input v-model="formModel.IntfIn"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="远端IP：">
            <el-input v-model="formModel.RemoteIp"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="showModel.advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="批次号：">
            <el-input style="width:70%"
                      size="mini"
                      v-model="formModel.MulExt"></el-input>
          </el-form-item>
        </el-col>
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
                     @click="detail">
            详情
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-tasks"
                     @click="gotoStsSbmtFail">
            统计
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
        <vxe-table-column v-for="(column, index) in sbmtFailLists"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'RcvTime'">
            <span>{{ formartDateTimeWithWidth(row.RcvTime) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'Phone'">
            <span v-if="row.Phone.length > 64"
                  style="color:#337ab7;">{{ row.Phone.substring(0, 64) }} + "..." </span>
            <span v-else
                  style="color:#337ab7;">
              {{ row.Phone }}
            </span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'Product'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="prdtListmatter(row.Product)">
              {{ row.Product }}
            </span>
          </template>

          <template v-slot="{ row }"
                    v-else-if="column.field == 'InChnl'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="inchnlListmatter(row.InChnl)">
              {{ row.InChnl }}
            </span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'BCode'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="BcodeListmatter(row.BCode)">
              {{ row.BCode}}
            </span>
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
    <sbmtfailquerydetail-dialog ref="SbmtfailquerydetailDialog"
                                :visible.sync="sbmtfaildtl.dialogFormVisible"
                                :Id="sbmtfaildtl.Id" />
  </div>
</template>

<script>
import store from "@/store";
import { getEntpNoLst } from "@/utils/commonRequests";
import { paramsToFormData } from "@/utils/tools";
import { callFunc, getinchList, getPrdtIdLst } from "@/api/commonApi";
import { intfrspcodegetList } from "@/api/SMSquery";
import { submitfailquery_excel } from "@/utils/url";
import SbmtfailquerydetailDialog from "./components/sbmtfailquerydetailDialog.vue";
import { getlst } from "@/api/Busscode"
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "submitfailquery",
  components: { SbmtfailquerydetailDialog, Treeselect },
  data () {
    var that = this;
    return {
      formModel: {
        CustNo: "",
        Phone: "",
        ErrCode: "",
        IntfIn: "",
        RemoteIp: "",
        MulExt: "",
        InChnl: "",
        Branch: null, //发送机构 add by zhy 20230714
      },
      prdtListOptions: [],
      selectData: [],
      daterange: [new Date(), new Date()],
      customerListOptions: [],
      tableData: [],
      loading: false,
      errorCodeList: [],
      sbmtFailLists: [
        { type: "checkbox", width: 40 },
        { field: "Id", title: "Id", visible: false },
        // {
        //   field: "CustNo",
        //   title: "短信账号",
        //   formatter: function (value, row, index) {
        //     for (let i = 0; i < that.customerListOptions.length; i++) {
        //       if (that.customerListOptions[i].value === value.cellValue) {
        //         return that.customerListOptions[i].label;
        //       }
        //     }
        //     return value.cellValue;
        //   },
        // },
        {
          field: "Branch",
          title: "发送机构",
          "min-width": 70
        },
        {
          field: "Phone",
          title: "手机号码",
          "min-width": 95
        },
        { field: "RcvTime", title: "提交时间", "min-width": 100 },
        { field: "ErrCode", title: "错误码", width: 60 },
        {
          field: "ErrCode",
          title: "错误信息",
          width: 350,
          formatter: function (value, row, index) {
            for (let i = 0; i < that.errorCodeList.length; i++) {
              if (that.errorCodeList[i].value === value.cellValue) {
                return that.errorCodeList[i].label;
              }
            }
            return "";
          },
        },
        { field: "MulExt", title: "批次号", width: 120 },
        { field: "IntfIn", title: "接入方式", "min-width": 95},
        { field: "RemoteIp", title: "远端IP", "min-width": 75},
        { field: "NodeNm", title: "Mt服务", width: 70 },
        {
          field: 'InChnl',
          title: '系统渠道',
          width: 110
        },
        {
          field: 'BCode',
          title: '业务渠道',
          width: 110
        },
        { field: "Product", title: "产品代码", width: 110 },
      ],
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
            // return time.getTime() > Date.now() || time.getTime() < new Date().setDate(new Date().getDate() - 7)
          },
        },
        advanceSearchFlag: false,
      },
      //详细
      sbmtfaildtl: {
        Id: "",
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
    };
  },
  async mounted () {
    // await this.GetCustNoList();
    if (this.$route.query.reqno) {
      this.formModel.MulExt = this.$route.query.reqno
      var year = this.$route.query.bgtime.substr(0, 4);
      var month = parseInt(this.$route.query.bgtime.substr(4, 2)) - 1; // 月份需要减去 1，因为 JavaScript 中的月份是从 0 开始
      var day = this.$route.query.bgtime.substr(6, 2);
      var year1 = this.$route.query.edtime.substr(0, 4);
      var month1 = parseInt(this.$route.query.edtime.substr(4, 2)) - 1; // 月份需要减去 1，因为 JavaScript 中的月份是从 0 开始
      var day1 = this.$route.query.edtime.substr(6, 2);
      var dateObj = new Date(year, month, day);
      var dateObj1 = new Date(year1, month1, day1);
      // this.daterange[0] = dateObj
      // this.daterange[1] = dateObj1
      this.daterange = [dateObj, dateObj1];
      this.showModel.advanceSearchFlag = true
    }
    await this.getEntpNo();
    await this.getOrgList();
    await this.rspcodeTranSlate();
    await this.GetSbmtFailList();
    await this.getinchList();
    await this.inchnlList();
    await this.getPrdtIdLst();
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
    prdtListmatter (data) {
      const map = new Map();
      this.prdtListOptions.forEach(item => {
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
  methods: {
    //获取短信账号列表
    // async GetCustNoList () {
    //   const list = await getCustNoList();
    //   this.customerListOptions = list;
    // },
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.GetSbmtFailList();
    },
    // 获取机构列表
    async getOrgList () {
      // this.showModel.entpNoOptions = await getEntpNoLst();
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
    //获取用户提交失败列表
    async GetSbmtFailList () {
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
      params.TrxCode = "qryRjctJnl";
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
    //导出
    async excelExport () {
      let BgDate = this.daterange[0].format("Ymd");
      let EdDate = this.daterange[1].format("Ymd");
      var exportUrl =
        submitfailquery_excel + "?BgDate=" + BgDate + "&EdDate=" + EdDate;
      // if (this.formModel.CustNo) {
      //   exportUrl = exportUrl + "&CustNo=" + this.formModel.CustNo;
      // }
      if (this.formModel.Branch) {
        exportUrl = exportUrl + "&Branch=" + this.formModel.Branch;
      }
      if (this.formModel.Phone) {
        exportUrl = exportUrl + "&Phone=" + this.formModel.Phone;
      }
      if (this.formModel.ErrCode) {
        exportUrl = exportUrl + "&ErrCode=" + this.formModel.ErrCode;
      }
      if (this.formModel.IntfIn) {
        exportUrl = exportUrl + "&IntfIn=" + this.formModel.IntfIn;
      }
      if (this.formModel.RemoteIp) {
        exportUrl = exportUrl + "&RemoteIp=" + this.formModel.RemoteIp;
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
    //获取状态码表列表（只取ZilSms）
    async rspcodeTranSlate () {
      let params = {};
      params.intfin = "";
      const res = await intfrspcodegetList(paramsToFormData(params));
      if ((res.rspcode = "00000")) {
        let data = res.data;
        for (let i = 0; i < data.length; i++) {
          this.errorCodeList.push({
            value: data[i].errorcode,
            label: data[i].errormsg,
          });
        }
      }
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      // await this.getData();
      await this.GetSbmtFailList();
    },
    //统计
    gotoStsSbmtFail () {
      // this.$router.push({ name: "用户提交失败统计" });
      this.$router.push({ name: "stsrjctquery" });
    },
    //双击事件
    cellDBLClickEvent ({ row }) {
      this.sbmtfaildtl.dialogFormVisible = true;
      this.sbmtfaildtl.Id = row.Id;
    },
    // 格式化时间
    formartDateTimeWithWidth (data) {
      if (data) {
        data = data.replace(
          /^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/,
          "$1-$2-$3 $4:$5:$6.$7"
        );
        return data;
      }
      return data;
    },
    // 更多条件操作 add by zhy 20230710
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
    },
    // 系统渠道 add by hzy 20230710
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
    //checkbox 选单事件 20230710
    selectChangeEvent () {
      this.selectData = this.$refs.XTable.getCheckboxRecords();
    },
    //详情 add by zhy 20230710
    detail () {
      if (this.selectData.length !== 1) {
        this.$message.error('请选择一行')
      } else {
        this.sbmtfaildtl.dialogFormVisible = true;
        this.sbmtfaildtl.Id = this.selectData[0].Id;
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
