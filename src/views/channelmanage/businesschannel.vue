<template>
  <div class="app-container">
    <el-form :model="formModel"
             id="searchform"
             label-width="120px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="业务渠道名称:"
                        class="channel">
            <el-input style="width:60%"
                      size="mini"
                      v-model="formModel.bcodenm"></el-input>
            <!-- <el-select clearable
                       filterable
                       placeholder="请选择"
                       style="width:60%"
                       size="mini"
                       v-model="formModel.bcodenm">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.ChanListOption">
              </el-option>
            </el-select> -->
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="业务渠道代码:"
                        class="channel">
            <el-input style="width:60%"
                      size="mini"
                      v-model="formModel.bcode"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="状态:"
                        class="channel">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       style="width:60%"
                       size="mini"
                       v-model="formModel.state">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.StateOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <vxe-toolbar :custom="{ immediate: true }"
                 ref="xToolbar"
                 :refresh="{ query: getDataFirstPage }">
      <template v-slot:buttons>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-search"
                   @click="getDataFirstPage">
          搜索
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-plus"
                   @click="addLst">
          新增
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-edit"
                   @click="detail">
          修改
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-eye"
                   @click="batchStartOrStop(0)">
          启用
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-eye-slash"
                   @click="batchStartOrStop(1)">
          停用
        </el-button>
        <el-button type="danger"
                   size="mini"
                   icon="fa fa-trash-o"
                   :disabled="delDisable"
                   @click="delLst">
          删除
        </el-button>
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
                 ref="xTable"
                 row-id="id"
                 max-height="450px"
                 :column-config="{ resizable: true }"
                 :export-config="{}"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 @cell-dblclick="cellDBLClickEvent"
                 :data="tableData"
                 v-loading="loading"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'state'">
            <span v-if="row.state == '0'"
                  style="color: #1ab394">启用</span>
            <span v-else-if="row.state == '1'"
                  style="color: #ed5666">停用</span>
          </template>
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

    <business-dialog ref="channelmanageDialog"
                     :id="dialogId"
                     :visible.sync="dialogVisible"
                     @get-data="getDataFirstPage"
                     :type="this.type"></business-dialog>
  </div>
</template>

  <script>
import { getlst, delect, getstat } from "@/api/Busscode"
import { getinchList } from "@/api/commonApi";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import businessDialog from "./components/businessDialog.vue"

