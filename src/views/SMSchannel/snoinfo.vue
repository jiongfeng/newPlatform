<template>
  <div class="app-container">
    <div>
      <vxe-toolbar ref="xToolbar1"
                   export
                   :custom="{immediate: true}"
                   :refresh="{query: getDataFirstPage}">
        <template #buttons>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-plus"
                     @click="newInfo">
            新增
          </el-button>
          <el-button type="danger"
                     size="mini"
                     icon="fa fa-trash-o"
                     :disabled="delDisable"
                     :title="delTitle"
                     @click="delInfo">
            删除
          </el-button>
        </template>
      </vxe-toolbar>
    </div>
    <div>
      <vxe-table ref="snoinfoTable"
                 :data="tableData"
                 border
                 stripe
                 round
                 auto-resize
                 size="mini"
                 show-overflow
                 row-id="id"
                 :tooltip-config="{theme: 'light'}"
                 :export-config="{}"
                 highlight-hover-row
                 @cell-dblclick="editInfo"
                 @current-change="selectChangeEvent"
                 highlight-current-row
                 v-loading="loading">
        <vxe-column v-for="(column,index) in tableColumnList"
                    :key="index"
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
                           @change="batchStartOrStop(row)"
                           active-value="0"
                           inactive-value="1"
                           active-color="#13ce66"
                           inactive-color="#909399">
                </el-switch>
              </button>
            </el-tooltip>
            <span v-else
                  style="color:#F56C6C;">异常</span>
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'chnlno'">
            <span v-if="row.chnlno == '*'">{{row.chnlno}}</span>
            <a :title="chnlnoFormatter(row.chnlno)"
               v-else
               style="color:#409EFF;">{{row.chnlno}}</a>
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'custno'">
            <span v-if="row.custno == '*'">{{row.custno}}</span>
            <span v-else-if="row.custno == ''">无</span>
            <a :title="custnoFormatter(row.custno)"
               v-else
               style="color:#409EFF;">{{row.custno}}</a>
          </template>
        </vxe-column>
      </vxe-table>

      <div>
        <vxe-pager align="left"
                   size="mini"
                   :layouts="['Sizes', 'Total']"
                   :current-page.sync="tablePage.currentPage"
                   :page-size.sync="tablePage.pageSize"
                   :total="tablePage.totalResult"
                   @page-change="handlePageChange"
                   style="float: left">
        </vxe-pager>

        <vxe-pager align="right"
                   size="mini"
                   background
                   :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump' ]"
                   :current-page.sync="tablePage.currentPage"
                   :page-size.sync="tablePage.pageSize"
                   :total="tablePage.totalResult"
                   @page-change="handlePageChange">
        </vxe-pager>
      </div>
    </div>
    <snoinfo-add-or-update-dialog ref="snoinfoAddOrUpdateDialog"
                                  :visible.sync="mo_dialog"
                                  :id="dialogId"
                                  @get-data="getDataFirstPage" />
  </div>
</template>

<script>
import { deepClone, paging } from "@/utils";
import { snoinfoGetLst, startorstop, snoinfoDelinfo, getCustomerList, getlist } from "@/api/SMSchannel/snoinfo";
import SnoinfoAddOrUpdateDialog from "@/views/SMSchannel/components/snoinfoAddorUpdateDialog";

