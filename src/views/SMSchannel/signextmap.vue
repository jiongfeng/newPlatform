<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="签名内容：">
            <el-input v-model="listQuery.signstr"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="发送通道：">
            <el-select v-model="listQuery.chnlno"
                       clearable
                       placeholder="请选择"
                       size="mini"
                       style="width: 100%">
              <el-option v-for="item in selectOption.channelListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="短信账号：">
            <el-select v-model="listQuery.CustNo"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%;">
              <el-option v-for="item in selectOption.custOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="扩展号：">
            <el-input v-model="listQuery.extno"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div>
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="getData"> 搜索</el-button>

          <el-button type="primary"
                     size="mini"
                     icon="fa fa-plus"
                     @click="addInfo"> 新增</el-button>

          <el-button type="danger"
                     size="mini"
                     icon="fa fa-trash-o"
                     :disabled="delDisable"
                     :title="delTitle"
                     @click="delInfo"> 删除</el-button>
        </template>
      </vxe-toolbar>

      <vxe-table ref="signextmapTable"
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
                 highlight-current-row
                 @current-change="selectChangeEvent"
                 @cell-dblclick="editInfo"
                 v-loading="loading">
        <vxe-column v-for="(column,index) in tableColumnList"
                    :key="index"
                    v-bind="column">
          <template v-slot="{row}"
                    v-if="column.field == 'state'">
            <el-switch v-if="row.state === '0' || row.state === '1'"
                       v-model="row.state"
                       @change="batchStartOrStop(row.id,$event)"
                       active-value="0"
                       inactive-value="1"
                       active-color="#13ce66"
                       inactive-color="#909399">
            </el-switch>
            <span v-else-if="row.state==='2'"
                  style="color:#F56C6C;">删除</span>
            <span v-else></span>
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'chnlno'">
            <span v-if="row.chnlno === '*'">{{row.chnlno}}</span>
            <div v-else>
              <channel-popover :chnlno="row.chnlno"></channel-popover>
            </div>
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'custno'">
            <a v-if="row.custno != '*'"
               :title="custnoFormatter(row.custno)"
               style="color:#409EFF;">{{row.custno}}</a>
            <span v-else>{{row.custno}}</span>
          </template>
        </vxe-column>
      </vxe-table>
      <vxe-pager align="left"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager align="right"
                 size="mini"
                 background
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </div>

    <signextmap-add-or-update-dialog ref="signextmapAddOrUpdateDialog"
                                     :visible.sync="signextmapDialog"
                                     :id="dialogId"
                                     @get-data="getDataFirstPage" />
  </div>
</template>

<script>
import { deepClone, paging } from "@/utils";
import { delInfoSignextmap, signextmapGetlist, startorstopSignextmap, getChnlInfo } from "@/api/SMSchannel/signextmap";
import { getChnlNoLst } from "@/api/commonApi";
import ChannelPopover from "@/components/ChannelPopover/index"
import SignextmapAddOrUpdateDialog from "@/views/SMSchannel/components/signextmapAddorUpdateDialog";
import { getCustNoList } from "@/utils/commonRequests";

export default {
  name: "Signextmap",
  components: {
    SignextmapAddOrUpdateDialog,
    ChannelPopover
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
        return "请选择签名扩展！";
      }
      return "删除选中的签名扩展";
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
        { field: 'signstr', title: '签名内容', 'min-width': 100, visible: true },
        { field: 'chnlno', title: '发送通道', 'min-width': 90, visible: true, type: 'html' },
        { field: 'custno', title: '短信账号', 'min-width': 90, visible: true, type: 'html' },
        { field: 'extno', title: '扩展号', 'min-width': 90, visible: true },
        { field: 'state', title: '状态', 'min-width': 80, visible: true, type: 'html', align: 'center' },
        { field: 'corpnm', title: '公司名称', 'min-width': 90, visible: false },
        { field: 'lasttime', title: '最后更新时间', 'min-width': 130, visible: true },
        { field: 'remark', title: '备注', 'min-width': 80, visible: false }
      ],
      loading: false,
      chnlInfo: {},
      isShow: false,

      listQuery: {
        signstr: '',
        extno: '',
        chnlno: '',
        CustNo: '',
      },
      selectOption: {
        channelListOptions: [],
        custOptions: [],
      },

      signextmapDialog: false,
      dialogId: '',
    }
  },
  async mounted () {
    await this.getData()
    await this.GetChnlNoLst()
    await this.GetCustNoList()
  },
  methods: {
    //短信账号格式化
    custnoFormatter (data) {
      for (let i = 0; i < this.selectOption.custOptions.length; i++) {
        if (this.selectOption.custOptions[i].value == data) {
          return this.selectOption.custOptions[i].label
        }
      }
    },
    // 选择事件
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
    addInfo () {
      this.signextmapDialog = true
      this.dialogId = '0'
    },

    // 修改
    editInfo ({ row }) {
      this.signextmapDialog = true
      this.dialogId = row.id
    },

    // 启用停用
    async batchStartOrStop (uid, type) {
      const formData = new FormData
      formData.append('ids', uid)
      formData.append('state', type)
      const res = await startorstopSignextmap(formData)
      if (res.rspcode === "00000") {
        if (type === '0') {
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
        delInfoSignextmap(formData).then((res) => {
          if (res.rspcode === "00000") {
            this.$message.success('删除成功！');
            this.getData()
          }
        })
      }).catch(() => {
      });
    },
    // 回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.listQuery = this.$options.data().listQuery
      this.getData();
    },
    // 获取表格数据
    async getData () {
      this.loading = true
      signextmapGetlist(this.listQuery)
        .then(res => {
          this.allTableData = deepClone(res.data);
          this.tableData = paging(this.tablePage.currentPage, this.tablePage.pageSize, this.allTableData).data; // 前端分页
          this.tablePage.totalResult = parseInt(res.totalnum);
          this.selectData = [];
          this.$refs.signextmapTable.clearCurrentRow()
          this.loading = false;
        })
        .catch(err => {
          this.loading = false
        })
    },

    // 获取发送通道
    async GetChnlNoLst () {
      const res = await getChnlNoLst()
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        this.selectOption.channelListOptions.push({
          value: data[i].chnlno,
          label: data[i].chnlno + '-' + data[i].chnlname
        })
      }
      this.selectOption.channelListOptions.unshift({ value: '*', label: '*-所有通道' })
    },
    // 获取短信账号
    async GetCustNoList () {
      const list = await getCustNoList()
      this.selectOption.custOptions = list
      this.selectOption.custOptions.unshift({ value: '*', label: '*-所有账号' })
    },
  }
}
</script>

<style scoped>
/*高亮颜色*/
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
>>> .el-dialog__wrapper {
  overflow: hidden;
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
