<template>
  <el-dialog title="通道登陆流水"
             :visible="visible"
             @close="close"
             custom-class="showchnlaccount-dialog">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="通道号：">
            <el-select v-model="formModel.chnlno"
                       size="mini"
                       filterable
                       clearable
                       placeholder="请选择"
                       style="width:80%">
              <el-option v-for="item in channelListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="远程IP：">
            <el-input v-model="formModel.rmtaddr"
                      size="mini"
                      style="width:80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="登录时间：">
            <el-date-picker size="mini"
                            v-model="daterange"
                            type="daterange"
                            :clearable="false"
                            :editable="false"
                            placeholder="选择日期范围"
                            :picker-options="showModel.pickerOptions"
                            style="width: 80%">
            </el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="showModel.advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="服务节点：">
            <el-input v-model="formModel.nodeid"
                      size="mini"
                      style="width:80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="返回码：">
            <el-input v-model="formModel.logret"
                      size="mini"
                      style="width:80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div>
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getData }">
        <template v-slot:buttons>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="getData"> 搜索</el-button>

          <el-button type="primary"
                     size="mini"
                     :icon="showModel.advarceIconClass"
                     @click="toggleAdvanceSearch"> 展开</el-button>
        </template>
      </vxe-toolbar>

      <div class="xtable">
        <vxe-table ref="showChnlAccountTable"
                   size="mini"
                   border
                   stripe
                   round
                   auto-resize
                   highlight-hover-row
                   show-overflow
                   row-id="id"
                   max-height="100%"
                   :export-config="{}"
                   :tooltip-config="{theme: 'light'}"
                   empty-text="暂无数据"
                   :data="tableData"
                   v-loading="loading">
          <vxe-table-column v-for="(column,index) in tableColumnList"
                            :key="index"
                            v-bind="column">
            <template v-slot="{row}"
                      v-if="column.field == 'chnlno'">
              <span v-if="row.chnlno === '*'">{{row.chnlno}}</span>
              <channel-popover :chnlno="row.chnlno"
                               :channelListOptions="channelListOptions"></channel-popover>
            </template>

            <template v-slot="{row}"
                      v-else-if="column.field == 'logtime'">
              {{row.logtime.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6.$7")}}
            </template>

            <template v-slot="{row}"
                      v-else-if="column.field == 'logret'">
              <a v-if="row.logret === '0'"
                 title="成功"
                 style="color:#409EFF;">{{row.logret}}</a>
              <a v-else
                 title="请联系通道方"
                 style="color:#F56C6C;">{{row.logret}}</a>
            </template>

            <template v-slot="{row}"
                      v-else-if="column.field == 'status'">
              <span v-if="row.status === '0'"
                    style="color:#409EFF;">等待</span>
              <span v-else-if="row.status == '1'"
                    style="color:#67C23A;">成功</span>
              <span v-else-if="row.status == '2'"
                    style="color:#F56C6C;">失败</span>
              <span v-else></span>
            </template>

            <template v-slot="{row}"
                      v-else-if="column.field == 'foper'">
              <span v-if="row.foper === '1'"
                    style="color:#67C23A;">登录</span>
              <span v-else
                    style="color:#F56C6C;">退出登录</span>
            </template>
          </vxe-table-column>
        </vxe-table>
      </div>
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
                 background
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </div>
  </el-dialog>
</template>

<script>
import { deepClone, paging } from "@/utils";
import { getChnlNoLst } from "@/api/commonApi";
import { compare } from '@/utils/tools'
import ChannelPopover from "@/components/ChannelPopover/index";
import { getLogJnlLst } from "@/api/SMSchannel/showChnlAccount";

export default {
  name: "show-chnl-account-dialog",
  props: ['visible'],
  components: { ChannelPopover },
  watch: {
    async visible (value, oldValue) {
      if (value) {
        await this.getData()
        await this.GetChnlNoLst()
      }
    }
  },
  data () {
    return {
      formModel: {
        chnlno: '',//通道号
        bgtime: '',
        edtime: '',
        rmtaddr: '',//远程IP
        nodeid: '',//服务节点
        logret: '',//返回码

        pageno: 1,
        pagesize: 10,
        order: undefined,
        sort: undefined,

        bgdate: '',
        eddate: ''
      },
      channelListOptions: [],
      daterange: [new Date().setDate(new Date().getDate() - 7), new Date()],
      showModel: {
        advanceSearchFlag: false,
        advarceIconClass: 'fa fa-chevron-circle-down',
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now()
            // return time.getTime() > Date.now() || time.getTime() < new Date().setDate(new Date().getDate() - 7)
          },
        },
      },

      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0
      },
      allTableData: [],
      selectData: [],
      tableData: [],
      tableColumnList: [
        { field: 'chnlno', title: '通道号', sortable: true, 'min-width': 80 },
        { field: 'rmtaddr', title: '远程IP端口', sortable: true, 'min-width': 120 },
        { field: 'lcladdr', title: '本地IP端口', sortable: true, 'min-width': 130 },
        { field: 'status', title: '状态', sortable: true, 'min-width': 70 },
        { field: 'connid', title: '链路号', sortable: true, 'min-width': 80 },
        { field: 'sockid', title: 'SockID', sortable: true, 'min-width': 80 },
        { field: 'nodeid', title: '服务节点', sortable: true, 'min-width': 90 },
        { field: 'logret', title: '返回码', sortable: true, 'min-width': 80 },
        { field: 'foper', title: '操作类型', sortable: true, 'min-width': 90 },
        { field: 'logtime', title: '登录时间', sortable: true, 'min-width': 140 },
      ],
      loading: false,
    }
  },
  methods: {
    // 关闭弹框事件
    close () {
      this.$emit('update:visible', false)
    },
    // 展开
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag
      if (!this.showModel.advanceSearchFlag) {
        this.showModel.advarceIconClass = 'fa fa-chevron-circle-down'
      } else {
        this.showModel.advarceIconClass = 'fa fa-chevron-circle-up'
      }
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 获取通道列表
    async GetChnlNoLst () {
      let list = []
      const res = await getChnlNoLst()
      if (res.rspcode === '00000') {
        for (let i = 0; i < res.data.length; i++) {
          list.push({ value: res.data[i].chnlno, label: res.data[i].chnlno + '-' + res.data[i].chnlname })
        }
        list.sort(compare)
        this.channelListOptions = list
      }
    },
    // 获取通道登录流水
    async getData () {
      this.loading = true
      this.formModel.pageno = this.tablePage.currentPage
      this.formModel.pagesize = this.tablePage.pageSize
      this.formModel.bgdate = new Date(this.daterange[0]).format('Ymd')
      this.formModel.eddate = new Date(this.daterange[1]).format('Ymd')
      this.formModel.rmtaddr = this.formModel.rmtaddr.replace(/(^\s*)|(\s*$)/g, "");  //去掉首尾的空格
      this.formModel.nodeid = this.formModel.nodeid.replace(/(^\s*)|(\s*$)/g, "");  //去掉首尾的空格
      this.formModel.logret = this.formModel.logret.replace(/(^\s*)|(\s*$)/g, "");  //去掉首尾的空格

      await getLogJnlLst(this.formModel)
        .then(async res => {
          this.allTableData = deepClone(res.data)
          this.tableData = paging(this.tablePage.currentPage, this.tablePage.pageSize, this.allTableData).data  // 前端分页
          this.tablePage.totalResult = res.data.length
          this.loading = false
        })
        .catch(err => {
          this.loading = false
        })
    },
    // 排序
    tableSort ({ order, property }) {
      const tmpAllData = deepClone(this.allTableData.slice().sort((a, b) => {
        if (order == 'asc') {
          return a[property].localeCompare(b[property]);
        } else {
          return b[property].localeCompare(a[property]);
        }
      }));
      const sortedData = paging(this.tablePage.currentPage, this.tablePage.pageSize, tmpAllData).data;
      return sortedData;
    },
  }
}
</script>

<style scoped>
.label_width {
  text-align: right;
  display: inline-block;
  width: 100px;
}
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
<style>
.vxe-table--tooltip-wrapper {
  z-index: 10000 !important;
}

@media screen and (min-width: 1201px) {
  .showchnlaccount-dialog {
    top: -12%;
    width: 70%;
  }
  .xtable {
    height: 60vh;
  }
}
@media screen and (max-width: 1600px) {
  .showchnlaccount-dialog {
    top: -12%;
    width: 80%;
  }
  .xtable {
    height: 50vh;
  }
}
@media screen and (max-width: 1300px) {
  .showchnlaccount-dialog {
    top: -12%;
    width: 90%;
  }
  .xtable {
    height: 45vh;
  }
}
@media screen and (max-width: 1100px) {
  .showchnlaccount-dialog {
    top: -15%;
    width: 100%;
    height: 100vh;
    overflow-y: auto;
  }
  .xtable {
    height: 60vh;
    overflow-y: visible;
  }
}
</style>