export default {
  name: "Snoinfo",
  components: {
    SnoinfoAddOrUpdateDialog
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
        return "请选择短信路由！";
      }
      return "删除选中的短信路由";
    },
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
      tableData: [],
      selectData: [],
      tableColumnList: [
        { field: 'id', title: 'id', 'min-width': 60, sortable: true, visible: false },
        { field: 'servno', title: '服务号', 'min-width': 100, sortable: true, visible: true },
        { field: 'servlen', title: '长度', 'min-width': 70, sortable: true, visible: true },
        { field: 'servname', title: '服务号名称', 'min-width': 100, sortable: true, visible: true },
        { field: 'chnlno', title: '通道', 'min-width': 100, sortable: true, visible: true },
        { field: 'custno', title: '独占账号', 'min-width': 100, sortable: true, visible: true },
        { field: 'state', title: '状态', 'min-width': 80, sortable: true, visible: true, type: 'html', align: 'center' },
        { field: 'lasttime', title: '最后更新时间', 'min-width': 140, sortable: true, visible: true },
      ],
      loading: false,

      mo_dialog: false,
      dialogId: '',

      customerOptions: [],
      chnlOptions: []
    }
  },
  async mounted () {
    await this.getData()
    await this.GetCustomerList()
    await this.getChnlList()
  },
  methods: {
    // 通道内容格式化
    chnlnoFormatter (data) {
      for (let i = 0; i < this.chnlOptions.length; i++) {
        if (this.chnlOptions[i].value == data) {
          return this.chnlOptions[i].label
        }
      }
    },
    // 账号内容格式化
    custnoFormatter (data) {
      for (let i = 0; i < this.customerOptions.length; i++) {
        if (this.customerOptions[i].value == data) {
          return this.customerOptions[i].label
        }
      }
    },
    // 当前行改变
    selectChangeEvent ({ row }) {
      this.selectData = [row]
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 新增
    newInfo () {
      this.mo_dialog = true
      this.dialogId = '0'
    },

    // 修改
    editInfo ({ row }) {
      this.mo_dialog = true
      this.dialogId = row.id
    },

    // 启用停用
    async batchStartOrStop (row) {
      const formData = new FormData
      formData.append('ids', row.id)
      formData.append('state', row.state)
      const res = await startorstop(formData)
      if (res.rspcode === "00000") {
        if (row.state == 0) {
          this.$message.success('启用成功！');
        } else {
          this.$message.success('停用成功！');
        }
      } else {
        // 错误的情况，状态要改回去
        row.state = row.state == 0 ? "1" : "0";
      }
    },

    // 删除
    delInfo () {
      let that = this
      let uid = this.selectData[0].id
      this.$confirm('确认要删除这1条记录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const formData = new FormData
        formData.append('ids', uid)
        formData.append('state', '2')
        snoinfoDelinfo(formData).then((res) => {
          if (res.rspcode === "00000") {
            that.$message.success('删除成功！');
            that.getData();
          }
        })
      }).catch(() => {
      });
    },

    // dialog返回事件
    getDataFirstPage () {
      this.tablePage.currentPage = 1
      this.getData()
    },
    // 获取表格数据
    async getData () {
      this.loading = true
      await snoinfoGetLst()
        .then(res => {
          this.allTableData = deepClone(res.data);
          this.tableData = paging(this.tablePage.currentPage, this.tablePage.pageSize, this.allTableData).data; // 前端分页
          this.tablePage.totalResult = Number(res.totalnum)
          this.selectData = [];
          this.$refs.snoinfoTable.clearCurrentRow()
          this.loading = false;
        })
        .catch(err => {
          this.loading = false
        })
    },
    // 排序
    tableSort ({ order, property }) {
      const tmpAllData = deepClone(this.allTableData.slice().sort((a, b) => {
        if (property != 'id' && property != 'servno' && property != 'servlen') {
          if (order == 'asc') {
            return a[property].localeCompare(b[property]);
          } else {
            return b[property].localeCompare(a[property]);
          }
        } else {
          if (order == 'asc') {
            return a[property] - b[property]
          } else {
            return b[property] - a[property]
          }
        }
      }));
      const sortedData = paging(this.tablePage.currentPage, this.tablePage.pageSize, tmpAllData).data;
      return sortedData;
    },
    /* 获取客户列表 */
    async GetCustomerList () {
      this.customerOptions = []
      const res = await getCustomerList()
      if (res.rspcode === '00000') {
        for (let i = 0; i < res.data.length; i++) {
          this.customerOptions.push({
            value: res.data[i].custno,
            label: res.data[i].custno + '-' + res.data[i].custname
          });
        }
      }
    },

    /* 获取通道列表 */
    async getChnlList () {
      this.chnlOptions = []
      const res = await getlist()
      if (res.rspcode === "00000") {
        let data = res.data;
        for (let i = 0; i < data.length; i++) {
          this.chnlOptions.push({
            value: data[i].chnlno,
            label: data[i].chnlno + "-" + data[i].chnlname
          })
        }
      }
    },
  }
}
</script>

<style scoped>
/deep/ .el-dialog__wrapper {
  overflow: hidden;
}

/*高亮颜色*/
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
</style>