export default {
  name: "smsrvaldtime",
  components: { businessDialog },
  computed: {
    // 删除按钮是否不能使用
    delDisable () {
      let data = this.selectTableData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
  },
  data () {
    return {
      formModel: {
        bcode: "",
        bcodenm: "",
        state: "",
      },
      showModel: {
        ChanListOption: [],
        StateOptions: [
          { value: '0', label: '启用' },
          { value: '1', label: '停用' },
        ],
      },
      rules: {
        bcode: [
          { required: true, message: '业务渠道代码不能为空', trigger: 'blur' },
          { min: 1, max: 10, message: '请输入1~10个字符', trigger: 'blur' },
          { pattern: /^[A-Za-z0-9]+$/, message: '仅支持数字和字母', trigger: 'blur' }
        ],
        bcodenm: [
          { required: true, message: '业务渠道代码不能为空', trigger: 'blur' },
          { min: 1, max: 10, message: '请输入1~10个字符', trigger: 'blur' },
        ]
      },
      tableColumnList: [{
        type: 'checkbox',
        width: '40px'
      }, {
        field: 'bcode',
        title: '业务渠道代码',
      }, {
        field: 'bcodenm',
        title: '业务渠道名称',
      }, {
        field: 'state',
        title: '状态',
      }, {
        field: 'lasttime',
        title: '最后更新时间',
        sortable: true,
      }, {
        field: 'remark',
        title: '备注',
        width: 300,
      }],
      selectTableData: [],
      tablePage: {
        currentPage: 1,
        pageSize: 20
      },
      totalResult: 0,
      loading: false,
      tableData: [],
      dialogId: '',
      type: '',
      dialogVisible: false
    };
  },
  async mounted () {
    await this.getData();
    await this.getinchList();
  },
  methods: {
    // 新增
    addLst () {
      this.dialogId = "0";
      this.dialogVisible = true;
      this.type = "add";
    },
    /* 双击弹窗 */
    cellDBLClickEvent ({ row }) {
      this.dialogId = row.bcode;
      this.dialogVisible = true;
      this.type = "update";
    },
    // 批量启用、停用
    async batchStartOrStop (data) {
      if (this.selectTableData.length !== 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let params = {}
      params.bcode = this.selectTableData[0].bcode
      params.state = data
      await getstat(params).then(res => {
        if (res.rspcode == "00000") {
          if (data == "0") {
            this.$message.success("启用成功");
          } else {
            this.$message.success("停用成功");
          }
        }
        this.getData();
      });
    },
    // 批量删除
    delLst () {
      if (this.selectTableData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let ids = "";
      for (let i = 0; i < this.selectTableData.length; i++) {
        ids += this.selectTableData[i].bcode + ",";
      }
      // 去除首尾的逗号
      ids = ids.replace(/^,*|,*$/g, "");
      this.$confirm(
        "确认要删除这" + this.selectTableData.length + "条记录吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          const res = await delect({ bcodes: ids, state: "2" });
          if (res.rspcode == "00000") {
            this.$message.success("删除成功");
            this.getData();
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    /* 获取表格数据 */
    async getData () {
      this.loading = true;
      let params = {}
      params.pageno = this.tablePage.currentPage
      params.pagesize = this.tablePage.pageSize
      if (this.formModel.bcode) params.bcode = this.formModel.bcode
      if (this.formModel.bcodenm) params.bcodenm = this.formModel.bcodenm
      if (this.formModel.state) params.state = this.formModel.state
      await getlst(params).then(async (res) => {
        if (res.rspcode === "00000") {
          this.allTableData = deepClone(res.data);
          this.allTableData.sort((a, b) => {
            return b.lasttime.localeCompare(a.lasttime);
          });
          this.tableData = paging(
            this.tablePage.currentPage,
            this.tablePage.pageSize,
            this.allTableData
          ).data; // 前端分页
          this.totalResult = parseInt(res.totalnum);
          this.selectTableData = [];
        }
        this.loading = false;
      });
    },
    /* 表格选择事件 */
    selectChangeEvent () {
      this.selectTableData = this.$refs.xTable.getCheckboxRecords();
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.allTableData
      ).data; //前端分页

      this.selectTableData = [];
      this.$refs.xTable.clearCurrentRow();
    },
    // 回到第一页搜索
    async getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },

    // 排序
    tableSort ({ order, property }) {
      const tmpAllData = deepClone(
        this.tableData.slice().sort((a, b) => {
          if (order == "asc") {
            return a[property].localeCompare(b[property]);
          } else {
            return b[property].localeCompare(a[property]);
          }
        })
      );
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        tmpAllData
      ).data;
      return sortedData;
    },
    //点击修改 add by zhy 20230710
    detail () {
      if (this.selectTableData.length !== 1) {
        this.$message.error('请选中一项表格内容')
      } else {
        this.dialogId = this.selectTableData[0].bcode
        this.type = "update";
        this.dialogVisible = true;
      }
    },
    getinchList () {
      getinchList().then(res => {
        let status = ''
        res.data.forEach((item, index) => {
          if (item.state == 1) {
            status = '(已停用)'
          } else {
            status = ''
          }
          item.value = item.inchnlnm
          item.label = item.inchnlnm
        })
        this.showModel.ChanListOption = res.data
      })
    },
  },
};
</script>

  <style scoped>
.channel {
  margin-bottom: unset;
}
/* 控制搜索条件选框 */
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
</style>
