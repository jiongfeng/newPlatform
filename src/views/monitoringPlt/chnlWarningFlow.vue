<template>
  <div class="app-container">
    <div>
      <boxTop title="通道预警流水"
              smallTitle="列表"></boxTop>
    </div>
    <div>
      <div id="box-top1119">
        <div style="float: left;font-size: 18px;color: white; margin-left: 10px">
          <i class="el-icon-warning-outline"></i>
          <span style="margin-left: 10px">预警流水</span>
        </div>
        <div style="display: inline-block;margin-right: 10px">
          <!-- <el-dropdown>
            <el-button type="primary"
                       size="mini">
              更多菜单<i class="el-icon-arrow-down el-icon--right"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.keycd">通道</el-checkbox>
                </label>
              </el-dropdown-item>
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.instime">记录时间</el-checkbox>
                </label>
              </el-dropdown-item>
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.wlvl">等级</el-checkbox>
                </label>
              </el-dropdown-item>
              <el-dropdown-item>
                <label>
                  <el-checkbox v-model="hideData.descr">内容</el-checkbox>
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
        <span>{{message}}</span>
        <div style="display: inline-block;float: right">
          <span>搜索：</span>
          <div style="display: inline-block"><el-input v-model="input"></el-input></div>
        </div>
      </div> -->
      <div>
        <!-- :data="filteredArticles.slice((currentPage-1)*PageSize,currentPage*PageSize)" -->
        <!-- <el-table :data="
            filteredArticles.slice(
              (currentPage - 1) * PageSize,
              currentPage * PageSize
            )"
                  stripe
                  :header-cell-style="{padding: '5px'}"
                  :cell-style="{padding: '5px'}"
                  border
                  :default-sort="{prop: ['keycd', 'instime', 'wlvl', 'descr'], order: 'descending'}"
                  style="width: 100%">
          <el-table-column prop="keycd"
                           v-if="hideData.keycd"
                           label="通道"
                           sortable
                           :formatter="serverchange">
          </el-table-column>
          <el-table-column prop="instime"
                           v-if="hideData.instime"
                           label="记录时间"
                           sortable>
          </el-table-column>
          <el-table-column prop="wlvl"
                           v-if="hideData.wlvl"
                           label="等级"
                           sortable>
          </el-table-column>
          <el-table-column prop="descr"
                           v-if="hideData.descr"
                           label="内容"
                           sortable>
          </el-table-column>
          <el-table-column fixed="right"
                           label="操作"
                           width="180px">
            <template slot-scope="scope">
              <el-button v-if="scope.row.fdeal === '0'"
                         type="success"
                         size="small"
                         @click="ignore(scope.row.id)">忽略</el-button>
              <span v-if="scope.row.fdeal === '1'">已读</span>
            </template>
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
                      v-if="column.field == 'edit'">
              <el-button v-if="row.fdeal === '0'"
                         type="success"
                         size="small"
                         @click="ignore(row.id)">忽略</el-button>
              <span v-if="row.fdeal === '1'">已读</span>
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
import { getdoread, getWarnJnl } from "@/api/monitoringPlatform";
import {
  getChnlNoLst,
} from "@/api/commonApi";
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";
export default {
  name: "chnlWarningFlow",
  components: {
    boxTop
  },
  data () {
    return {
      tableData: [],
      allTableData: [],
      hideData: {
        keycd: true,
        instime: true,
        wlvl: true,
        descr: true,
      },
      timestamp: '',
      message: '',
      input: '',
      currentPage1: '',
      // 默认显示第几页
      currentPage: 1,
      // 默认每页显示的条数（可修改）
      pageSize: 10,
      totalResult: 0,
      timer: null,
      channelListOptions: [],
      tableColumnList: [
        {
          field: 'keycd',
          title: '通道',
          'min-width': '80px'
        }, {
          field: 'instime',
          title: '记录时间',
          'min-width': '80px'
        }, {
          field: 'wlvl',
          title: '等级',
          'min-width': '100px'
        }, {
          field: 'descr',
          title: '内容',
          'min-width': '80px'
        },
        {
          field: 'edit',
          title: '操作',
          align: "center",
          width: 100
        },
      ],
      searchVal: "",
    }
  },
  mounted () {
    this.timestamp = new Date().getTime()
    this.getWarmJnlList()
    this.timeRefresh()
    this.GetChnlNoLst()
  },
  computed: {
    // 计算数学，匹配搜索
    filteredArticles: function () {
      let articles_array = this.tableData
      let searchString = this.input

      if (searchString) {
        return articles_array.filter(data => {
          return Object.keys(data).some(key => {
            return String(data[key]).toLowerCase().indexOf(searchString) > -1
          })
        })
      }

      // 返回过来后的数组
      return articles_array
    }
  },
  methods: {
    getWarmJnlList () {
      let wlvl = this.getQueryString('wlvl')
      if (wlvl != null && wlvl != '') {
        getWarnJnl({
          wtp: 'chnl',
          wlvl: wlvl,
          lastdcnt: 1,
          timestamp: this.timestamp
        }).then((res) => {
          if (res.rspcode == '000000') {
            // this.tableData = res.data
            // this.totalResult = this.tableData.length
            this.allTableData = deepClone(res.data);
            this.tableData = paging(
              this.currentPage,
              this.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.totalResult = res.data.length;
          } else {
            this.message = '无记录可供显示'
          }
        })
      } else {
        getWarnJnl({
          wtp: 'chnl',
          lastdcnt: 1,
          timestamp: this.timestamp
        }).then((res) => {
          if (res.rspcode == '00000') {
            this.allTableData = deepClone(res.data);
            this.tableData = paging(
              this.currentPage,
              this.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.totalResult = res.data.length;
            // this.tableData = res.data
            // this.totalResult = this.tableData.length
          } else {
            this.message = '无记录可供显示'
          }
        })
      }
    },
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "keycd",
          "instime",
          "wlvl",
          "descr",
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
    getQueryString (name) {
      let reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)")
      let r = window.location.search.substr(1).match(reg)
      if (r != null) return unescape(r[2]); return null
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
        if (row.keycd == this.channelListOptions[i].value) {
          return this.channelListOptions[i].value + '-' + this.channelListOptions[i].servno;
        }
      }
      return row.keycd
    },
    handleSizeChange (val) {
      // 改变每页显示的条数
      this.PageSize = val
      // 注意：在改变每页显示的条数时，要将页码显示到第一页
      this.currentPage = 1
    },
    handleCurrentChange (val) {
      // 改变默认的页数
      this.currentPage = val
    },
    ignore (item) {
      const formData = new FormData()
      formData.append('timestamp', this.timestamp)
      formData.append('id', item)
      formData.append('fchk', 1)
      getdoread(formData).then((res) => {
        if (res.rspcode == '00000') {
          this.$message({
            message: '已读',
            type: 'success'
          });
        }
        this.getWarmJnlList()
      })
    },
    getDataFirstPage () {
      this.searchVal = ""
      this.currentPage = 1;
      this.getWarmJnlList();
    },
    timeRefresh () {
      let that = this;
      that.cleTimeRefresh()
      that.timer = setInterval(() => {
        this.getWarmJnlList()
      }, 15000)
    },
    cleTimeRefresh () {
      clearInterval(this.timer)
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
}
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
