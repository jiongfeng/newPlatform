<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="短信账号："
                          prop="custno">
              <el-select v-model="searchform.custno"
                         clearable
                         placeholder="请选择"
                         filterable
                         size="mini"
                         style="width: 80%;">
                <el-option v-for="item in showModel.customerListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="提交时间："
                          prop="daterange">
              <el-date-picker v-model="showModel.daterange"
                              type="daterange"
                              size="mini"
                              :clearable="false"
                              :editable="false"
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              :picker-options="showModel.pickerOptions"
                              style="width: 80%"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="短信标识："
                          prop="msgid">
              <el-input v-model="searchform.msgid"
                        size="mini"
                        style="width: 80%;">
                <i slot="suffix"
                   class="fa fa-search"
                   @click="handleIconClick"
                   style="cursor: pointer"></i>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-show="showModel.advanceSearchFlag">
          <el-col :span="8">
            <el-form-item label="返还批次："
                          prop="cntbat">
              <el-input v-model="searchform.cntbat"
                        size="mini"
                        placeholder="请输入完整的返还批次"
                        style="width:80%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="返还类型："
                          prop="revtp">
              <el-select v-model="searchform.revtp"
                         size="mini"
                         clearable
                         placeholder="请选择"
                         style="width:80%">
                <el-option v-for="item in showModel.revOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary"
                     icon="fa fa-search"
                     size="mini"
                     @click="getDataFirstPage"> 搜索</el-button>
          <el-button size="mini"
                     :icon="toggleAdvanceIcon"
                     @click="toggleAdvanceSearch"> 展开</el-button>
        </template>
      </vxe-toolbar>
      <div>
        <vxe-table highlight-hover-row
                   size="mini"
                   border
                   row-key
                   show-overflow
                   stripe
                   round
                   auto-resize
                   ref="xTable1"
                   row-id="id"
                   :column-config="{ resizable: true }"
                   :export-config="{}"
                   :tooltip-config="{ theme: 'light' }"
                   @cell-dblclick="cellDBLClickEvent"
                   empty-text="暂无数据"
                   :data="tableData"
                   v-loading="loading">
          <!--  业务统计表格  -->
          <vxe-table-column v-for="(column, index) in tableColumnList"
                            :key="index"
                            v-bind="column">
            <template v-slot="{row}"
                      v-if="column.field == 'CustNo'">
              <span :title="custFormat(row)">{{row.CustNo}}</span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'RevTp'">
              <span v-if="row.RevTp == 'RjWt'"
                    style="color:#E6A23C;">审核拒绝</span>
              <span v-else-if="row.RevTp == 'RPTFAIL'"
                    style="color:#F56C6C;">状态报告失败</span>
              <span v-else-if="row.RevTp == 'SNDFAIL'"
                    style="color:#F56C6C;">发送失败</span>
              <span v-else-if="row.RevTp == 'RPTTO'"
                    style="color:#E6A23C;">状态超时</span>
              <span v-else>{{row.RevTp}}</span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'RevTime'">
              {{RevTimeFomart(row)}}
            </template>
          </vxe-table-column>
        </vxe-table>
      </div>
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
    </el-row>

    <revquery-detail ref="revqueryDetail"
                     :msgId="dialogId"
                     :content="dialogContent"
                     :visible.sync="dialogFormVisible"></revquery-detail>
  </div>
</template>

<script>
import { getcustomerlist, getRev, getRevInfo } from "@/api/statistics";
import { paramsToFormData } from "@/utils/tools";
import revqueryDetail from "@/views/statistics/components/revqueryDetail";

