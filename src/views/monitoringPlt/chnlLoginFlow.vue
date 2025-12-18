<template>
  <div class="app-container">
    <div>
      <boxTop title="通道登陆登出流水"
              smallTitle="列表"></boxTop>
    </div>
    <div>
      <div id="box-top1119">
        <div style="float: left; font-size: 18px; color: white; margin-left: 10px">
          <i class="el-icon-warning-outline"></i>
          <span style="margin-left: 10px">登陆登出流水</span>
        </div>
        <div style="display: inline-block; margin-right: 10px">
          <!-- <el-dropdown>
            <el-button type="primary"
                       size="mini">
              更多菜单<i class="el-icon-arrow-down el-icon--right"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.chnlno">通道</el-checkbox>
                </label>
              </el-dropdown-item>
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.nodeid">服务ID</el-checkbox>
                </label>
              </el-dropdown-item>
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.logtime">登录时间</el-checkbox>
                </label>
              </el-dropdown-item>
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.rmtaddr">远端IP</el-checkbox>
                </label>
              </el-dropdown-item>
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.lcladdr">本地IP</el-checkbox>
                </label>
              </el-dropdown-item>
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.foper">类型</el-checkbox>
                </label>
              </el-dropdown-item>
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.status">状态</el-checkbox>
                </label>
              </el-dropdown-item>
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.logret">返回码</el-checkbox>
                </label>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown> -->
        </div>
      </div>
      <vxe-toolbar :custom="{ immediate: true }"
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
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
      <!-- <div id="box-clearance">
        <span>{{ message }}</span>
        <div style="display: inline-block; float: right">
          <span>搜索：</span>
          <div style="display: inline-block">
            <el-input v-model="input"></el-input>
          </div>
        </div>
      </div> -->
      <div>
        <!-- :data="
            filteredArticles.slice(
              (currentPage - 1) * PageSize,
              currentPage * PageSize
            )
          " -->
        <!-- <el-table :data="tableData"
                  stripe
                  :header-cell-style="{ padding: '5px' }"
                  :cell-style="{ padding: '5px' }"
                  border
                  :default-sort="{
            prop: [
              'chnlno',
              'nodeid',
              'logtime',
              'rmtaddr',
              'rmtaddr',
              'lcladdr',
              'foper',
              'status',
              'logret',
            ],
            order: 'descending',
          }"
                  style="width: 100%">
          <el-table-column prop="chnlno"
                           v-if="hideData.chnlno"
                           label="通道"
                           :formatter="serverchange">
          </el-table-column>
          <el-table-column prop="nodeid"
                           v-if="hideData.nodeid"
                           label="服务ID">
          </el-table-column>
          <el-table-column prop="logtime"
                           v-if="hideData.logtime"
                           label="登录时间"
                           width="200px">
          </el-table-column>
          <el-table-column prop="rmtaddr"
                           v-if="hideData.rmtaddr"
                           label="远端IP">
          </el-table-column>
          <el-table-column prop="lcladdr"
                           v-if="hideData.lcladdr"
                           label="本地IP">
          </el-table-column>
          <el-table-column prop="foper"
                           v-if="hideData.foper"
                           label="类型">
            <template slot-scope="scope">
              <span v-if="scope.row.foper == 1">登录</span>
              <span v-if="scope.row.foper == 2">退出</span>
            </template>
          </el-table-column>
          <el-table-column prop="status"
                           v-if="hideData.status"
                           label="状态">
            <template slot-scope="scope">
              <span v-if="scope.row.status == 0">等待</span>
              <span v-if="scope.row.status == 1">成功</span>
              <span v-if="scope.row.status == 2">失败</span>
            </template>
          </el-table-column>
          <el-table-column prop="logret"
                           v-if="hideData.logret"
                           label="返回码">
          </el-table-column>
        </el-table>
        <div class="paging">
          <el-pagination @size-change="handleSizeChange"
                         @current-change="handleCurrentChange"
                         :current-page.sync="currentPage"
                         :page-size="PageSize"
                         layout="total, sizes, prev, pager, next, jumper"
                         :total="totalLength">
          </el-pagination>
        </div> -->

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
                   :data="tableData"
                   :sort-config="{
          trigger: 'cell',
        }">
          <vxe-table-column v-for="(column, index) in tableColumnList"
                            :key="index"
                            v-bind="column">
            <template v-slot="{ row }"
                      v-if="column.field == 'foper'">
              <span v-if="row.foper == 1">登录</span>
              <span v-if="row.foper == 2">退出</span>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'status'">
              <span v-if="row.status == 0">等待</span>
              <span v-if="row.status == 1">成功</span>
              <span v-if="row.status == 2">失败</span>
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
      </div>
    </div>
  </div>
</template>

<script>
import boxTop from "@/views/monitoringPlt/components/boxTop";
import { getLogLst } from "@/api/monitoringPlatform";
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";
import {
  getChnlNoLst,
} from "@/api/commonApi";

