<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="发送账号："
                        prop="custno">
            <el-select v-model="formModel.custno"
                       filterable
                       clearable
                       placeholder="请选择"
                       size="mini"
                       style="width: 100%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="制定时间："
                        prop="daterange">
            <el-date-picker v-model="daterange"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            placeholder="选择日期范围"
                            size="mini"
                            style="width: 100%"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="手机号码："
                        prop="phone">
            <el-input v-model="formModel.phone"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="任务号："
                        prop="taskno">
            <el-input v-model="formModel.taskno"
                      placeholder="查询任务号不少于6位"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <vxe-toolbar :custom="{ immediate: true }"
                 export
                 ref="xToolbar"
                 :refresh="{ query: getData }">
      <template v-slot:buttons>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-search"
                   @click="getData">
          搜索
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-edit"
                   @click="showrcysms">
          详细
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-plus"
                   @click="addrcysms">
          新增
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
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-trash-o"
                   @click="delRcySms">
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
                 :data="sndRcyTableData"
                 v-loading="sndRcyloading"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent">
        <vxe-table-column v-for="(column, index) in sndRcytableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == '#'">
            <!--            <el-button-->
            <!--              size="mini"-->
            <!--              type="success"-->
            <!--              title="定时明细查询"-->
            <!--              icon="green fa fa-server"-->
            <!--              @click="showRcySmsDtl(row)"-->
            <!--            ></el-button>-->
            <i class="fa fa-server"
               @click="showRcySmsDtl(row)"
               title="定时明细查询"
               style="cursor: pointer; color: #67c23a"></i>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'phoneorfile'">
            <span>{{ phoneorfileFormatter(row) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'state'">
            <span v-if="row.state == '0'"
                  style="color: #67c23a">启用</span>
            <span v-else-if="row.state == '1'"
                  style="color: #f56c6c">停用</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'cnt'">
            <span>{{ cntFormatter(row) }}</span>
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
    <rcysmsdtl-dialog ref="rcysmsdtlDialog"
                      :taskno="rcysmsdtl.taskno"
                      :visible.sync="rcysmsdtl.dialog1Visible"></rcysmsdtl-dialog>
    <qrycyclsms-dialog ref="qrycyclsmsDialog"
                       :taskno="qrycyclsms.taskno"
                       :visible.sync="qrycyclsms.dialog1Visible"></qrycyclsms-dialog>
  </div>
</template>

<script>
import {
  getCustList,
  getSndRcyList,
  batchStartOrStop,
  delRcySms,
} from "@/api/smssending.js";
import { deepClone, paging } from "@/utils/index.js";
import rcysmsdtlDialog from "./components/rcysmsdtlDialog";
import QrycyclsmsDialog from "./components/qrycyclsmsDialog.vue";

export default {
  name: "sndrcysms",
  components: {
    rcysmsdtlDialog,
    QrycyclsmsDialog,
  },
  data () {
    var that = this;
    return {
      formModel: {
        custno: "",
        phone: "",
        taskno: "",
      },
      customerListOptions: [],
      daterange: [],
      allTableData: [],
      selectTableData: [],
      sndRcyTableData: [],
      sndRcyloading: false,
      sndRcytableColumnList: [
        { type: "checkbox", width: 40 },
        { field: "#", title: "操作", width: 70 },
        {
          field: "custno",
          title: "短信账号",
          width: 150,
          formatter (value, row, index) {
            for (let i = 0; i < that.customerListOptions.length; i++) {
              if (that.customerListOptions[i].value === value.cellValue) {
                return that.customerListOptions[i].label;
              }
            }
            return value.cellValue;
          },
        },
        { field: "content", title: "短信内容" },
        { field: "phoneorfile", title: "号码或文件", width: 140 },
        { field: "taskno", title: "任务号", width: 120 },
        { field: "state", title: "状态", width: 50 },
        { field: "cnt", title: "次数", width: 50 },
        { field: "phcnt", title: "号码数", width: 60 },
        {
          field: "frcyl",
          title: "周期",
          sortable: false,
          width: 50,
          formatter (value, row, index) {
            if (value.cellValue == "Y") {
              return "年";
            }
            if (value.cellValue == "M") {
              return "月";
            }
            if (value.cellValue == "N") {
              return "月末";
            }
            if (value.cellValue == "W") {
              return "周";
            }
            if (value.cellValue == "D") {
              return "天";
            } else {
              return "";
            }
          },
        },
        {
          field: "rcylbg",
          title: "开始时间",
          sortable: true,
          visible: false,
          width: 100,
          formatter (value, row, index) {
            if (value.cellValue) {
              return value.cellValue;
            }
          },
        },
        {
          field: "rcyled",
          title: "结束时间",
          sortable: true,
          visible: false,
          width: 100,
          formatter (value, row, index) {
            if (value.cellValue) {
              return value.cellValue;
            }
          },
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: false,
          width: 140,
        },
      ],
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      rules: {},
      rcysmsdtl: {
        taskno: "",
        dialog1Visible: false,
      },
      qrycyclsms: {
        taskno: "",
        dialog1Visible: false,
      },
    };
  },
  async mounted () {
    await this.getCustList();
    await this.getData();
  },
  methods: {
    /* 获取表格数据 */
    async getData () {
      this.sndRcyloading = true;
      let params = {};
      params.custno = this.formModel.custno;
      params.phone = this.formModel.phone;
      params.taskno = this.formModel.taskno;
      const res = await getSndRcyList(params);
      if (res.rspcode == "00000") {
        this.allTableData = deepClone(res.data);
        this.sndRcyTableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data;
        this.totalResult = parseInt(res.totalnum);
      }
      this.sndRcyloading = false;
    },
    /* 表格选择事件 */
    selectChangeEvent () {
      this.selectTableData = this.$refs.xTable.getCheckboxRecords();
    },
    /* 获取短信账号列表 */
    async getCustList () {
      let list = [];
      const res = await getCustList();
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({
          value: data[i].custno,
          label: data[i].custno + "-" + data[i].custname,
        });
      }
      this.customerListOptions = list;
      return list;
    },
    /* 切换页数事件 */
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    /* 双击弹窗 */
    cellDBLClickEvent ({ row }) {
      this.rcysmsdtl.taskno = row.taskno;
      this.rcysmsdtl.dialog1Visible = true;
    },
    /* 号码或文件 */
    phoneorfileFormatter (data) {
      if (data.phfile === "") {
        return this.showPhone(data.phone);
      } else {
        return "请进入详情后查看文件";
      }
    },
    /* 截取显示内容 */
    showPhone (phone) {
      var iLen = phone.length;
      if (iLen < 64) {
        return phone;
      } else {
        return phone.substring(0, 64) + "...";
      }
    },
    /* 次数 */
    cntFormatter (data) {
      return data.sndcnt + "/" + data.ttlcnt;
    },
    /* 详细按钮弹窗 */
    showrcysms () {
      if (this.selectTableData.length != 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      this.rcysmsdtl.taskno = this.selectTableData[0].taskno;
      this.rcysmsdtl.dialog1Visible = true;
    },
    /* 操作列详情按钮 */
    showRcySmsDtl (data) {
      this.qrycyclsms.taskno = data.taskno;
      this.qrycyclsms.dialog1Visible = true;
    },
    /* 启用、停用 */
    async batchStartOrStop (data) {
      if (this.selectTableData.length != 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let taskno = this.selectTableData[0].taskno;
      let state = data;
      const res = await batchStartOrStop({ taskno: taskno, state: state });
      if (res.rspcode == "00000") {
        if (state == "0") {
          this.$message.success("启用成功");
        } else {
          this.$message.success("停用成功");
        }
      }
      this.getData();
    },
    /* 删除 */
    async delRcySms () {
      if (this.selectTableData.length != 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let taskno = this.selectTableData[0].taskno;
      this.$confirm("确认要删除这一条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const res = await delRcySms({ taskno: taskno, state: "2" });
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
    /* 新增 */
    addrcysms () {
      this.$router.push({ path: "./sndgnrsms", params: { timing: 3 } });
    },
  },
};
</script>

<style scoped>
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