export default {
  name: "revquery",
  components: { revqueryDetail },
  computed: {
    // 展开的图标
    toggleAdvanceIcon () {
      if (this.showModel.advanceSearchFlag) {
        return "fa fa-chevron-circle-up";
      } else {
        return "fa fa-chevron-circle-down";
      }
    },
    // 格式化表格的短信账号
    custFormat () {
      return (row) => {
        for (let i = 0; i < this.showModel.customerListOptions.length; i++) {
          if (row.CustNo == this.showModel.customerListOptions[i].value) {
            return this.showModel.customerListOptions[i].label
          }
        }
        return row.CustNo
      }
    },
    // 格式化表格的时间
    RevTimeFomart () {
      return (row) => row.RevTime.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6.$7");
    }
  },
  data () {
    return {
      searchform: {
        custno: '',
        msgid: '',
        cntbat: '',
        revtp: '',
      },
      showModel: {
        advanceSearchFlag: false,     // 展开
        customerListOptions: [{ value: '*', label: '*-所有用户' }],
        daterange: [new Date().setDate(new Date().getDate() - 10), +new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        /* 返还类型*/
        revOptions: [
          { value: 'RjWt', label: '审核拒绝' },
          { value: 'RPTFAIL', label: '状态报告失败' },
          { value: 'SNDFAIL', label: '发送失败' },
          { value: 'RPTTO', label: '状态超时' }
        ],
      },

      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      tableData: [],
      tableColumnList: [
        { field: "MsgId", title: "短信标识" },
        { field: "CustNo", title: "短信账号" },
        { field: "Cnt", title: "计费条数" },
        { field: "CntBat", title: "返还批次号" },
        { field: "RevTp", title: "返还类型" },
        { field: "RevTime", title: "返还时间" },
      ],
      loading: false,

      dialogId: '',
      dialogFormVisible: false,
      dialogContent: {}
    }
  },
  mounted () {
    this.getCustomerList()
    this.getList()
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    // 展开操作
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
    },
    // 表格双击事件
    cellDBLClickEvent ({ row }) {
      this.dialogId = row.MsgId
      this.dialogFormVisible = true
      this.dialogContent = {}
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getList();
    },
    // 回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getList();
    },
    /* 短信标识 */
    handleIconClick () {
      if (this.searchform.msgid) {
        this.getInfo(this.searchform.msgid)
      } else {
        this.$message.error("请输入短信标识");
      }
    },
    async getInfo (id) {
      let obj = { MsgId: id, TrxCode: "qryMtInfo" }
      const res = await getRevInfo(paramsToFormData(obj))
      if (res.rspcode == "00000") {
        if (res.HostCode == "000000") {
          this.dialogId = '0'
          this.dialogFormVisible = true
          this.dialogContent = res
        } else {
          this.$message.error(res.HostCode + '-' + res.HostMsg);
        }
      }
    },
    // 获取表格数据
    async getList () {
      let obj = {}
      obj.TrxCode = 'qryRevJnl'
      obj.PageNo = this.tablePage.currentPage
      obj.PageSize = this.tablePage.pageSize
      obj.BgDate = new Date(this.showModel.daterange[0]).format('Ymd')
      obj.EdDate = new Date(this.showModel.daterange[1]).format('Ymd')
      if (this.searchform.custno) obj.CustNo = this.searchform.custno
      if (this.searchform.msgid) obj.MsgId = this.searchform.msgid
      if (this.searchform.revtp) obj.RevTp = this.searchform.revtp
      if (this.searchform.cntbat) obj.CntBat = this.searchform.cntbat

      const res = await getRev(paramsToFormData(obj))
      if (res.rspcode == "00000") {
        if (res.HostCode !== "000000") {
          this.$message.error(res.HostCode + '-' + res.HostMsg);
        } else {
          this.totalResult = Number(res.TtlCnt)
          this.tableData = res.Ds1
        }
      }
    },
    // 获取短信账号列表
    async getCustomerList () {
      this.showModel.customerListOptions = [{ value: '*', label: '*-所有用户' }]
      const res = await getcustomerlist()
      for (let i = 0; i < res.data.length; i++) {
        this.showModel.customerListOptions.push({
          value: res.data[i].custno,
          label: res.data[i].custno + '-' + res.data[i].custname
        })
      }
    },
  }
}
</script>

<style scoped>
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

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
