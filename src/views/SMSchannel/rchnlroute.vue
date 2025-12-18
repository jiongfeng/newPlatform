<template>
  <div class="app-container">
    <div>
      <vxe-toolbar ref="xToolbar1"
                   :custom="{immediate: true}"
                   :refresh="{query: getDataFirstPage}">
        <template #buttons>
          <vxe-button status="primary"
                      content="新增"
                      size="mini"
                      icon="fa fa-plus"
                      @click="add">
          </vxe-button>
          <vxe-button status="primary"
                      content="修改"
                      size="mini"
                      icon="fa fa-edit"
                      @click="detail">
          </vxe-button>
          <vxe-button status="danger"
                      content="删除"
                      size="mini"
                      icon="fa fa-trash-o"
                      :disabled="delDisable"
                      :title="delTitle"
                      @click="delInfo(2)">
          </vxe-button>
          <el-input v-model="searchVal"
                    size="mini"
                    @input="searchEvent"
                    style="
              display: inline-block;
              width: 200px;
              float: right;
              margin-right: 10px;
            ">
            <i slot="prefix"
               class="el-input__icon el-icon-search"></i>
          </el-input>
        </template>
      </vxe-toolbar>
      <vxe-table ref="rchnlrouteTable"
                 :data="tableData"
                 border
                 stripe
                 round
                 auto-resize
                 size="mini"
                 row-id="preferno"
                 highlight-hover-row
                 :export-config="{}"
                 :tooltip-config="{theme: 'light'}"
                 :export-column="{}"
                 @cell-dblclick="update"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent"
                 :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
                 v-loading="loading">
        <vxe-column v-for="(column,index) in tableColumnList"
                    :key="index"
                    :formatter="column.field === 'state' ? statusFormatter : null"
                    :show-overflow="column.field !== 'custlst'"
                    v-bind="column">
          <template v-slot="{row}"
                    v-if="column.field === 'state'">
            <el-tooltip v-if="row.state === '0' || row.state === '1'"
                        effect="light"
                        :content="row.state==0?'点击停用':'点击启用'"
                        placement="right">
              <button @click.stop="()=>{}"
                      style="background-color:  transparent ;border: transparent">
                <el-switch v-if="row.state === '0' || row.state === '1'"
                           v-model="row.state"
                           @change="updstat(row)"
                           active-value="0"
                           inactive-value="1"
                           active-color="#13ce66"
                           inactive-color="#909399">
                </el-switch>
              </button>
            </el-tooltip>
            <span v-else-if="row.state === '2'"
                  style="color:#F56C6C;">异常</span>
            <span v-else></span>
          </template>
          <!-- 注释 add by zhy 20230718 -->
          <!-- <template v-slot="{row}"
                    v-else-if="column.field === 'custlst'">
            {{ row.custno }} -->
          <!-- <span v-for="(item,index) in row.custlst.replace(/^,*|,*$/g, '').split(',')"
                  :key="index">
              <span v-if="item === '*'"><a :title="custlstFormatter(item)"
                   style="color:#409EFF;">{{item}}</a></span>
              <span v-else-if="item === ''">无</span>
              <span v-else><a :title="custlstFormatter(item)"
                   @click="toCust(item)"
                   style="color:#409EFF;">{{item + ' '}}</a></span>
            </span> -->
          <!-- </template> -->
          <template v-slot="{ row }"
                    v-else-if="column.field == 'branch'">
            <span v-if="row.branch == '*'"
                  style="color:#337ab7;cursor: pointer;text-align:center;">*-所有机构</span>
            <span style="color: #1c84c6; cursor: pointer; text-align: center"
                  v-else
                  :title="branchchange(row.branch)">{{ row.branch }}</span>
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field === 'inchnllist'">
            <span v-if="row.inchnllist == '*'">*-所有渠道</span>
            <span v-else>{{changedan(row.inchnllist)}}</span>
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field === 'bcodelist'">
            <span v-if="row.inchnllist == '*'">*-所有业务渠道</span>
            <span v-else>{{changedan(row.bcodelist)}}</span>
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field === 'fend'">
            <span v-if="row.fend === '0'">否</span>
            <span v-if="row.fend === '1'">是</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field === 'sndpri'">
            {{row.froute.substr(1,1)}}
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field === 'chnlgrp'">
            <span style="cursor: pointer;color:#409EFF"
                  :title="chnlgrpmatter(row.chnlgrp)"
                  v-html="chnlgrpFomatter(row.chnlgrp)"></span>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
    <div>
      <vxe-pager align="left"
                 size="mini"
                 :layouts="['Sizes', 'Total']"
                 :current-page.sync="tablePage.currentPage"
                 :page-size.sync="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 v-show="tablePage.totalResult > 0"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>

      <vxe-pager align="right"
                 size="mini"
                 v-show="tablePage.totalResult > 0"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump' ]"
                 :current-page.sync="tablePage.currentPage"
                 :page-size.sync="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 @page-change="handlePageChange">
      </vxe-pager>
    </div>

    <rchnl-route-add-or-update-dialog ref="rchnlRouteAddOrUpdateDialog"
                                      :visible.sync="rchnlrouteDialog"
                                      :id="dialogId"
                                      @get-data="getDataFirstPage" />
  </div>
