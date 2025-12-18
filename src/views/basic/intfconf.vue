<template>
  <div class="app-container">
    <el-row>
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-plus"
                     @click="increase">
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
      <!-- 表格本体 -->
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="xTable"
                 highlight-current-row
                 row-id=""
                 @current-change="selectChangeEvent"
                 :export-config="{}"
                 empty-text="暂无数据"
                 :data="tableData"
                 @cell-dblclick="upDate"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{row}"
                    v-if="column.field == 'commtp'">
            {{commtpFormart(row.commtp)}}
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field == 'state'">
            <span v-if="row.state == '0' || row.state == '1'">
              <el-tooltip effect="light"
                          :content="row.state == 0 ? '点击停用' : '点击启用'"
                          placement="right">
                <button @click.stop="() => {}"
                        style="background-color: transparent; border: transparent">
                  <el-switch v-model="row.state"
                             @change="batchStartOrStop(row)"
                             active-value="0"
                             inactive-value="1"
                             active-color="#13ce66"
                             inactive-color="#909399">
                  </el-switch>
                </button>
              </el-tooltip>
            </span>
            <span v-else-if="row.state == '2'"
                  style="color:#F56C6C;">异常</span>
            <span v-else></span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager align="left"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 v-show="tablePage.totalResult>0"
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
                 v-show="tablePage.totalResult>0"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </el-row>

    <intfconf-detail ref="intfocnfDetail"
                     :id="dialogId"
                     :visible.sync="dialogVisible"
                     @get-data="getDataFirstPage"></intfconf-detail>
  </div>
</template>

<script>
import { delIntConf, getIntfConfLst, updIntfConfStat } from "@/api/basicSetting";
import XEUtils from "xe-utils";
import { deepClone, paging } from "@/utils";
import intfconfDetail from "@/views/basic/components/intfconfDetail";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "intfconf",
  components: { intfconfDetail },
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
        return "请选择模板！";
      }
      return "删除选中的模板";
    },
    commtpFormart () {
      return (data) => {
        switch (data) {
          case 'HTTP':
            return 'Http协议'
          case 'Pers':
            return 'Socket连接'
          default:
            return ''
        }
      }
    }
  },
  data () {
    return {
      searchVal: "",
      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
      allTableData: [],
      tableData: [],
      selectData: [],
      tableColumnList: [
        { field: "intfcode", title: "接口编码", sortable: true },
        { field: "intfname", title: "接口名称", sortable: true },
        { field: "commtp", title: "接口类型", sortable: true },
        { field: "ssuccexpr", title: "发送成功表达式", sortable: true },
        { field: "sretryexpr", title: "发送失败重发表达式", sortable: true },
        { field: "state", title: "状态", sortable: true, align: 'center' },
        { field: "lasttime", title: "最后更新时间", sortable: true },
        { field: "remark", title: "备注", sortable: false },
      ],
      loading: false,

      dialogId: "",
      dialogVisible: false,
    }
  },
  mounted () {
    this.getData()
  },
  methods: {
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "intfcode",
          "intfname",
          "commtp",
          "ssuccexpr",
          "sretryexpr",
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
    },
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = [row];
    },
    // 新增
    increase () {
      this.dialogVisible = true;
      this.dialogId = "0";
    },
    // 修改
    upDate ({ row }) {
      this.dialogVisible = true;
      this.dialogId = row.intfcode;
    },
    // 启用|停用
    async batchStartOrStop (row) {
      let ids = "";
      let state = "";
      ids = row.intfcode;
      state = row.state;
      ids = ids.substr(0, ids.length)
      const res = await updIntfConfStat(paramsToFormData({ "intfcode": ids, "state": state }))
      if (res.rspcode === "00000") {
        if (state == 0) {
          this.$message.success("启用成功！");
        } else {
          this.$message.success("停用成功！");
        }
      } else {
        row.state = row.state == 0 ? "1" : "0";
      }
    },
    // 删除
    delInfo () {
      let data = this.selectData;
      if (data.length < 1) {
        this.$message.error("请选择一行！");
        return;
      }

      let intfcode = this.selectData[0].intfcode;

      this.$confirm("确认要删除这一条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(async () => {
        const res = await delIntConf(paramsToFormData({ "intfcode": intfcode }))
        if (res.rspcode === "00000") {
          this.$message.success("删除成功!");
          await this.getData();
        }
      }).catch(() => {
        this.$message.info("已取消删除");
      });
    },
    // 获取表格数据
    async getData () {
      this.loading = true;
      await getIntfConfLst()
        .then(async (res) => {
          if (res.rspcode === "00000") {
            this.allTableData = deepClone(res.data);
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.tablePage.totalResult = parseInt(res.totalnum);
            // this.searchEvent(); //筛选
            this.selectData = [];
            await this.$refs.xTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
  }
}
</script>

<style scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
>>> .el-dialog__wrapper {
  overflow: hidden;
}
</style>
