<template>
  <el-dialog :title="dialog_title"
             :visible="visible"
             @close="close"
             :close-on-click-modal="false"
             custom-class="lnklstDialog">
    <el-form :model="lnkLstModel"
             ref="lnkLstModel"
             v-loading="loading"
             label-width="120px">
      <el-row>
        <el-col :span="12">
          <el-form-item label="节点ID">
            <el-input v-model="lnkLstModel.nodeid"
                      disabled
                      style="width: 95%"></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="远端地址">
            <el-input v-model="lnkLstModel.iurl"
                      disabled
                      style="width: 95%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="12">
          <el-form-item label="通道列表">
            <el-input v-model="lnkLstModel.chnllst"
                      disabled
                      style="width: 95%"></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="登录账号">
            <el-input v-model="lnkLstModel.ruser"
                      disabled
                      style="width: 95%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="12">
          <el-form-item label="链路数">
            <el-input v-model="lnkLstModel.lnkcnt"
                      disabled
                      style="width: 50%"></el-input>
            <span style="color: deepskyblue; font-size: 15px ; margin-left: 10px">(当前链路/总链路)</span>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-button size="small"
                     icon="el-icon-refresh"
                     @click="refreshLinkTable"
                     style="float: right;margin-right: 4%"></el-button>
          <el-button type="danger"
                     size="small"
                     icon="el-icon-circle-close"
                     @click="stopNode"
                     v-show="flag"
                     style="float: right;margin-right: 1%;margin-left: 0">stop
          </el-button>
          <el-button type="primary"
                     size="small"
                     icon="el-icon-view"
                     @click="initNode"
                     v-show="flag"
                     style="float: right;margin-right: 1%">init
          </el-button>
        </el-col>
      </el-row>

      <!-- <el-tabs type="border-card"
               v-model="lnkLstName"
               @tab-click="lnkLstTabClick"> -->
      <!-- <el-tab-pane label="链路信息" -->
      <!-- name="first"> -->
      <div class="table-height">
        <vxe-table ref="lnkLstTable"
                   border
                   stripe
                   round
                   auto-resize
                   size="mini"
                   max-height="84%"
                   highlight-hover-row
                   show-overflow
                   :tooltip-config="{theme: 'light'}"
                   :data="lnkLstData">
          <vxe-column v-for="(column,index) in lnkLstColumnList"
                      :key="index"
                      v-bind="column">
            <template v-slot="{ row }"
                      v-if="column.field == 'LastTime'">
              <span>{{row.LastTime.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6.$7")}}</span>
            </template>

            <template v-slot="{ row }"
                      v-else-if="column.field == 'Status'">
              <span v-if="row.Status === '0'"
                    style="color:#F56C6C;">初始化</span>
              <span v-else-if="row.Status === '1'"
                    style="color:#E6A23C;">建立连接</span>
              <span v-else-if="row.Status === '2'"
                    style="color:#67C23A;">登录成功</span>
              <span v-else>{{row.Status}}</span>
            </template>
          </vxe-column>
        </vxe-table>

        <div>
          <vxe-pager v-show="lnkLsttablePage.totalResult>1"
                     align="left"
                     size="mini"
                     class="pager-left"
                     :layouts="['Sizes', 'Total']"
                     :current-page.sync="lnkLsttablePage.currentPage"
                     :page-size.sync="lnkLsttablePage.pageSize"
                     :total="lnkLsttablePage.totalResult">
          </vxe-pager>

          <vxe-pager v-show="lnkLsttablePage.totalResult>1"
                     align="right"
                     size="mini"
                     background
                     :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump' ]"
                     :current-page.sync="lnkLsttablePage.currentPage"
                     :page-size.sync="lnkLsttablePage.pageSize"
                     :total="lnkLsttablePage.totalResult">
          </vxe-pager>
        </div>
      </div>
      <!-- </el-tab-pane> -->
      <!-- <el-tab-pane label="通道登录流水" name="second">
          <div class="table-height">
            <vxe-table
              ref="lnkLstChnlTable"
              border
              stripe
              round
              auto-resize
              size="mini"
              max-height="84%"
              highlight-hover-row
              show-overflow
              :sort-config="{
                defaultSort: { field: 'logtime', order: 'desc' },
                trigger: 'cell',
                sortMethod: tableSort
              }"
              :tooltip-config="{theme: 'light'}"
              :data="lnkLstChnlData">
              <vxe-column
                v-for="(column,index) in lnklstchnlColumnList"
                :key="index"
                v-bind="column">
                <template v-slot="{ row }" v-if="column.field == 'logtime'">
                  <span>{{row.logtime.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6.$7")}}</span>
                </template>

                <template v-slot="{ row }" v-else-if="column.field == 'logret'">
                  <span v-if="row.logret !== '0'" style="color:#F56C6C;">{{row.logret}}</span>
                  <span v-else>{{row.logret}}</span>
                </template>

                <template v-slot="{ row }" v-else-if="column.field == 'foper'">
                  <span v-if="row.foper === '1'" style="color:#67C23A;">登陆</span>
                  <span v-else style="color:#F56C6C;">退出登录</span>
                </template>
              </vxe-column>
            </vxe-table>

            <div>
              <vxe-pager
                v-show="lnkLstChnltablePage.totalResult>1"
                align="left"
                size="mini"
                class="pager-left"
                :layouts="['Sizes', 'Total']"
                :current-page="lnkLstChnltablePage.currentPage"
                :page-size="lnkLstChnltablePage.pageSize"
                :total="lnkLstChnltablePage.totalResult"
                @page-change="handlePageChange">
              </vxe-pager>

              <vxe-pager
                v-show="lnkLstChnltablePage.totalResult>1"
                align="right"
                size="mini"
                background
                :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump' ]"
                :current-page="lnkLstChnltablePage.currentPage"
                :page-size="lnkLstChnltablePage.pageSize"
                :total="lnkLstChnltablePage.totalResult"
                @page-change="handlePageChange">
              </vxe-pager>
            </div>
          </div>

        </el-tab-pane> -->
      <!-- </el-tabs> -->
    </el-form>
    <template #footer>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { getLnkLst, initnode, loadStream, stopnode } from "@/api/SMSchannel/channel";
import { deepClone, paging } from "@/utils";

export default {
  name: "channel-view-lnk-lst-dialog",
  props: ['visible', 'lnklstChnl', 'node'],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        await this.GetLnkLst(this.lnklstChnl)
        await this.LoadStream(this.lnklstChnl)
      }

    }
  },
  data () {
    return {
      dialog_title: '链路信息',
      lnkLstModel: {
        chnlno: '',
        lnkcnt: '',
        chnllst: '',
        nodeid: '',
        iurl: '',
        maxlnk: '',
        ruser: ''
      },
      flag: true,/* init、stop按钮隐藏 add by hxl 20190328 */
      loading: false,

      lnkLstName: 'first',
      lnkLstData: [],
      lnkLstChnlData: [],
      allTableData: [],

      lnkLstColumnList: [
        { field: 'SockID', title: 'SockID', sortable: true, 'min-width': 80 },
        { field: 'RemoteIp', title: '上游IP端口', sortable: true, 'min-width': 120 },
        { field: 'ConnStr', title: '本方IP端口', sortable: true, 'min-width': 120 },
        { field: 'RunNode', title: '节点', sortable: true, 'min-width': 80 },
        { field: 'LastTime', title: '登录时间', sortable: true, 'min-width': 140, type: 'html' },
        { field: 'Status', title: '状态', 'min-width': 80, type: 'html' },
      ],
      lnklstchnlColumnList: [
        { field: 'rmtaddr', title: '远程IP端口', sortable: true, 'min-width': 120 },
        { field: 'lcladdr', title: '本地IP端口', sortable: true, 'min-width': 120 },
        { field: 'logtime', title: '登录时间', sortable: true, width: 160, type: 'html' },
        { field: 'RunNode', title: '节点', sortable: true },
        { field: 'connid', title: '链路号', sortable: true, width: 80 },
        { field: 'sockid', title: 'SockID', sortable: true, width: 80 },
        { field: 'logret', title: '返回码', sortable: true, width: 80, type: 'html' },
        { field: 'foper', title: '操作类型', sortable: true, width: 90, type: 'html' }
      ],

      lnkLsttablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
      lnkLstChnltablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      }
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.lnkLstChnltablePage.currentPage = currentPage;
      this.lnkLstChnltablePage.pageSize = pageSize;
      await this.LoadStream(this.lnklstChnl)
    },
    // 表格刷新
    refreshLinkTable () {
      if (this.lnkLstName === 'first') {
        this.GetLnkLst(this.lnklstChnl)
      } else {
        this.LoadStream(this.lnklstChnl)
      }
    },
    // 标签页切换事件
    lnkLstTabClick (tab) {
      switch (tab.name) {
        case 'first':
          this.dialog_title = "链路信息";
          this.flag = true;
          break
        case 'second':
          this.dialog_title = "通道登陆流水";
          this.flag = false;
      }
    },

    // 停用节点
    async stopNode () {
      this.loading = true

      const formData = new FormData
      formData.append('nodeid', this.lnkLstModel.nodeid)
      formData.append('chnlno', this.lnklstChnl)
      const res = await stopnode(formData)
      if (res.rspcode === '00000') {
        await this.GetLnkLst(this.lnklstChnl)
        await this.LoadStream(this.lnklstChnl)
        this.$message.success('停用节点成功')
        this.loading = false
      }
    },
    /* 启用链路信息 node by zzw */
    async initNode () {
      this.loading = true;

      const formData = new FormData
      formData.append('nodeid', this.lnkLstModel.nodeid)
      formData.append('lnknum', this.lnkLstModel.maxlnk)
      formData.append('chnlno', this.lnklstChnl)
      const res = await initnode(formData)
      if (res.rspcode === '00000') {
        await this.GetLnkLst(this.lnklstChnl)
        await this.LoadStream(this.lnklstChnl)
        this.$message.success('初始化节点成功')
        this.loading = false
      }
    },
    // 获取链路信息数据
    async GetLnkLst (id) {
      const res = await getLnkLst({ chnlno: id })
      this.lnkLstData = res.data

      /*给后台获取到的数据直接赋值*/
      if (this.node == '*') {
        this.lnkLstModel.lnkcnt = res.lnkcnt + "/" + Number(res.maxlnk) * 2;
      } else {
        this.lnkLstModel.lnkcnt = res.lnkcnt + "/" + res.maxlnk;
      }

      this.lnkLstModel.chnllst = res.chnllst;
      this.lnkLstModel.nodeid = res.nodeid;
      this.lnkLstModel.iurl = res.iurl;
      this.lnkLstModel.maxlnk = res.maxlnk;
      this.lnkLstModel.ruser = res.ruser; //添加“登录账号”的显示

      this.lnkLsttablePage.totalResult = Number(res.maxlnk)
    },
    // 获取登录流水数据
    async LoadStream (id) {
      const res = await loadStream({
        chnlno: id,
        pageno: this.lnkLstChnltablePage.currentPage,
        pagesize: this.lnkLstChnltablePage.pageSize
      })
      this.allTableData = deepClone(res.data)
      this.lnkLstChnlData = paging(this.lnkLstChnltablePage.currentPage, this.lnkLstChnltablePage.pageSize, this.allTableData).data  // 前端分页
      this.lnkLstChnltablePage.totalResult = res.data.length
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
      const sortedData = paging(this.lnkLstChnltablePage.currentPage, this.lnkLstChnltablePage.pageSize, tmpAllData).data;
      return sortedData;
    },
  }
}
</script>

<style scoped>
/*禁用下的字体颜色*/
/deep/ .el-input.is-disabled .el-input__inner {
  color: #333333;
}
.pager-left {
  float: left;
}
</style>
<style>
@media screen and (min-width: 1201px) {
  .lnklstDialog {
    width: 55%;
    top: -10%;
  }
  .table-height {
    height: 40vh;
    overflow: hidden;
  }
}
@media screen and (max-width: 1400px) {
  .lnklstDialog {
    width: 65%;
    top: -13%;
  }
  .table-height {
    height: 40vh;
    overflow: hidden;
  }
}
@media screen and (max-width: 1300px) {
  .lnklstDialog {
    width: 100%;
    height: 100vh;
    top: -15%;
    overflow-y: auto;
  }
  .table-height {
    height: 90vh;
    /*overflow: hidden*/
  }
}
</style>
