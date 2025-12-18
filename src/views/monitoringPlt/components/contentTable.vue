<template>
  <div class="app-container">
    <div style="margin-bottom: 10px; text-align: right">
      <!-- <div style="display: inline-block; width: 50%; text-align: left">
        <span style="float: left">{{ message }}</span>
      </div> -->
      <!-- <div style="display: inline-block; width: 50%">
        <span>搜索：</span>
        <div style="display: inline-block">
          <el-input v-model="input"></el-input>
        </div>
      </div> -->
      <vxe-toolbar ref="xTable">
        <template v-slot:buttons>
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
    </div>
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
               :export-config="{}"
               empty-text="暂无数据"
               :data="tabledata"
               :sort-config="{
          trigger: 'cell',
        }">
      <vxe-table-column v-for="(column, index) in tableColumnList"
                        :key="index"
                        v-bind="column">
        <template v-slot="{ row }"
                  v-if="column.field == 'custno'">
          <span v-if="row.custno == '*'">*-所有机构</span>
          <span v-else>{{ row.custno }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'chnlno'">
          <span v-if="row.chnlno == '*'">*-所有通道</span>
          <span v-else>{{ row.chnlno }}</span>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager align="left"
               size="mini"
               :current-page="currentPage"
               :page-size="pageSize"
               :total="totalResult"
               :layouts="['Sizes', 'Total']"
               @page-change="handlePageChange"
               style="float: left">
    </vxe-pager>
    <vxe-pager align="right"
               size="mini"
               :current-page="currentPage"
               :page-size="pageSize"
               :total="totalResult"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
               @page-change="handlePageChange">
    </vxe-pager>
    <!-- <div>
      <el-table :data="
          filteredArticles.slice(
            (currentPage - 1) * PageSize,
            currentPage * PageSize
          )
        "
                border
                stripe
                :header-cell-style="{ padding: '5px' }"
                :cell-style="{ padding: '5px' }"
                style="width: 100%">
        <el-table-column v-if="label === '客户提交' || label === '状态推送' || label === '机构计费'"
                         prop="custno"
                         label="机构号">
          <template slot-scope="scope">
            <div v-html="custnoFormatter(scope.row)">
              {{ scope.row.custno }}
            </div>
          </template>
        </el-table-column>
        <el-table-column v-if="label === '通道发送' || label === '状态返回'"
                         prop="chnlno"
                         label="通道号">
          <template slot-scope="scope">
            <div v-html="chnlnoFormatter(scope.row)">
              {{ scope.row.custno }}
            </div>
          </template>
        </el-table-column>
        <el-table-column v-if="label === '客户提交' || label === '通道发送'"
                         prop="feecnt"
                         label="短信数">
        </el-table-column>
        <el-table-column v-if="label === '状态推送'"
                         prop="smscnt"
                         label="短信数">
        </el-table-column>
        <el-table-column v-if="
            label === '客户提交' || label === '状态返回' || label === '通道发送' || label === '机构计费'
          "
                         prop="smscnt"
                         label="计费数">
        </el-table-column>
        <el-table-column v-if="label === '状态返回'"
                         prop="succcnt"
                         label="DELIVRD数">
        </el-table-column>
      </el-table>
    </div>
    <div class="paging">
      <el-pagination @size-change="handleSizeChange"
                     @current-change="handleCurrentChange"
                     :current-page.sync="currentPage"
                     :page-size="PageSize"
                     layout="total, sizes, prev, pager, next, jumper"
                     :total="listLength">
      </el-pagination>
    </div> -->
  </div>
</template>

<script>
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";
export default {
  name: "contentTable",
  props: ["label", "list", "message", "listLength"],
  data () {
    return {
      currentPage1: "",
      // 默认显示第几页
      currentPage: 1,
      // 默认每页显示的条数（可修改）
      pageSize: 10,
      input: "",
      totalResult: 0,
      tableColumnList: [
        {
          field: 'custno',
          title: '客户号',
          'min-width': '80px'
        }, {
          field: 'feecnt',
          title: '短信数',
          'min-width': '80px'
        },
        {
          field: 'smscnt',
          title: '计费数',
          'min-width': '80px'
        },
      ],
      searchVal: "",
      tabledata: []
    };
  },
  watch: {
    list: {
      immediate: true, // 立即执行处理函数
      handler (newVal, oldVal) {
        this.tabledata = newVal;
        this.totalResult = this.listLength
      }
    },
    label: {
      immediate: true, // 立即执行处理函数
      handler (newVal, oldVal) {
        switch (newVal) {
          case "客户提交":
            this.tableColumnList = [
              {
                field: 'custno',
                title: '客户号',
                'min-width': '80px'
              }, {
                field: 'feecnt',
                title: '短信数',
                'min-width': '80px'
              },
              {
                field: 'smscnt',
                title: '计费数',
                'min-width': '80px'
              },
            ]
            break;
          case "通道发送":
            this.tableColumnList = [
              {
                field: 'chnlno',
                title: '通道号',
                'min-width': '80px'
              }, {
                field: 'feecnt',
                title: '短信数',
                'min-width': '80px'
              },
              {
                field: 'smscnt',
                title: '计费数',
                'min-width': '80px'
              },
            ]
            break;
          case "状态返回":
            this.tableColumnList = [
              {
                field: 'chnlno',
                title: '通道号',
                'min-width': '80px'
              }, {
                field: 'smscnt',
                title: '计费数',
                'min-width': '80px'
              },
              {
                field: 'succcnt',
                title: 'DELIVRD数',
                'min-width': '80px'
              },
            ]
            break;
          case "状态推送":
            this.tableColumnList = [
              {
                field: 'custno',
                title: '机构号',
                'min-width': '80px'
              }, {
                field: 'feecnt',
                title: '短信数',
                'min-width': '80px'
              }
            ]
            break;
          case "机构计费":
            this.tableColumnList = [
              {
                field: 'custno',
                title: '机构号',
                'min-width': '80px'
              },
              {
                field: 'feecnt',
                title: '计费数',
                'min-width': '80px'
              },
            ]
            break;
        }
      }
    },
  },
  methods: {
    custnoFormatter (item) {
      return item.custno + "-" + item.custname;
    },
    chnlnoFormatter (item) {
      return item.chnlno + "-" + item.chnlname;
    },
    handleSizeChange (val) {
      // 改变每页显示的条数
      this.pageSize = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.currentPage = 1;
    },
    handleCurrentChange (val) {
      // 改变默认的页数
      this.currentPage = val;
    },
    async handlePageChange ({ currentPage, pageSize }) {
      this.tabledata = this.list
      this.currentPage = currentPage;
      this.pageSize = pageSize;
      this.tabledata = paging(this.currentPage, this.pageSize, this.tabledata).data; // 前端分页
    },
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      this.tabledata = this.list
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "custno",
          "feecnt",
          "smscnt",
          "chnlno",
          "feecnt"
        ];
        let filterTableData = this.tabledata.filter((item) =>
          searchProps.some(
            (key) =>
              XEUtils.toValueString(item[key])
                .toLowerCase()
                .indexOf(filterName) > -1
          )
        );
        this.currentPage = currentPage;
        this.totalResult = filterTableData.length;
        this.tabledata = paging(
          this.currentPage,
          this.pageSize,
          filterTableData
        ).data;
      } else {
        this.currentPage = currentPage;
        this.totalResult = this.tabledata.length;
        this.tabledata = paging(
          this.currentPage,
          this.pageSize,
          this.tabledata
        ).data; // 前端分页
      }
    },
    clearSerch () {
      this.searchVal = ''
    }
  },
};
</script>

<style scoped>
.app-container {
  padding-top: 0;
  padding-left: 0;
}
.paging {
  margin-top: 10px;
}
</style>
