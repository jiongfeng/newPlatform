<template>
  <div class="app-container">
    <div>
      <vxe-toolbar :custom="{ immediate: true }"
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary"
                     icon="fa fa-plus"
                     @click="increase"
                     size="mini">
            新增
          </el-button>
          <el-button type="primary"
                     icon="fa fa-edit"
                     @click="detail"
                     size="mini">
            详情
          </el-button>
          <el-button type="danger"
                     icon="fa fa-trash-o"
                     @click="handleDelete"
                     :disabled="delDisable"
                     size="mini">删除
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
                 ref="productmanageTable"
                 row-id="prdtid"
                 :export-config="{}"
                 empty-text="暂无数据"
                 :data="tableData"
                 @cell-dblclick="update"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent"
                 :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <!-- 表格中需要塞入dom的列 -->
          <template v-slot="{ row }"
                    v-if="column.field == 'state'">
            <span v-if="row.state === '0'"
                  style="color: #1ab394">启用</span>
            <span v-if="row.state === '1'"
                  style="color: #ed5666">停用</span>
          </template>

          <template v-slot="{ row }"
                    v-else-if="column.field == 'instant'">
            <span v-if="row.instant === '0'"
                  style="color: #ed5666">非即时短信</span>
            <span v-else-if="row.instant === '1'"
                  style="color: #1ab394">即时短信</span>
            <span v-else-if="row.instant === '2'">验证码短信</span>
            <span v-else-if="row.instant === '3'"
                  style="color: #1c84c6">群发短信</span>
          </template>
        </vxe-table-column>
      </vxe-table>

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
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </div>

    <productmanage-Dialog ref="productmanageDialog"
                          :visible.sync="dialogFormVisible"
                          :acctno="dialogId"
                          @get-data="getDataFirstPage" />
  </div>
</template>

<script>
import { getproductinfo, delforminfo } from "@/api/product";
import productmanageDialog from "@/views/Productbilling/productmanage/components/productmanageDialog";
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "productmanage",
  components: {
    productmanageDialog,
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
  },
  data () {
    return {
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
      },
      totalResult: 0, // 表格总条数
      allTableData: [], // 所有表格内容
      selectData: [], // 被选择的数组
      tableData: [], // 显示表格内容 列表顺序与实际显示顺序不同
      tableColumnList: [
        { type: "checkbox", width: 35 },
        { field: "prdtid", title: "产品编号", sortable: true },
        { field: "prdtname", title: "产品名称", sortable: true },
        { field: "maxmsglen", title: "短信内容最大长度", sortable: true },
        { field: "instant", title: "短信类型", sortable: true },
        // { field: "sndpri", title: "发送优先级", sortable: true },
        { field: "enabledate", title: "生效日期", sortable: true },
        { field: "disabledate", title: "失效日期", sortable: true },
        { field: "state", title: "状态", sortable: true },
        { field: "lasttime", title: "最后更新时间", sortable: true },
      ],
      rowId: "uid",
      loading: false, // 表格是否加载中

      searchVal: "",

      dialogId: "",
      dialogFormVisible: false,
    };
  },

  async mounted () {
    await this.getData();
  },

  methods: {
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "prdtid",
          "prdtname",
          "maxmsglen",
          "instant",
          "enabledate",
          "disabledate",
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
        this.totalResult = filterTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          filterTableData
        ).data;
      } else {
        this.tablePage.currentPage = currentPage;
        this.totalResult = this.allTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
      this.selectData = []
    },
    // 表格单选事件
    selectChangeEvent () {
      this.selectData = this.$refs.productmanageTable.getCheckboxRecords();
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

      this.selectData = [];
      this.$refs.productmanageTable.clearCurrentRow();
      // await this.getData();
    },
    // 回到第一页搜索
    async getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },

    // 新增
    increase () {
      this.dialogFormVisible = true;
      this.dialogId = "0";
    },
    // 修改
    update ({ row }) {
      this.dialogId = row.prdtid;
      this.dialogFormVisible = true;
    },

    // 批量删除
    handleDelete (index, row) {
      if (this.selectData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let ids = "";
      for (let i = 0; i < this.selectData.length; i++) {
        ids += this.selectData[i].prdtid + ",";
      }
      // 去除首尾的逗号
      ids = ids.replace(/^,*|,*$/g, "");
      this.$confirm(
        "确定要删除这" + this.selectData.length + "条记录吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          const res = await delforminfo(
            paramsToFormData({ prdtids: ids, state: "2" })
          );
          if (res.rspcode === "00000") {
            this.$message({
              showClose: true,
              message: "删除成功！",
              type: "success",
            });
            this.getData();
          } else {
            this.$message({
              showClose: true,
              message: "删除失败，请重试",
              type: "error",
            });
          }
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消删除",
          });
        });
    },
    // 获取表格数据
    async getData () {
      this.loading = true;
      await getproductinfo({
        pageno: this.tablePage.currentPage,
        pagesize: 9999,
      })
        .then(async (res) => {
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

            this.searchEvent(); //筛选

            this.selectData = [];
            this.$refs.productmanageTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },

    // 排序
    tableSort ({ order, property }) {
      let tmpAllData = []
      if (property == 'maxmsglen') {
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

    //详情 add by zhy 20230711
    detail () {
      if (this.selectData.length == 1) {
        this.dialogId = this.selectData[0].prdtid;
        this.dialogFormVisible = true;
      } else {
        this.$message.error("请选中一项表格内容");
      }
    }
  },
};
</script>
<style scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
</style>
