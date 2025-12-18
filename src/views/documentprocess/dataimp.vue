<template>
  <div class="app-container">
    <div>
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="上传者：">
              <el-select v-model="formModel.imprtuid"
                         filterable
                         clearable
                         size="mini"
                         placeholder="请选择"
                         style="width:70%">
                <el-option v-for="item in usernameListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="上传时间：">
              <el-date-picker v-model="daterange"
                              type="daterange"
                              size="mini"
                              :clearable="false"
                              :editable="false"
                              style="width:70%"
                              :value-format="'yyyy-MM-dd'"
                              placeholder="选择日期范围"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="业务模块：">
              <el-select v-model="formModel.bsnsctgy"
                         filterable
                         clearable
                         size="mini"
                         placeholder="请选择"
                         style="width: 70%;">
                <el-option v-for="item in bsnsctgyListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20"
                style="margin-top: 4px">
          <el-col :span="8">
            <el-form-item label="状态：">
              <el-select v-model="formModel.state"
                         filterable
                         clearable
                         size="mini"
                         placeholder="请选择"
                         style="width: 70%;">
                <el-option v-for="item in stateListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="文件名：">
              <el-input v-model="formModel.filenm"
                        size="mini"
                        style="width: 70%;"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!--操作按钮-->
      <vxe-toolbar :custom="{ immediate: true }"
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="getData('0')">
            搜索
          </el-button>
        </template>
      </vxe-toolbar>

      <!-- 表格本体 -->
      <vxe-table highlight-hover-row
                 size="small"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="xTable"
                 row-id="uid"
                 :export-config="{}"
                 :sort-config="{
          defaultSort: { field: 'lasttime', order: 'desc' },
          trigger: 'cell',
        }"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent"
                 @cell-dblclick="cellDBLClickEvent"
                 :data="tableData"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'bsnsctgy'">
            <span v-if="row.bsnsctgy == 'BatSms'">批量短信</span>
            <span v-else></span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'prmjson'">
            {{ getFormattedValue(row.prmjson) }}
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'filesize'">
            <span v-if="row.filesize < 1024">{{ row.filesize }}B</span>
            <span v-else-if="row.filesize >= 1024 && row.filesize < 1048576">{{ row.filesize }}K</span>
            <span v-else-if="1048576">{{ row.filesize }}M</span>
            <span v-else></span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'state'">
            <span v-if="row.state == 0"
                  style="color:orange">待处理</span>
            <span v-else-if="row.state == 1"
                  style="color:blue">处理中</span>
            <span v-else-if="row.state == 2"
                  style="color:green">已完成</span>
            <span v-else-if="row.state == 3"
                  style="color:red">失败</span>
            <span v-else-if="row.state == 7"
                  style="color:black">已废弃</span>
            <span v-else></span>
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
                 style="float: left"></vxe-pager>
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange"></vxe-pager>
      <dataimp-dialog ref="dataimpDialog"
                      :dialogId="dialogId"
                      :username="username"
                      :visible.sync="dialogVisible"></dataimp-dialog>
    </div>

  </div>
</template>

<script>
import dataimpDialog from "./components/dataimpDialog";
import { getUserList } from "@/api/user";
import { dataimpGetlist } from "@/api/dataimp";

