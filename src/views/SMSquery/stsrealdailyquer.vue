<template>
  <div class="app-container">
    <el-form id="formModel"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="短信账号：">
            <el-select v-model="formModel.CustNo"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in selectOption.customerTimeListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="通道号：">
            <el-select v-model="formModel.ChnlNo"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in selectOption.channelTimeListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="日期：">
            <el-date-picker v-model="trxdate"
                            size="mini"
                            type="date"
                            style="width: 100%"
                            :disabled="true"></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="searchChange()">
            搜索
          </el-button>
        </template>
      </vxe-toolbar>
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 row-id="uid"
                 ref="XTable"
                 highlight-current-row
                 :export-config="{}"
                 :column-config="{ resizable: true }"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 :data="tableData"
                 align="center"
                 :show-footer="tableData.length > 0 ? true : false"
                 :footer-cell-class-name="footerCellClassName"
                 :footer-method="footerMethod">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'custno'">
            <span v-html="custnoFormatter(row, row.custno)"></span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'chnlno'">
            <div v-if="row.chnlno == '*'">*-通道汇总</div>
            <div v-else-if="row.chnlno == ''">
              <span style="color: yellowgreen">无</span>
            </div>
            <div v-else-if="chnlnoTitle(row.chnlno)">
              <a :title="chnlnoTitle(row.chnlno)"
                 onclick=""
                 style="
                  display: inline-block;
                  width: 120px;
                  overflow: hidden;
                  white-space: nowrap;
                  text-overflow: ellipsis;
                ">{{ chnlnoTitle(row.chnlno) }}</a>
            </div>
            <div v-else>{{ row.chnlno }}</div>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'smtcnt'">
            <div v-if="formModel.orgChnlno != '*'">
              <span style="display: block; text-align: right"
                    title="通道号不统计提交数">不统计</span>
            </div>
            <div v-else>
              <span style="display: block; text-align: right">{{
                row.smtcnt
                  .toString()
                  .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
              }}</span>
            </div>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'sndcnt'">
            <div v-html="sndcntFomatter(row, row.sndcnt)"></div>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'rptcnt'">
            <div v-if="
                parseInt(row.smtcnt) == '0' ||
                parseInt(row.sndcnt) == '0' ||
                row.rptcnt == '0'
              ">
              <span style="display: block; text-align: right">{{
                row.rptcnt
                  .toString()
                  .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
              }}</span>
            </div>
            <div v-else>
              <span title="全部重推"
                    style="cursor: pointer; float: right"
                    @click="showLnchRdsAgModel(row)"><i style="color: yellowgreen"
                   class="el-icon-c-scale-to-original"></i></span>
              <div style="display: inline-block"
                   v-html="rptcntFormatter(row, row.rptcnt)"></div>
            </div>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'rptdcnt'">
            <div v-html="rptdcntFormatter(row, row.rptdcnt)">
              {{ row.rptdcnt }}
            </div>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'rptscnt'">
            <div v-html="rptscntFormatter(row, row.rptscnt)">
              {{ row.rptscnt }}
            </div>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'rdscnt'">
            <span style="display: block; text-align: right">{{
              row.rdscnt
                .toString()
                .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
            }}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
    </el-form>
    <!-- 表格分页器 -->
    <vxe-pager v-show="totalResult > 0"
               size="mini"
               :current-page="tablePage.currentPage"
               :page-size="tablePage.pageSize"
               :total="totalResult"
               :layouts="['Sizes', 'Total']"
               @page-change="handlePageChange"
               style="float: left">
    </vxe-pager>
    <vxe-pager v-show="totalResult > 0"
               size="mini"
               background
               :current-page="tablePage.currentPage"
               :page-size="tablePage.pageSize"
               :total="totalResult"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
               @page-change="handlePageChange"></vxe-pager>

    <lnchrdsagmodel-dialog ref="lnchrdsagmodelDialog"
                           :visible.sync="dialogVisible"
                           :id="dialogId"
                           :custname="custname"
                           @get-data="getDataFirstPage">
    </lnchrdsagmodel-dialog>
  </div>
