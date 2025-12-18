<!-- 上行短信查询 add by zhy 20230706 -->
<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="90px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="手机号码：">
            <el-input v-model="formModel.phone"
                      placeholder="请输入手机号码"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="回复内容：">
            <el-input v-model="formModel.reply"
                      placeholder="请输入短信标识"
                      size="mini"
                      style="width: 70%">
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="回复时间：">
            <el-date-picker :clearable="false"
                            :editable="false"
                            size="mini"
                            style="width: 70%;"
                            placeholder="选择日期范围"
                            type="daterange"
                            v-model="daterange"></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="showModel.advanceSearchFlag">
        <el-col :span="8">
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
        </el-col>
        <el-col :span="8">
          <el-form-item label="短信标识：">
            <el-input v-model="formModel.msgid"
                      placeholder="请输入短信标识"
                      size="mini"
                      style="width: 70%">
              <i style="cursor: pointer"
                 @click="handleIconClick"
                 slot="suffix"
                 class="el-input__icon el-icon-search"></i>
            </el-input>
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
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-edit"
                     @click="getMooffQuery">
            上行交易流水
          </el-button>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-edit"
                     @click="cnclbtn">
            退订流水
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
        <vxe-table-column v-for="(column, index) in moLists"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == '#'">
            <span v-if="(row.CnclState === '' || row.CnclState === '2') && row.CustNo !== '*'">
              <span title="忽略"
                    style="color: green;cursor: pointer"
                    @click="ignore(row.Msgid, row.Phone)">
                <i class="fa fa-meh-o"></i>
              </span>
              &nbsp;&nbsp;
              <span title="退订"
                    style="color: green;cursor: pointer"
                    @click="operation(row.MsgId, row.CustNo, row.Phone, row.RcvTime)"><i class="fa fa-mail-reply"></i>
              </span>
            </span>
            <span v-else></span>

            &nbsp;&nbsp;
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'RcvTime'">
            <span>{{ formartDateTimeWithWidth(row.RcvTime) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'SndTime'">
            <span>{{ formartDateTimeWithWidth(row.SndTime) }}</span>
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
      <cditdstrbution-dialog ref="cidtdstributionDialog"
                             :visible.sync="cditdstrbution.dialogFormVisible"
                             :daterange="cditdstrbution.daterange" />
      <cncllist-dialog ref="cncllistDialog"
                       :visible.sync="cncllist.dialogFormVisible" />
      <MoquerydetailDialog ref="moquerydetailDialog"
                           :visible.sync="moquerydtl.dialogFormVisible"
                           :msgid="moquerydtl.msgid" />
      <transactionDialog ref="transactionDialog"
                         :visible.sync="transaction.dialogFormVisible" />
    </el-form>
  </div>
</template>

<script>
import store from "@/store";
import { getCustNoList } from "@/utils/commonRequests";
import { getChnlNoLst, callFunc } from "@/api/commonApi";
import { getProvinceLst } from "@/api/basicSetting";
import { reqresend, getuserinfo, reqUnsubscribe } from "@/api/SMSquery";
import { paramsToFormData } from "@/utils/tools";
import { moquery_excel } from "@/utils/url";
import CditdstrbutionDialog from "./components/cditdstrbutionDialog.vue";
import CncllistDialog from "./components/cncllistDialog.vue";
import MoquerydetailDialog from "./components/moquerydetailDialog.vue";
import transactionDialog from "./components/transactionDialog.vue";

export default {
  name: "moquery",
  components: { CditdstrbutionDialog, CncllistDialog, MoquerydetailDialog, transactionDialog },
  computed: {
    // 更多条件的图标
    toggleAdvanceIcon () {
      if (this.showModel.advanceSearchFlag) {
        return "fa fa-chevron-circle-up";
      } else {
        return "fa fa-chevron-circle-down";
      }
    },
  },
  data () {
    return {
      formModel: {
        custno: "",
        channel: "",
        bgtime: "",
        edtime: "",
        phone: "",
        msgid: "",
        serviceno: "",
        mdsservno: "",
        DealUser: "", //操作用户
        status: '',
        reply: '',
      },
      daterange: [new Date(), new Date()],
      customerListOptions: [], //短信账号
      channelListOptions: [], //发送通道
      provinceOptions: [], //省份列表
      tableData: [],
      selectData: [],
      loading: false,
      moLists: [
        { type: "checkbox", visible: true, width: 40 },
        { field: "CustNo", title: "短信账号", visible: true, width: '10%' },
        { field: "Phone", title: "手机号码", visible: true },
        { field: "Reply", title: "回复内容", visible: true, width: '30%' },
        { field: "RcvTime", title: "回复时间", visible: true, width: '20%' },
        { field: "SeqNo", title: "通道序号", visible: true },
        {
          field: "ServiceNo",
          title: "原始上行服务号",
          visible: false,
        }
      ],
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      showModel: {
        advanceSearchFlag: false,
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now()
            // return time.getTime() > Date.now() || time.getTime() < new Date().setDate(new Date().getDate() - 7)
          },
        },
      },
      //条件分发
      cditdstrbution: {
        dialogFormVisible: false,
        daterange: [],
      },
      //退订流水
      cncllist: {
        dialogFormVisible: false,
      },
      //详情
      moquerydtl: {
        dialogFormVisible: false,
        msgid: "",
      },
      //上行交易流水查询 add by zhy 20230706
      transaction: {
        dialogFormVisible: false,
      },
    };
  },
  async mounted () {
    await this.GetCustNoList();
    await this.GetChnlNoLst();
    await this.GetProvinceList();
    await this.GetMoList();
    await this.Getmyusername(); //获取操作用户
  },
  methods: {
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.GetMoList();
    },
    // 更多条件操作
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
    },
    //获取机构列表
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
      this.channelListOptions.unshift({
        value: "*",
        label: "*-未能匹配通道",
      });
    },
    //获取省份列表
    async GetProvinceList () {
      const res = await getProvinceLst();
      if (res.rspcode == "00000") {
        let pvcdata = res.data;
        for (let i = 0; i < pvcdata.length; i++) {
          this.provinceOptions.push({
            value: pvcdata[i].code,
            label: pvcdata[i].name,
          });
        }
      }
    },
    //获取上行短信列表
    async GetMoList () {
      if ((new Date(this.daterange[1]).getTime() - new Date(this.daterange[0]).getTime()) > 2505600000) {
        this.$message.error('查询时间不能超过限度')
        return
      }

      this.loading = true;
      let params = {};
      params.TrxCode = "qryMoJnl";
      params.BgDate = this.daterange[0].format("Ymd");
      params.EdDate = this.daterange[1].format("Ymd");
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
      if (this.formModel.custno) params.CustNo = this.formModel.custno;
      if (this.formModel.phone) params.Phone = this.formModel.phone;
      if (this.formModel.status) params.Status = this.formModel.status;
      if (this.formModel.msgid) params.MsgId = this.formModel.msgid;
      if (this.formModel.reply) params.ReplyCont = this.formModel.reply;
      if (this.formModel.serviceno) params.ServiceNo = this.formModel.serviceno;
      if (this.formModel.mdsservno) params.MdsServNo = this.formModel.mdsservno;
      if (this.formModel.channel) params.ChnlNo = this.formModel.channel;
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
      this.formModel.DealUser = res.uname;
    },
    //重发(支持多选)
    async reqresend () {
      if (this.selectData.length == 0) {
        this.$message.error("请至少选中一项表格内容");
        return;
      }
      if (this.selectData.CustNo == "*") {
        this.$message.error("未匹配到机构号无法分发");
      }
      let shfStr = "";
      for (let p in this.selectData) {
        if (p != 0) {
          shfStr = shfStr + ",";
        }
        shfStr =
          shfStr +
          '{"CustNo":"' +
          this.selectData[p]["CustNo"] +
          '","MsgId":"' +
          this.selectData[p]["MsgId"] +
          '"}';
      }
      let params = {};
      params.TrxCode = "reSndMoSms";
      params.DealUser = this.formModel.DealUser;
      params.shfJson = "[" + shfStr + "]";
      this.$confirm(
        "确认要重发这" + this.selectData.length + "条记录吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      ).then(async () => {
        const res = await reqresend(paramsToFormData(params));
        if (res.rspcode == "00000") {
          if (res.failCnt == 0) {
            this.$message.success(
              "操作成功!  重发成功数：" +
              res.sucCnt +
              "  重发失败数：" +
              res.failCnt
            );
          } else {
            this.$message.error("重发失败条数：" + res.failCnt);
          }
          this.getData();
        } else {
          this.$message.error(res.rspcode + "-" + res.rspmsg);
        }
      });
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      // await this.getData();
      await this.GetMoList();
    },
    //checkbox 选单事件
    selectChangeEvent () {
      this.selectData = this.$refs.mtqueryTable.getCheckboxRecords();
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
    //分发(弹窗)
    cditdstrbtn () {
      this.cditdstrbution.dialogFormVisible = true;
      this.cditdstrbution.daterange = this.daterange;
    },
    //退订流水(弹窗)
    cnclbtn () {
      this.cncllist.dialogFormVisible = true;
    },
    //导出
    excelExport: function () {
      let BgDate = this.daterange[0].format("Ymd");
      let EdDate = this.daterange[1].format("Ymd");
      var exportUrl = moquery_excel + "?BgDate=" + BgDate + "&EdDate=" + EdDate;
      if (this.formModel.custno) {
        exportUrl = exportUrl + "&CustNo=" + this.formModel.custno;
      }
      if (this.formModel.status) {
        exportUrl = exportUrl + "&Status=" + this.formModel.status;
      }
      if (this.formModel.mobile) {
        exportUrl = exportUrl + "&Phone=" + this.formModel.mobile;
      }
      if (this.formModel.msgid) {
        exportUrl = exportUrl + "&MsgId=" + this.formModel.msgid;
      }
      if (this.formModel.reply) {
        exportUrl = exportUrl + "&ReplyCont=" + this.formModel.reply;
      }
      if (this.formModel.serviceno) {
        exportUrl = exportUrl + "&ServiceNo=" + this.formModel.serviceno;
      }
      if (this.formModel.mdsservno) {
        exportUrl = exportUrl + "&MdsServNo=" + this.formModel.mdsservno;
      }
      window.location.href =
        exportUrl + "&token=" + encodeURIComponent(store.getters.token);
    },
    //双击弹窗事件
    cellDBLClickEvent ({ row }) {
      this.moquerydtl.dialogFormVisible = true;
      this.moquerydtl.msgid = row.MsgId;
    },
    // 详情 add by zhy 20230706
    getdetail () {
      if (this.selectData.length !== 1) {
        this.$message.error('请选择表格中的一行数据')
      } else {
        this.moquerydtl.dialogFormVisible = true;
        this.moquerydtl.msgid = this.selectData[0].MsgId
      }
    },
    // 上行交易流水 add by zhy 20230706
    getMooffQuery () {
      this.transaction.dialogFormVisible = true
    },
    //短信标志输入框弹窗 add by zhy 20230706
    handleIconClick () {
      if (this.formModel.msgid) {
        this.moquerydtl.dialogFormVisible = true;
        this.moquerydtl.msgid = this.formModel.msgid;
      } else {
        this.$message.error('请输入短信标识')
      }

    },
    //操作列按钮-忽略
    async ignore (msgid, phone) {
      let params = {};
      params.TrxCode = "IgnrMoCncl";
      params.MsgId = msgid;
      params.Phone = phone;
      const res = await reqUnsubscribe(paramsToFormData(params));
      if (res.rspcode == "00000") {
        if (res.HostCode == "000000") {
          this.$message.success("操作成功");
        } else {
          this.$message.success(res._errmsg);
        }
      }
      this.GetMoList();
    },
    //操作列按钮-退订
    operation (msgid, custno, phone, rcvtime) {
      let params = {};
      params.MsgId = msgid;
      params.Phone = phone;
      params.CustNo = custno;
      params.RcvTime = rcvtime;
      params.TrxCode = "insMoCnclJnl";
      this.$confirm("确认要退订此条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(async () => {
        const res = await reqUnsubscribe(paramsToFormData(params));
        if (res.rspcode == "00000") {
          if (res.HostCode == "000000") {
            this.$message.success("操作成功");
          } else {
            this.$message.success(res._errmsg);
          }
          this.GetMoList();
        }
      });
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
