<template>
  <div class="app-container"
       style="padding-top: 0px">
    <div>
      <!--操作按钮-->
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <!-- <span>总数：<span style="color: #409eff">{{ totalnum }}</span></span> -->

          <el-input v-model="searchVal"
                    size="mini"
                    @change="searchEvent"
                    placeholder="仅支持手机号码搜索"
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

      <div class="tableHeight">
        <!-- 表格本体 -->
        <vxe-table size="mini"
                   border
                   row-key
                   show-overflow
                   stripe
                   round
                   auto-resize
                   ref="xTable"
                   row-id="phone"
                   :column-config="{ resizable: true }"
                   :export-config="{}"
                   :tooltip-config="{ theme: 'light' }"
                   :checkbox-config="{ highlight: true }"
                   @current-change="selectChangeEvent"
                   :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
                   empty-text="暂无数据"
                   :data="tableData"
                   v-loading="loading">
          <vxe-table-column v-for="(column, index) in tableColumnList"
                            :key="index"
                            v-bind="column">
            <template v-slot="{ row }"
                      v-if="column.field == 'state'">
              <span v-if="row.state == '0'"
                    style="color: #67c23a">启用</span>
              <span v-else-if="row.state == '1'"
                    style="color: #f56c6c">停用</span>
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
                   @page-change="handlePageChange"></vxe-pager>
      </div>
    </div>
  </div>
</template>

<script>
import { phonelistGetlist } from "@/api/PhoneList/phlstinfo";
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";

export default {
  name: "tableListAll",
  components: {},
  computed: {},
  data () {
    var that = this;
    return {
      // 表格相关
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      allTableData: [],
      tableData: [],
      selectData: [],
      tableColumnList: [
        // { type: "checkbox", width: 50 },
        { field: "phone", title: "手机号码", 'min-width': 120 },
        { field: "codelistname", title: "名单列表", "min-width": 140 },
        { field: "state", title: "状态", 'min-width': 70 },
        { field: "remark", title: "备注", 'min-width': 120 },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          'min-width': 140,
        },
      ],
      formModel: {
        phone: "",
        state: "0",
        remark: "",
        type: "",
      },
      showModel: {},

      loading: false,
      searchVal: "",

      type: "",

      totalnum: "",

      addphoneId: "",
      addphoneFormVisible: false,
    };
  },
  watch: {
  },
  props: {
  },
  mounted () {
  },
  methods: {
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      this.getData(filterName)
      // if (filterName) {
      //   const searchProps = ["phone", "remark"];
      //   let filterTableData = this.allTableData.filter((item) =>
      //     searchProps.some(
      //       (key) =>
      //         XEUtils.toValueString(item[key])
      //           .toLowerCase()
      //           .indexOf(filterName) > -1
      //     )
      //   );
      //   this.tablePage.currentPage = currentPage;
      //   this.totalResult = filterTableData.length;
      //   this.tableData = paging(
      //     this.tablePage.currentPage,
      //     this.tablePage.pageSize,
      //     filterTableData
      //   ).data;
      // } else {
      //   this.tablePage.currentPage = currentPage;
      //   this.totalResult = this.allTableData.length;
      //   this.tableData = paging(
      //     this.tablePage.currentPage,
      //     this.tablePage.pageSize,
      //     this.allTableData
      //   ).data; // 前端分页
      // }
    },
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    // checkboxChangeEvent() {
    //   this.selectData = this.$refs.xTable.getCheckboxRecords();
    // },
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = [row];
    },

    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
      // this.tableData = paging(
      //   this.tablePage.currentPage,
      //   this.tablePage.pageSize,
      //   this.allTableData
      // ).data; //前端分页
      // this.searchEvent(this.searchVal, currentPage); // 筛选

      this.selectTableData = [];
    },
    // 回到第一页
    getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 表格获取数据
    async getData (data) {
      var that = this;
      this.loading = true;
      let params = {}
      params.pageno = this.tablePage.currentPage
      params.pagesize = this.tablePage.pageSize
      params.lstcode = this.id
      if (data) params.phone = data
      await phonelistGetlist(params)
        .then(async (res) => {
          if (res.rspcode == "00000") {
            this.tableData = res.data
            // this.tableData = res.data.filter(item => item.codelistname !== null && item.codelistname !== '');
            // this.totalResult = this.tableData.length
            this.allTableData = deepClone(res.data);
            this.totalResult = parseInt(res.totalnum);
            // this.totalnum = res.totalnum;
            this.selectData = [];
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 排序
    tableSort ({ order, property }) {
      const tmpAllData = deepClone(
        this.allTableData.slice().sort((a, b) => {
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
  },
};
</script>

<style scoped>
.iconStyle {
  margin-right: 10px;
}

/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
</style>
