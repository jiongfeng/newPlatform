<template>
  <el-dialog title="状态失败重发流水"
             :visible="visible"
             @close="close"
             top="5vh"
             width="70%">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="短信账号">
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
          <el-form-item label="制定时间"
                        prop="daterange">
            <el-date-picker v-model="daterange"
                            size="mini"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            value-format="yyyyMMdd"
                            style="width: 100%"
                            placeholder="选择日期范围"
                            :picker-options="showModel.pickerOptions"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="手机号码">
            <el-input v-model="formModel.phone"
                      placeholder="请输入手机号码"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="原通道">
            <el-select v-model="formModel.channel"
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
        <el-col :span="8">
          <el-form-item label="重发状态">
            <el-select v-model="formModel.status"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in statusOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option></el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="短信标识">
            <el-input v-model="formModel.msgid"
                      placeholder="请输入短信标识"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <div>
          <vxe-toolbar :custom="{ immediate: true }"
                       export
                       ref="xToolbar"
                       :refresh="{ query: getFailResendTable }">
            <template v-slot:buttons>
              <el-button type="primary"
                         size="mini"
                         @click="getFailResendTable">搜索</el-button>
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
                     highlight-current-row
                     ref="qrybatsmstable"
                     :column-config="{ resizable: true }"
                     :export-config="{}"
                     :tooltip-config="{ theme: 'light' }"
                     row-id="id"
                     empty-text="暂无数据"
                     :data="tableData"
                     v-loading="loading">
            <vxe-table-column v-for="(column, index) in tableColumnList"
                              :key="index"
                              v-bind="column">
            </vxe-table-column>
          </vxe-table>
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
        </div>
      </el-row>
    </el-form>
  </el-dialog>
</template>

<script>
import { getCustNoList } from "@/utils/commonRequests";
import { getChnlNoLst } from "@/api/commonApi";
import { getunkquery } from "@/api/SMSquery";

export default {
  name: "resend-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value) {
      if (value) {
        await this.getFailResendTable();
        await this.GetCustNoList();
        await this.GetChnlNoLst();
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        custno: "",
        bgdate: "",
        eddate: "",
        phone: "",
        channel: "",
        status: "",
        msgid: "",
      },
      daterange: [],
      customerListOptions: [], //短信账号列表
      channelListOptions: [], //通道列表
      statusOptions: [
        //重发状态
        { value: "0", label: "待重发" },
        { value: "1", label: "已重发" },
        { value: "2", label: "重发处理失败" },
      ],
      tableData: [],
      tableColumnList: [
        { field: "MsgId", title: "短信标识", visible: true, width: 170 },
        {
          field: "CustNo",
          title: "短信账号",
          visible: true,
          width: 170,
          formatter: function (value, row, index) {
            for (let i = 0; i < that.customerListOptions.length; i++) {
              if (that.customerListOptions[i].value === value.cellValue) {
                return that.customerListOptions[i].label;
              }
            }
            return value.cellValue;
          },
        },
        { field: "Phone", title: "手机号码", visible: true },
        { field: "OriChnl", title: "原通道", visible: true },
        { field: "OriSeq", title: "原通道序号", visible: false, width: 170 },
        { field: "OriStat", title: "原状态报告", visible: true },
        { field: "NewChnl", title: "新通道", visible: true },
        {
          field: "Status",
          title: "重发状态",
          visible: true,
          formatter: function (value, row, index) {
            if (value.cellValue == "0") {
              return "待重发";
            } else if (value.cellValue == "1") {
              return "已重发";
            } else if (value.cellValue == "2") {
              return "重发处理失败";
            } else {
              return value.cellValue;
            }
          },
        },
        { field: "RetryTime", title: "重发时间", visible: true, width: 150 },
      ],
      loading: false,
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      showModel: {
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now()
          },
        },
      }
    };
  },
  async mounted () {
    //初始化时间
    var dateNow = new Date();
    this.daterange[0] = this.daterange[1] = dateNow.format("Ymd");
  },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取短信账号列表
    async GetCustNoList () {
      this.customerListOptions = await getCustNoList();
    },
    //获取通道列表
    async GetChnlNoLst () {
      const res = await getChnlNoLst();
      for (let i = 0; i < res.data.length; i++) {
        this.channelListOptions.push({
          value: res.data[i].chnlno,
          label: res.data[i].chnlno + "-" + res.data[i].chnlname,
        });
      }
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getFailResendTable();
    },
    //获取失败重发列表
    async getFailResendTable () {
      this.loading = true;

      let params = {}
      params.TrxCode = 'qryRetryJnl';
      params.BgDate = this.daterange[0];
      params.EdDate = this.daterange[1];
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
      if (this.formModel.custno) params.CustNo = this.formModel.custno;
      if (this.formModel.status) params.Status = this.formModel.status;
      if (this.formModel.msgid) params.MsgId = this.formModel.msgid;
      if (this.formModel.channel) params.OriChnl = this.formModel.channel;
      if (this.formModel.phone) params.Phone = this.formModel.phone;
      const res = await getunkquery(params);
      if (res.rspcode == "00000") {
        if (res._hostcode == "000000") {
          this.tableData = res.Ds1;
          this.totalResult = Number(res.TtlCnt);
        } else {
          this.$message.error(res._errmsg);
        }
      }
      // else {
      //   this.$message.error(res.rspcode + "-" + res.rspmsg);
      // }

      this.loading = false;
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
