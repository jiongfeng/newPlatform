
<!-- 上行交易流水查询 add by zhy 20230706 -->
<template>
  <el-dialog title="上行交易流水查询"
             :visible="visible"
             @close="close"
             width="50%"
             :close-on-click-modal="false"
             style="margin-top: -10vh">
    <el-form label-width="60px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="上行内容">
            <el-input v-model="detailModel.Mocd"
                      size="small"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="手机号码">
            <el-input v-model="detailModel.Phone"
                      size="small"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="状态">
            <el-select v-model="detailModel.State"
                       filterable
                       clearable
                       size="small"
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
                     @click="getDataFirstPage">
            搜索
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
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in moLists"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'State'">
            <span v-if="row.State == 0"
                  style="color: lightgray;">待处理</span>
            <span v-else-if="row.State == 1"
                  style="color: green;">处理成功</span>
            <span v-else-if="row.State == 2"
                  style="color: #ed5666;">处理失败</span>
            <span v-else-if="row.State == 3"
                  style="color: #ed5666;">响应失败</span>
            <span></span>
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
      <br />
      <el-row>
        <el-button style="float: right"
                   @click="close">关闭</el-button>
      </el-row>
      <br />
    </el-form>
  </el-dialog>
</template>

<script>
import { transactionInfo } from "@/api/SMSquery";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "transaction-dialog",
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
        this.detailModel = {
          ...this.detailModel,
          Mocd: '',
          Phone: '',
          State: ''
        }
        await this.GetMoList()
      }
    }
  },
  data () {
    return {
      moLists: [
        { type: "checkbox", visible: true, width: 40 },
        { field: "MsgId", title: "上行短信标识", visible: true, width: '20%' },
        { field: "Mocd", title: "上行内容", visible: true },
        { field: "Phone", title: "手机号码", visible: true, width: '15%' },
        { field: "RcvTime", title: "提交时间", visible: true, width: '15%' },
        { field: "OffTime", title: "处理时间", visible: true, width: '15%' },
        {
          field: "State",
          title: "状态",
          visible: true,
        },
      ],
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      detailModel: {
        Mocd: '',
        Phone: '',
        State: ''
      },
      customerListOptions: [{
        value: 0,
        label: '待处理'
      }, {
        value: 1,
        label: '处理成功'
      }, {
        value: 2,
        label: '处理失败'
      }, {
        value: 3,
        label: '响应失败'
      }],
      loading: false,
      tableData: []
    };
  },
  async mounted () {
  },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.GetMoList();
    },
    GetMoList () {
      let params = {}
      params.TrxCode = 'qryMoOffJnl';
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
      if (this.detailModel.Mocd) params.Mocd = this.detailModel.Mocd
      if (this.detailModel.State !== undefined && this.detailModel.State !== null && this.detailModel.State !== '') params.State = this.detailModel.State
      // if (this.detailModel.Phone) params.Phone = this.detailModel.Phone
      if (this.detailModel.Phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.detailModel.Phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.Phone = this.detailModel.Phone;
        } else {
          this.$message.error('请输入正确的手机号！')
          return false;
        }
      }
      transactionInfo(paramsToFormData(params)).then(res => {
        res.Ds1.forEach(element => {
          if (element.OffTime) {
            // 转换日期
            const date = `${element.OffTime.slice(0, 4)}-${element.OffTime.slice(4, 6)}-${element.OffTime.slice(6, 8)}`;
            // 转换时间
            const time = `${element.OffTime.slice(9, 11)}:${element.OffTime.slice(11, 13)}:${element.OffTime.slice(13, 15)}`;
            // 合并日期和时间
            const formattedDateTime = `${date} ${time}`;
            element.OffTime = formattedDateTime
          }
          if (element.RcvTime) {
            // 转换日期
            const date = `${element.RcvTime.slice(0, 4)}-${element.RcvTime.slice(4, 6)}-${element.RcvTime.slice(6, 8)}`;
            // 转换时间
            const time = `${element.RcvTime.slice(9, 11)}:${element.RcvTime.slice(11, 13)}:${element.RcvTime.slice(13, 15)}`;
            // 合并日期和时间
            const formattedDateTime = `${date} ${time}`;
            element.RcvTime = formattedDateTime
          }
        });
        this.tableData = res.Ds1
        this.tablePage.totalResult = parseInt(res.TtlCnt);
      })
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.GetMoList()
    },
  }
}
</script>

<style scoped>
/deep/ .el-dialog__body {
  padding: 10px 20px;
}

/deep/.el-form-item {
  margin-bottom: 5px;
}
</style>