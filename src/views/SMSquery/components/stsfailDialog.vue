<template>
  <el-dialog title="通道发送失败统计"
             :visible="visible"
             @close="close"
             top="5vh"
             width="70%">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="通道">
            <el-select v-model="formModel.channelno"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in channelListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="发送账号">
            <el-select v-model="formModel.custno"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="制定时间">
            <el-date-picker v-model="daterange"
                            size="mini"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            value-format="yyyyMMdd"
                            style="width: 100%"></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getData }">
        <template v-slot:buttons>
          <el-button style="display: inline-block"
                     size="mini"
                     type="primary"
                     icon="el-icon-search"
                     @click="getData">搜索</el-button>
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
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in stsLists"
                          :key="index"
                          v-bind="column">
        </vxe-table-column>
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
                   :current-page="tablePage.currentPage"
                   :page-size="tablePage.pageSize"
                   :total="totalResult"
                   :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                   @page-change="handlePageChange"></vxe-pager>
      </vxe-table>
    </el-form>
  </el-dialog>
</template>

<script>
import { getChnlNoLst, callFunc } from "@/api/commonApi";
import { getCustNoList } from "@/utils/commonRequests";
import { paramsToFormData } from "@/utils/tools";
import { intfrspcodegetList } from "@/api/SMSquery";

export default {
  name: "stsfail-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        await this.getData();
        await this.GetChnlNoLst();
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        channelno: "",
        custno: "",
      },
      daterange: [],
      channelListOptions: [],
      customerListOptions: [],
      errorCodeList: [],
      tableData: [],
      loading: false,
      stsLists: [
        { field: "InsDate", title: "日期" },
        { field: "ChnlNo", title: "发送通道" },
        { field: "RspCode", title: "通道返回码" },
        {
          field: "RspMsg",
          title: "失败信息",
          formatter: function (value, row, index) {
            /* 先取到通道模板类型 */
            for (var i = 0; i < that.channelListOptions.length; i++) {
              if (that.channelListOptions[i].value === value.ChnlNo) {
                var inttp = that.channelListOptions[i].inttp;
                break;
              }
            }
            var key = value.cellValue + "-" + inttp;
            for (var i = 0; i < that.errorCodeList.length; i++) {
              if (that.errorCodeList[i].value === key) {
                return that.errorCodeList[i].label;
              }
            }
            return value.cellValue;
          },
        },
        { field: "Cnt", title: "失败数" },
      ],
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
    };
  },
  async mounted () {
    await this.GetCustNoList();
    await this.rspcodeTranSlate();
    //初始化时间
    var dateNow = new Date();
    this.daterange[0] = this.daterange[1] = dateNow.format("Ymd");
  },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取客户列表
    async GetCustNoList () {
      const list = await getCustNoList();
      this.customerListOptions = list;
    },
    //获取通道列表
    async GetChnlNoLst () {
      const res = await getChnlNoLst();
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        this.channelListOptions.push({
          value: data[i].chnlno,
          label: data[i].chnlno + "-" + data[i].chnlname,
        });
      }
    },
    //获取统计列表
    async getData () {
      this.loading = true;
      let params = {};
      params.TrxCode = "getFailCnt";
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
      params.BgDate = this.daterange[0]
      params.EdDate = this.daterange[1]
      params.fGrp = 1;
      if (this.formModel.channelno) {
        params.ChnlNo = this.formModel.channelno;
      }
      if (this.formModel.custno) {
        params.CustNo = this.formModel.custno;
      }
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
    //获取状态码表列表（只取ZilSms）
    async rspcodeTranSlate () {
      let params = {};
      params.intfin = "";
      const res = await intfrspcodegetList(paramsToFormData(params));
      if ((res.rspcode = "00000")) {
        let data = res.data;
        for (let i = 0; i < data.length; i++) {
          this.errorCodeList.push({
            value: data[i].errorcode + "-" + data[i].intfin,
            label: data[i].errormsg,
          });
        }
      }
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
  },
};
</script>

<style scoped>
/* 控制搜索条件选框 */
#searchform >>> .el-form-item__label {
  font-size: 10px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}

.el-form-item {
  margin-bottom: 2px;
}
</style>