export default {
  name: "dataimp",
  components: { dataimpDialog },
  data () {
    var that = this;
    return {
      tablePage: {
        currentPage: 1,
        pageSize: 10, // 一页显示几条
      },
      username: '',
      totalResult: 0, // 表格总条数
      selectData: [], // 被选择的数组
      tableData: [],
      loading: false,
      tableColumnList: [{
        type: 'checkbox',
        width: '35px'
      }, {
        field: 'username',
        title: '上传者',
        align: "center",
        'min-width': 100
      }, {
        field: 'bsnsctgy',
        title: '业务模块',
        align: "center",
        'min-width': 100
      }, {
        field: 'prmjson',
        title: '类型',
        align: "center",
        'min-width': 80
      }, {
        field: 'filenm',
        title: '文件名',
        align: "center",
        width: 180
      }, {
        field: 'fileext',
        title: '文件类型',
        align: "center",
        visible: false,
        'min-width': 100
      }, {
        field: 'filesize',
        title: '文件大小',
        align: "center",
        'min-width': 100
      }, {
        field: 'state',
        title: '状态',
        align: "center",
        // sortable:true,
        'min-width': 100
      }, {
        field: 'ttlcnt',
        title: '总条数',
        align: "center",
        'min-width': 80
      }, {
        field: 'errcnt',
        title: '错误条数',
        align: "center",
        'min-width': 80
      }, {
        field: 'inscnt',
        title: '插入条数',
        align: "center",
        'min-width': 80
      }, {
        field: 'updcnt',
        title: '更新条数',
        align: "center",
        'min-width': 100
      }, {
        field: 'ttlcnt',
        title: '已存在数',
        visible: false,
        align: "center",
        'min-width': 100
        // formatter: function (data, row) {
        //   return (parseInt(data) - parseInt(row.errcnt) - parseInt(row.inscnt) - parseInt(row.updcnt));
        // }
      }, {
        field: 'imprttime',
        title: '上传时间',
        align: "center",
        width: 150
      }, {
        field: 'dealtime',
        title: '处理开始时间',
        align: "center",
        width: 150
      }, {
        field: 'donetime',
        title: '处理完成时间',
        align: "center",
        width: 150
      }, {
        field: 'dealprg',
        title: '处理程序',
        visible: false,
        align: "center",
        'min-width': 100
      }, {
        field: 'prmjson',
        title: '导入参数数据',
        visible: false,
        align: "center",
        'min-width': 100
      }],
      formModel: {
        bgtime: '',
        edtime: '',
        bsnsctgy: '',
        state: '',
        fileext: '',
        imprtuid: '',
      },
      daterange: [],
      rules: {
        remark: [
          { min: 0, max: 255, message: '请输入1~255个字符', trigger: 'blur' }
        ]
      },
      bsnsctgyListOptions: [
        { value: 'BatSms', label: '批量短信' },
      ],
      stateListOptions: [
        { value: '0', label: '待处理' },
        { value: '1', label: '处理中' },
        { value: '2', label: '已完成' },
        { value: '3', label: '失败' },
        { value: '7', label: '已废弃' },
      ],
      usernameListOptions: [],
      dialogVisible: false,
      dialogId: ''
    };
  },

  async mounted () {
    // 获取当前日期
    const today = new Date();
    // 获取一个月前的日期
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    // 格式化日期为 YYYY-MM-DD 格式
    const startDate = this.formatDate(oneMonthAgo);
    const endDate = this.formatDate(today);
    this.$set(this.daterange, 0, startDate);
    this.$set(this.daterange, 1, endDate);
    this.formModel.bgtime = startDate
    this.formModel.edtime = endDate
    this.getData();
    this.getUsernameList();
  },

  methods: {
    getFormattedValue (data) {
      try {
        const dataStr = JSON.parse(data);
        if (dataStr.fctgy === '0' || typeof dataStr.fctgy === 'undefined') {
          return '普通批量';
        } else if (dataStr.fctgy === 1) {
          return '定制短信';
        } else if (dataStr.fctgy === '2') {
          return '批量循环';
        } else {
          return dataStr.fctgy;
        }
      } catch (err) {
        toastr.error('JSON格式有误', false);
        return '';
      }
    },
    formatDate (date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    // 表格单选事件
    selectChangeEvent () {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
    },

    // 回到第一页搜索
    async getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },

    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    formatDateToDateTime (dateString) {
      const date = new Date(dateString);
      const formattedDate = date.toISOString().split('T')[0];
      return `${formattedDate} 00:00:00`;
    },
    formatDateLastDateTime (dateString) {
      const date = new Date(dateString);
      const formattedDate = date.toISOString().split('T')[0];
      return `${formattedDate} 23:59:59`;
    },

    // 获取表格数据
    async getData (flag) {
      this.loading = true;
      if (flag == "0") {
        // 搜索条件改变 重置页码
        this.tablePage.currentPage = 1;
      }
      // 拼查询条件
      let params = {};
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      params.bgdate = this.formatDateToDateTime(this.daterange[0])
      params.eddate = this.formatDateLastDateTime(this.daterange[1])
      if (this.formModel.bsnsctgy) {
        params.bsnsctgy = this.formModel.bsnsctgy;
      }
      if (this.formModel.state) {
        params.state = this.formModel.state;
      }
      if (this.formModel.filenm) {
        params.filenm = this.formModel.filenm;
      }
      if (this.formModel.imprtuid) {
        params.imprtuid = this.formModel.imprtuid;
      }
      await dataimpGetlist(params)
        .then(async (res) => {
          if (res.rspcode === "00000") {
            this.tableData = res.data;
            this.totalResult = parseInt(res.totalnum);
            this.selectData = [];
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 双击弹窗
    cellDBLClickEvent ({ row }) {
      this.dialogId = row.id;
      this.username = row.username
      this.dialogVisible = true;
    },
    /* 获取username列表 */
    getUsernameList () {
      let params = {}
      params.entpid = '*'
      params.pageno = this.tablePage.currentPage;
      params.pagesize = '999';
      getUserList(params).then(res => {
        if (res.rspcode === "00000") {
          for (var i = 0; i < res.aaData.length; i++) {
            var obj = { value: '', label: '' }
            obj.value = res.aaData[i].uid
            obj.label = res.aaData[i].username
            this.usernameListOptions.push(obj)
          }
          this.usernameListOptions.unshift({ value: 'AD0001', label: '超级管理员' })
        }
        // else {
        //   /* 弹出框提示错误 */
        //   this.$message.error(res.HostCode + '-' + res.HostMsg);
        // }
      })
    },
  },
};
</script>

<style scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
/deep/ .el-input.is-disabled .el-input__inner {
  color: #000000;
}

/deep/ .el-textarea.is-disabled .el-textarea__inner {
  background-color: #f5f7fa;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

/* 控制搜索条件选框 */
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}

.el-form-item {
  margin-bottom: 2px;
}
</style>