export default {
  name: "chnlLoginFlow",
  components: {
    boxTop,
  },
  data () {
    return {
      tableData: [],
      allTableData: [],
      hideData: {
        chnlno: true,
        nodeid: true,
        logtime: true,
        rmtaddr: true,
        lcladdr: true,
        foper: true,
        status: true,
        logret: true,
      },
      timestamp: "",
      message: "",
      input: "",
      currentPage1: "",
      // 默认显示第几页
      currentPage: 1,
      // 默认每页显示的条数（可修改）
      pageSize: 10,
      totalLength: 0,
      totalResult: 0,
      timer: null,
      channelListOptions: [],
      tableColumnList: [
        {
          field: 'chnlno',
          title: '通道',
          'min-width': '80px'
        }, {
          field: 'nodeid',
          title: '服务ID',
          'min-width': '80px'
        }, {
          field: 'logtime',
          title: '登录时间',
          'min-width': '300px'
        }, {
          field: 'rmtaddr',
          title: '远端IP',
          'min-width': '80px'
        }, {
          field: 'lcladdr',
          title: '本地IP',
          'min-width': '120px'
        }, {
          field: 'foper',
          title: '类型',
          'min-width': '80px'
        }, {
          field: 'status',
          title: '状态',
          'min-width': '120px'
        }, {
          field: 'logret',
          title: '返回码',
          type: "html",
          align: "center",
          'min-width': '80px'
        }
      ],
      searchVal: "",
    };
  },
  mounted () {
    this.timestamp = new Date().getTime();
    this.getLogLst();
    this.timeRefresh();
    this.GetChnlNoLst();
  },
  computed: {
    // 计算数学，匹配搜索
    // filteredArticles: function () {
    //   let articles_array = this.tableData;
    //   let searchString = this.input;
    //   if (searchString) {
    //     return articles_array.filter((data) => {
    //       return Object.keys(data).some((key) => {
    //         return String(data[key]).toLowerCase().indexOf(searchString) > -1;
    //       });
    //     });
    //   }
    //   // 返回过来后的数组
    //   return articles_array;
    // },
  },
  methods: {
    // 获取登陆登出流水
    getLogLst () {
      getLogLst({ timestamp: this.timestamp }).then((res) => {
        if (res.rspcode == "00000") {
          // this.tableData = res.data;
          this.allTableData = deepClone(res.data);
          this.tableData = paging(
            this.currentPage,
            this.pageSize,
            this.allTableData
          ).data; // 前端分页
          this.totalResult = res.data.length;
        } else {
          this.message = "无记录可供显示";
        }
      });
    },
    getDataFirstPage () {
      this.searchVal = ""
      this.currentPage = 1;
      this.getLogLst();
    },
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "chnlno",
          "nodeid",
          "logtime",
          "rmtaddr",
          "lcladdr",
          "foper",
          "status",
          "logret",
        ];
        let filterTableData = this.allTableData.filter((item) =>
          searchProps.some(
            (key) =>
              XEUtils.toValueString(item[key])
                .toLowerCase()
                .indexOf(filterName) > -1
          )
        );
        this.currentPage = currentPage;
        this.totalResult = filterTableData.length;
        this.tableData = paging(
          this.currentPage,
          this.pageSize,
          filterTableData
        ).data;
      } else {
        this.currentPage = currentPage;
        this.totalResult = this.allTableData.length;
        this.tableData = paging(
          this.currentPage,
          this.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
    },
    //获取通道列表
    async GetChnlNoLst () {
      const res = await getChnlNoLst();
      for (let i = 0; i < res.data.length; i++) {
        this.channelListOptions.push({
          value: res.data[i].chnlno,
          label: res.data[i].chnlno + "-" + res.data[i].chnlname,
          servno: res.data[i].servno
        });
      }
    },
    serverchange (row, column, cellValue) {
      for (var i = 0; i < this.channelListOptions.length; i++) {
        if (row.chnlno == this.channelListOptions[i].value) {
          return this.channelListOptions[i].value + '-' + this.channelListOptions[i].servno;
        }
      }
      return row.chnlno
    },
    handleSizeChange (val) {
      // 改变每页显示的条数
      this.PageSize = val;
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.currentPage = 1;
    },
    handleCurrentChange (val) {
      // 改变默认的页数
      this.currentPage = val;
    },
    timeRefresh () {
      let that = this;
      that.cleTimeRefresh();
      that.timer = setInterval(() => {
        this.getLogLst();
      }, 15000);
    },
    cleTimeRefresh () {
      clearInterval(this.timer);
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.currentPage = currentPage;
      this.pageSize = pageSize;
      this.tableData = paging(this.currentPage, this.pageSize, this.allTableData).data; // 前端分页
    },
  },
  beforeDestroy () {
    clearInterval(this.timer)
  }
};
</script>

<style scoped>
#box-top1119 {
  text-align: right;
  background-color: #67809f;
  line-height: 45px;
  margin-top: 10px;
}
#box-clearance {
  height: 50px;
}
#box-clearance span {
  font-size: 16px;
  line-height: 50px;
}
.paging {
  margin-top: 10px;
}
</style>