</template>

<script>
import { deepClone, paging } from "@/utils";
import { getLst, updStat } from "@/api/SMSchannel/rchnlRoute";
import RchnlRouteAddOrUpdateDialog from "@/views/SMSchannel/components/rchnlrouteAddorUpdateDialog";
import { getChnlGrpNoLst, getChnlNoLst } from "@/api/commonApi";
import { getEntpNoLst } from "@/utils/commonRequests";
import XEUtils from "xe-utils";

export default {
  name: "rchnlroute",
  components: {
    RchnlRouteAddOrUpdateDialog
  },
  computed: {
    // 删除按钮是否不能使用
    delDisable () {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 删除按钮的title
    delTitle () {
      let data = this.selectData;
      if (data.length == 0) {
        return "请选择通道路由！";
      }
      return "删除选中的通道路由";
    },
    // 发送机构格式转换 add by zhy 20230829
    branchchange () {
      const map = new Map();
      this.customerListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    // 短信账号内容格式化
    custlstFormatter () {
      const map = new Map();
      this.customerListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    chnlgrpFomatter () {
      const map = new Map();
      this.chnnlListOption.forEach(item => {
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
    chnlgrpmatter () {
      const map = new Map();
      this.chnnlListOption.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    }
  },
  data () {
    return {
      //分页
      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0
      },
      allTableData: [],
      selectData: [],
      tableData: [],
      tableColumnList: [
        { type: 'checkbox', width: '50px' },
        { field: 'preferno', title: '优先序号', 'min-width': 90, sortable: true, visible: true },
        { field: 'routename', title: '名称', 'min-width': 90, sortable: true, visible: true },
        // { field: 'custlst', title: '短信账号', 'min-width': 260, sortable: true, visible: true, type: 'html' },
        { field: 'branch', title: '发送机构', sortable: true, visible: true, type: 'html', 'min-width': 90 },
        { field: 'inchnllist', title: '渠道代码', 'min-width': 100, sortable: true, visible: true, type: 'html' },
        { field: 'bcodelist', title: '业务渠道', 'min-width': 100, sortable: true, visible: true, type: 'html' },
        { field: 'chnlgrp', title: '通道组/通道', 'min-width': 120, sortable: true, visible: true },
        { field: 'fend', title: '最终规则', 'min-width': 100, sortable: true, visible: true, type: 'html' },
        { field: 'state', title: '状态', 'min-width': 80, sortable: true, visible: true, type: "html", align: "center" },
        { field: 'sndpri', title: '发送优先级', 'min-width': 100, sortable: true, visible: false },
        { field: 'contexpr', title: '内容正则', 'min-width': 100, sortable: true, visible: false },
        { field: 'lasttime', title: '最后更新时间', 'min-width': 140, sortable: true, visible: true },
        { field: 'remark', title: '备注', 'min-width': 70, sortable: true, visible: true },
      ],
      loading: false,
      // dialog弹框
      rchnlrouteDialog: false,
      dialogId: '',
      customerListOptions: [],
      chnnlListOption: [],
      searchVal: "",
    }
  },
  async mounted () {
    await this.getData()
    await this.GetChnlList()
    await this.getEntpList()
  },
  methods: {
    //当vxe-table组件导出时状态没翻译 add by zhy 20231107
    statusFormatter ({ cellValue }) {
      if (cellValue == 0) {
        return '启用';
      } else {
        return '停用';
      }
    },
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "preferno",
          "routename",
          "branch",
          "inchnllist",
          "bcodelist",
          "chnlgrp",
          "fend",
          "state",
          "sndpri",
          "contexpr",
          "lasttime",
          "remark",
        ];
        let filterTableData = this.allTableData.filter((item) =>
          searchProps.some(
            (key) =>
              XEUtils.toValueString(item[key])
                .toLowerCase()
                .indexOf(filterName) > -1
          )
        );
        this.tablePage.currentPage = currentPage;
        this.tablePage.totalResult = filterTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          filterTableData
        ).data;
      } else {
        this.tablePage.currentPage = currentPage;
        this.tablePage.totalResult = this.allTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
      this.selectData = []
    },
    // 当前行改变
    selectChangeEvent ({ row }) {
      this.selectData = this.$refs.rchnlrouteTable.getCheckboxRecords();
    },
    // 前往短信账号
    toCust (item) {
      this.$router.push({ name: "短信账号管理", params: { custno: item } })
    },
    // 回到第一页搜索
    getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1
      this.getData()
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.allTableData
      ).data; // 前端分页
      this.searchEvent(this.searchVal, currentPage); // 筛选
    },
    // 获取表格数据
    async getData () {
      this.loading = true
      await getLst()
        .then(async res => {
          this.allTableData = deepClone(res.data);
          this.tableData = paging(this.tablePage.currentPage, this.tablePage.pageSize, this.allTableData).data; // 前端分页
          this.tablePage.totalResult = parseInt(res.totalnum)
          this.selectData = [];
          await this.$refs.rchnlrouteTable.clearCurrentRow()
          this.loading = false;
        })
        .catch(err => {
          this.loading = false
        })
    },
    // 排序
    tableSort ({ order, property }) {
      let tmpAllData = []
      if (property == 'preferno') {
        tmpAllData = deepClone(
          this.allTableData.slice().sort((a, b) => {
            if (order == "asc") {
              return a[property] - b[property];
            } else {
              return b[property] - a[property];
            }
          })
        );
      } else {
        tmpAllData = deepClone(
          this.allTableData.slice().sort((a, b) => {
            if (order == "asc") {
              return a[property].localeCompare(b[property]);
            } else {
              return b[property].localeCompare(a[property]);
            }
          })
        );
      }
      let changeData = []
      this.searchVal ? changeData = this.tableData : changeData = tmpAllData
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        changeData
      ).data;
      return sortedData;
    },
    // 新增消息
    add () {
      this.rchnlrouteDialog = true
      this.dialogId = '0'
    },
    // 编辑信息
    async update ({ row }) {
      this.rchnlrouteDialog = true
      this.dialogId = row.preferno
    },
    //启用停用
    async updstat (row) {
      const formData = new FormData()
      formData.append('prefernos', row.preferno)
      formData.append('state', row.state)
      const res = await updStat(formData)
      if (res.rspcode == '00000') {
        let msg = ''
        if (row.state == 0) {
          msg = '启用成功！'
        } else {
          msg = '停用成功！'
        }
        this.$message({
          message: msg,
          type: 'success'
        });
        // await this.getData()
      } else {
        row.state = row.state == 0 ? "1" : "0";
      }
    },
    // 删除信息
    async delInfo (state) {
      if (this.selectData.length !== 1) {
        this.$message.error('请选择表格中的一行')
      } else {
        let id = this.selectData[0].preferno
        this.$confirm('确认要删除这1条记录吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          const formData = new FormData()
          formData.append('prefernos', id)
          formData.append('state', state)
          updStat(formData).then((res) => {
            if (res.rspcode == '00000') {
              this.$message({
                message: '删除成功！',
                type: 'success'
              });
              this.getData()
            }
          })
        }).catch(() => {
        });
      }

    },
    //获取短信账号
    // async GetCustNoList () {
    //   const list = await getCustNoList()
    //   this.customerListOptions = list
    //   this.customerListOptions.unshift({ 'value': '*', 'label': '*-所有账号' })
    // },
    /* 获取发送机构 add by zhy 20230718 */
    async getEntpList () {
      this.customerListOptions = await getEntpNoLst();
    },
    // 获取通道通道组
    async GetChnlList () {
      const res = await getChnlNoLst()
      const rsp = await getChnlGrpNoLst()

      if (res.rspcode === '00000' && rsp.rspcode === '00000') {
        let options = []

        for (let i = 0; i < res.data.length; i++) {
          options.push({
            'value': res.data[i].chnlno,
            'label': res.data[i].chnlno + '-' + res.data[i].chnlname,
            'servno': res.data[i].servno,
            key: '通道'
          })
        }

        for (let i = 0; i < rsp.data.length; i++) {
          options.push({
            'value': rsp.data[i].chnlgrpno,
            'label': rsp.data[i].chnlgrpno + '-' + rsp.data[i].chnlgrpname,
            key: '通道组'
          })
        }
        this.chnnlListOption = options
      }
    },

    //转换渠道格式 add by zhy 20230711
    changedan (data) {
      data = data.replace(/^,*|,*$/g, "")
      return data;
    },

    //修改按钮 add by zhy 20230711
    detail () {
      if (this.selectData.length !== 1) {
        this.$message.error('请选择一行')
      } else {
        this.dialogId = this.selectData[0].preferno
        this.rchnlrouteDialog = true
      }
    },
  }
}
</script>

<style scoped>
/*高亮颜色*/
/* >>> .row--current {
  background-color: rgb(250, 236, 216) !important;
} */
/deep/ .el-dialog__wrapper {
  overflow: hidden;
}
</style>