</template>

<script>
import { getChnllist, getCustlist, getRtSts } from "@/api/SMSquery";
import lnchrdsagmodelDialog from "@/views/SMSquery/components/lnchrdsagmodelDialog";
import { getCustNoList } from "@/utils/commonRequests";
import { getChnlNoLst } from "@/api/commonApi";
import { deepClone, paging } from "@/utils";

export default {
  name: "stsrealdailyquer",
  components: { lnchrdsagmodelDialog },
  data () {
    var that = this;
    return {
      selectData: [],
      tableData: [],
      allTableData: [],
      formModel: {
        CustNo: "",
        ChnlNo: "*",
        orgChnlno: "*",
        TrxDate: "",
        issic: "1",
        CustName: "",
      },
      trxdate: new Date(),
      selectOption: {
        customerTimeListOptions: [],
        channelTimeListOptions: [],
      },
      customerListOptions: [],
      channelListOptions: [],
      tableColumnList: [
        { field: "custno", title: "短信账号" },
        { field: "chnlno", title: "通道号" },
        { field: "smtcnt", title: "提交数", sortable: true },
        { field: "sndcnt", title: "发送数" },
        { field: "rptcnt", title: "状态数" },
        { field: "rptdcnt", title: "成功数" },
        { field: "rptscnt", title: "失败数" },
        { field: "rdscnt", title: "推送数" },
      ],
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
      },
      totalResult: 0,

      custname: "",
      dialogId: "",
      dialogVisible: false,
    };
  },
  async mounted () {
    await this.getTable();
    await this.GetCustlist();
    await this.GetChnllist();
    await this.GetCustNoList();
    await this.GetChnlNoLst();
  },
  methods: {
    custnoFormatter (row, data) {
      // *显示为汇总 add by sys 20200427
      // 翻译，超长部分‘...'表示 edit by czd 2020/6/8
      if (data === "*") {
        return "*-账号汇总";
      }
      for (let i = 0; i < this.customerListOptions.length; i++) {
        if (this.customerListOptions[i].value === data) {
          this.formModel.CustName = this.customerListOptions[i].label;
          return (
            "<a title='" +
            this.customerListOptions[i].label +
            "' style='color: #337ab7;display:inline-block;width:120px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;" +
            "'>" +
            this.customerListOptions[i].label +
            "</a>"
          );
        }
      }
      return data;
    },
    chnlnoTitle (data) {
      for (let i = 0; i < this.channelListOptions.length; i++) {
        if (this.channelListOptions[i].value === data) {
          return this.channelListOptions[i].label;
        }
      }
      return "";
    },
    sndcntFomatter (row, data) {
      if (!data) {
        data = 0;
      }
      return (
        "<span style='display:block;text-align:right;'>" +
        data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
        "</span>"
      );
    },
    rptcntFormatter (row, data) {
      // this.searchChange();
      let denominator =
        this.formModel.ChnlNo == "*"
          ? parseInt(row.smtcnt)
          //TODO 这里动了导致状态变了
          : parseInt(row.sndcnt);
      let htmlStr = "";
      if (parseInt(data) / denominator == 1) {
        htmlStr +=
          "<span style='float: right; margin-right: 7px;'>" +
          data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
          "(<span style='color:green'>100%</span>)</span>";
      } else if (parseInt(data) / denominator >= 0.99) {
        htmlStr +=
          "<span style='float: right; margin-right: 7px;'>" +
          data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
          "(<span style='color:green'>" +
          ((parseInt(data) / denominator) * 100).toFixed(2) +
          "%</span>)</span>";
      } else if (parseInt(data) / denominator >= 0.9) {
        htmlStr +=
          "<span style='float: right; margin-right: 7px;'>" +
          data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
          "(<span style='color:yellow'>" +
          ((parseInt(data) / denominator) * 100).toFixed(2) +
          "%</span>)</span>";
      } else {
        htmlStr +=
          "<span style='float: right; margin-right: 7px;'>" +
          data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
          "(<span style='color:red'>" +
          ((parseInt(data) / denominator) * 100).toFixed(2) +
          "%</span>)</span>";
      }
      return htmlStr;
    },
    rptdcntFormatter (row, data) {
      // *的时候 使用发送数作为分母 edit by sys 20200824
      let denominator =
        this.formModel.ChnlNo == "*"
          ? parseInt(row.smtcnt)
          : parseInt(row.sndcnt);
      if (denominator == "0" || data == "0") {
        //防止分母为0 edit by sys 20200820
        return (
          "<span style='display:block;text-align:right;'>" +
          data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
          "</span>"
        );
      } else {
        if (parseInt(data) / denominator == 1) {
          return (
            "<span style='display:block;text-align:right;'>" +
            data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
            "(<span style='color:green'>100%</span>)</span>"
          );
        } else if (parseInt(data) / denominator >= 0.99) {
          return (
            "<span style='display:block;text-align:right;'>" +
            data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
            "(<span style='color:green'>" +
            ((parseInt(data) / denominator) * 100).toFixed(2) +
            "%</span>)</span>"
          );
        } else if (parseInt(data) / denominator >= 0.9) {
          return (
            "<span style='display:block;text-align:right;'>" +
            data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
            "(<span style='color:yellow'>" +
            ((parseInt(data) / denominator) * 100).toFixed(2) +
            "%</span>)</span>"
          );
        } else {
          return (
            "<span style='display:block;text-align:right;'>" +
            data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
            "(<span style='color:red'>" +
            ((parseInt(data) / denominator) * 100).toFixed(2) +
            "%</span>)</span>"
          );
        }
      }
    },
    rptscntFormatter (row, data) {
      // *的时候 使用发送数作为分母 edit by sys 20200824
      let denominator =
        this.formModel.ChnlNo == "*"
          ? parseInt(row.smtcnt)
          : parseInt(row.sndcnt);
      if (denominator == "0" || data == "0") {
        //防止分母为0 edit by sys 20200820
        return (
          "<span style='display:block;text-align:right;'>" +
          data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
          "</span>"
        );
      } else {
        var htmlStr = "";
        if (parseInt(data) / denominator == 1) {
          htmlStr +=
            "<span style='float: right; margin-right: 7px;'>" +
            data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
            "(<span style='color:red'>100%</span>)</span>";
        } else if (parseInt(data) / denominator > 0.1) {
          htmlStr +=
            "<span style='float: right; margin-right: 7px;'>" +
            data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
            "(<span style='color:red'>" +
            ((parseInt(data) / denominator) * 100).toFixed(2) +
            "%</span>)</span>";
        } else if (parseInt(data) / denominator > 0.01) {
          htmlStr +=
            "<span style='float: right; margin-right: 7px;'>" +
            data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
            "(<span style='color:yellow'>" +
            ((parseInt(data) / denominator) * 100).toFixed(2) +
            "%</span>)</span>";
        } else {
          htmlStr +=
            "<span style='float: right; margin-right: 7px;'>" +
            data.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
            "(<span style='color:green'>" +
            ((parseInt(data) / denominator) * 100).toFixed(2) +
            "%</span>)</span>";
        }
        return htmlStr;
      }
    },

    // 全部重推弹窗
    showLnchRdsAgModel (row) {
      this.dialogId = row.custno;
      this.dialogVisible = true;
      this.custname = this.formModel.CustName;
    },

    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getTable();
    },
    // 回到第一页搜索
    async getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getTable();
    },
    // 搜索
    searchChange () {
      this.getTable("sousuo");
    },
    // 获取表格数据
    async getTable (flag) {
      let that = this;
      this.formModel.orgChnlno = this.formModel.ChnlNo;
      this.formModel.TrxDate = this.trxdate.format("Ymd");
      // 拼查询条件
      let params = {};
      if (flag == "sousuo") {
        this.tablePage.currentPage = 1;
        this.tablePage.pageSize = 10;
      }
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      params.CustNo = this.formModel.CustNo;
      params.ChnlNo = this.formModel.ChnlNo;
      params.TrxDate = this.formModel.TrxDate;

      const res = await getRtSts(params).then(async (res) => {
        if (res.rspcode == "00000") {
          if (res.totalnum == 0) {
            this.tableData = [];
          } else {
            this.allTableData = deepClone(res.data);
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.totalResult = parseInt(res.totalnum);

            this.selectData = [];
          }
        }
      });
    },

    // 获取短信账号
    async GetCustlist () {
      let timestamp = new Date().getTime();
      const formData = new FormData();
      formData.append("CustNo", "all");
      formData.append("timestamp", timestamp);
      const res = await getCustlist(formData);
      for (let i = 0; i < res.data.length; i++) {
        if (res.data[i].custno === "*") {
          res.data[i].custname = "账号汇总";
        }
        this.selectOption.customerTimeListOptions.push({
          value: res.data[i].custno,
          label: res.data[i].custno + "-" + res.data[i].custname,
        });
      }
      /*短信账号数据显示   note by zhl*/
      if (res.data.length === 1) {
        res.data.formModel.custno = res.data[0].custno;
      }
    },
    // 获取通道号
    async GetChnllist () {
      let timestamp = new Date().getTime();
      const formData = new FormData();
      formData.append("ChnlNo", "all");
      formData.append("timestamp", timestamp);
      const res = await getChnllist(formData);
      for (let i = 0; i < res.data.length; i++) {
        if (res.data[i].chnlno === "*") {
          res.data[i].chnlname = "通道汇总";
        }
        this.selectOption.channelTimeListOptions.push({
          value: res.data[i].chnlno,
          label: res.data[i].chnlno + "-" + res.data[i].chnlname,
        });
      }
      /*短信账号数据显示   note by zhl*/
      if (res.data.length === 1) {
        res.data.formModel.chnlno = res.data[0].chnlno;
      }
    },
    async GetCustNoList () {
      const list = await getCustNoList();
      this.customerListOptions = list;
      this.customerListOptions.unshift({ value: "*", label: "*-所有账号" });
    },
    async GetChnlNoLst () {
      const res = await getChnlNoLst();
      for (let i = 0; i < res.data.length; i++) {
        this.channelListOptions.push({
          value: res.data[i].chnlno,
          label: res.data[i].chnlno + "-" + res.data[i].chnlname,
        });
      }
      this.channelListOptions.unshift({ value: "*", label: "*-所有通道" });
    },
    // 表尾
    footerCellClassName ({ $rowIndex, column, columnIndex }) {
      if (column.field === "sndcnt" || column.field === "rptdcnt" || column.field === "rdscnt") {
        return "col-style";
      }
    },

    footerMethod ({ columns, data }) {
      return [
        columns.map((column, columnIndex) => {
          if (columnIndex === 0) {
            return "汇总数据";
          }
          if (
            ["sndcnt", "rptcnt", "rptdcnt", "rptscnt", "rdscnt"].includes(
              column.property
            )
          ) {
            return this.handleSum(data, column.property);
          }
        }),
      ];
    },
    handleSum (list, field) {
      var total = 0;
      for (var index = 0; index < list.length; index++) {
        total += Number(list[index][field] || 0);
      }
      return total;
    },
  },
};
</script>

<style scoped>
>>> .el-input.is-disabled .el-input__inner {
  color: #000000;
}

>>> .el-textarea.is-disabled .el-textarea__inner {
  background-color: #f5f7fa;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

/* 控制搜索条件选框 */
#formModel >>> .el-form-item__label {
  font-size: 10px !important;
}

#formModel >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}

>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

>>> .el-form-item {
  margin-bottom: 2px;
}
</style>
<style>
.col-style {
  float: right;
}
</style>
